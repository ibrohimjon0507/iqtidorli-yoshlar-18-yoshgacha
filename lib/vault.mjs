// Passwords issued by the administrator, kept encrypted until their owner changes them.
// Passwords that people choose themselves are never stored in readable form.
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { limit, matches, password } from "./auth.mjs";
import { check } from "./engine.mjs";
const key = () => createHmac("sha256", process.env.IQ_SECRET).update("vault-key-v1").digest();
export function seal(login, pass) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv).setAAD(Buffer.from(login));
  const body = Buffer.concat([c.update(pass, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}
export function unseal(login, sealed) {
  try {
    const b = Buffer.from(sealed, "base64");
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12))
      .setAAD(Buffer.from(login))
      .setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return null; // IQ_SECRET was changed
  }
}
export const keep = (tx, login, pass) =>
  tx`insert into iq_issued(login,sealed) values(${login},${seal(login, pass)}) on conflict(login) do update set sealed=excluded.sealed,at=now()`;
export const forget = (tx, login) => tx`delete from iq_issued where login=${login}`;
// Opening asks for the administrator's password again, is limited and is logged.
export async function unlock(tx, s, u, p) {
  check(u.role === "admin", "Ruxsat yo‘q");
  check(await limit(tx, "vault" + u.actor, 6, 900), "Juda ko‘p urinish. 15 daqiqadan keyin qayta urining.");
  const [me] = await tx`select hash from iq_staff where phone=${u.login}`;
  check(
    me && typeof p?.pass === "string" && p.pass.length <= 200 && (await matches(p.pass, me.hash)),
    "Parol xato",
  );
  s.audit.push({ op: "vault", id: "vault", role: u.role, actor: u.actor, at: Date.now() });
}
export async function listVault(tx, u) {
  const rows = u.demo
    ? await tx`select f.phone,f.profile,i.sealed from iq_staff f left join iq_issued i on i.login=f.phone where f.profile->'demo' is not null order by f.phone`
    : await tx`select f.phone,f.profile,i.sealed from iq_staff f left join iq_issued i on i.login=f.phone order by f.phone`;
  return rows.map((x) => ({
    login: x.phone,
    name: x.profile.name || x.profile.child?.split("|").slice(0, 2).join(" ") || null,
    role: x.profile.role,
    club: x.profile.club,
    auto: !!x.profile.auto,
    demo: !!x.profile.demo,
    pending: !!x.profile.pending,
    me: x.phone === u.login,
    pass: x.sealed ? unseal(x.phone, x.sealed) : null,
  }));
}
// Demo accounts can all be given fresh visible passwords at once; real ones cannot,
// because that would lock everybody out.
export async function demoKeys(tx, s, u, make) {
  check(u.role === "admin", "Ruxsat yo‘q");
  const rows =
    await tx`select phone,profile from iq_staff where profile->'demo' is not null and profile->'pending' is null and profile->'auto' is null and phone<>${u.login} and phone not in (select login from iq_issued)`;
  for (const x of rows) {
    const pass = make(x.profile.role);
    await tx`update iq_staff set hash=${await password(pass)},version=gen_random_uuid() where phone=${x.phone}`;
    await keep(tx, x.phone, pass);
  }
  s.audit.push({ op: "demoKeys", id: "vault", role: u.role, actor: u.actor, at: Date.now() });
}
