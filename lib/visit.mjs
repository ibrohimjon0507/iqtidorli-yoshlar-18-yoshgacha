// A super admin can open another person's panel without that person's password.
// Demo panels work fully; real people's panels are view only and every visit is logged.
import { digest, limit, matches } from "./auth.mjs";
import { check } from "./engine.mjs";
export const person = (phone, profile) => ({
  ...profile,
  role: profile?.role || "oila",
  password: !!profile || undefined,
  phone: (profile?.demo && profile.phone) || phone,
  login: phone,
  actor: digest(phone).slice(0, 18),
});
export const allowed = (boss, row) =>
  !!row &&
  boss.role === "admin" &&
  row.phone !== boss.login &&
  !row.profile.pending &&
  (row.profile.demo ? true : !boss.demo && row.profile.role !== "admin");
export async function begin(tx, boss, token, visiting, p) {
  check(boss?.role === "admin" && typeof p?.login === "string", "Ruxsat yo‘q");
  const [row] = await tx`select phone,profile from iq_staff where phone=${p.login}`;
  check(allowed(boss, row), "Ruxsat yo‘q");
  const real = !row.profile.demo;
  if (real && !visiting) {
    check(await limit(tx, "vault" + boss.actor, 6, 900), "Juda ko‘p urinish. 15 daqiqadan keyin qayta urining.");
    const [me] = await tx`select hash from iq_staff where phone=${boss.login}`;
    check(typeof p.pass === "string" && p.pass.length <= 200 && (await matches(p.pass, me.hash)), "Parol xato");
  }
  await tx`update iq_sessions set acting=${row.phone},acting_until=now()+${real ? 30 : 480}*interval '1 minute' where token=${digest(token)}`;
  if (real) {
    const [record] = await tx`select data from iq_records where id=1 for update`;
    if (record) {
      record.data.audit.push({ op: "enterAs", id: digest(row.phone).slice(0, 18), role: boss.role, actor: boss.actor, at: Date.now() });
      await tx`update iq_records set data=${tx.json(record.data)} where id=1`;
    }
  }
  return row;
}
export const end = (tx, token) =>
  tx`update iq_sessions set acting=null,acting_until=null where token=${digest(token)}`;
// Adds the switcher and hides what belongs only to the person: private messages,
// the picture and one-time codes.
export async function dress(tx, user, out) {
  const { boss, readonly } = user.visit;
  const rows = await tx`select phone,profile from iq_staff where (profile->'demo' is not null)=${!!user.demo} order by phone`;
  out.acting = {
    login: user.login,
    name: user.name || user.child?.split("|").slice(0, 2).join(" ") || user.login,
    role: user.role,
    readonly,
    people: rows
      .filter((x) => allowed(boss, x))
      .map((x) => ({
        login: x.phone,
        role: x.profile.role,
        club: x.profile.club,
        name: x.profile.name || x.profile.child?.split("|").slice(0, 2).join(" ") || x.phone,
      })),
  };
  if (readonly) {
    out.messages = [];
    delete out.user.avatar;
    delete out.pins;
    delete out.codes;
  }
  return out;
}
