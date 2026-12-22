import { password, matches, digest, isLogin } from "./auth.mjs";
import { forget } from "./vault.mjs";
import { check, closed, minPass } from "./engine.mjs";
const note = (s, u, op, id) =>
  s.audit.push({ role: u.role, actor: u.actor, id, op, at: Date.now() });
const strong = (pass, role) =>
  check(
    typeof pass === "string" && pass.length >= minPass(role) && pass.length <= 200,
    "Parol kamida " + minPass(role) + " belgi bo‘lsin",
  );
// A parent (or the administrator) opens a read-only cabinet for a child.
export async function kid(tx, s, u, { op, id, p }) {
  const a = s.apps.find((x) => x.id === id);
  check(
    a && a.child && (u.role === "admin" || (u.role === "oila" && a.phone === u.phone)),
    "Ruxsat yo‘q",
  );
  const [old] =
    await tx`select phone from iq_staff where profile->>'role'='bola' and profile->>'child'=${a.child}`;
  if (op === "childOff") {
    check(old, "Kabinet topilmadi");
    await tx`delete from iq_staff where phone=${old.phone}`;
    await tx`delete from iq_avatars where login=${old.phone}`;
  } else {
    check(a.status !== closed, "Ariza yopilgan");
    strong(p.pass, "bola");
    const hash = await password(p.pass);
    if (old)
      await tx`update iq_staff set hash=${hash},version=gen_random_uuid() where phone=${old.phone}`;
    else {
      check(isLogin(p.login) && p.login[0] !== "+" && !p.login.endsWith("-demo"), "Login 4–30 belgi: a-z, raqam va chiziqcha");
      const made =
        await tx`insert into iq_staff(phone,hash,profile) values(${p.login},${hash},${tx.json({ role: "bola", child: a.child })}) on conflict do nothing returning phone`;
      check(made.length, "Bu login band. Boshqasini tanlang");
    }
  }
  if (old) {
    await tx`delete from iq_sessions where phone=${old.phone}`;
    await forget(tx, old.phone);
  }
  note(s, u, op, "kid-" + id);
}
// Everyone except the administrator (managed through settings) sets their own.
export async function ownPassword(tx, s, u, { p }, token) {
  check(u.role !== "admin", "Ruxsat yo‘q");
  strong(p.pass, u.role);
  const [row] = await tx`select hash from iq_staff where phone=${u.phone}`;
  check(row || u.role === "oila", "Ruxsat yo‘q");
  if (row && u.role !== "oila")
    check(
      typeof p.old === "string" && p.old.length <= 200 && (await matches(p.old, row.hash)),
      "Joriy parol xato",
    );
  const hash = await password(p.pass);
  const [next] =
    await tx`insert into iq_staff(phone,hash,profile) values(${u.phone},${hash},${tx.json({ role: "oila" })}) on conflict(phone) do update set hash=excluded.hash,version=gen_random_uuid() returning version`;
  await forget(tx, u.phone);
  await tx`delete from iq_sessions where phone=${u.phone} and token<>${digest(token)}`;
  await tx`update iq_sessions set version=${next.version} where token=${digest(token)}`;
  note(s, u, "password", digest(u.phone).slice(0, 18));
}
