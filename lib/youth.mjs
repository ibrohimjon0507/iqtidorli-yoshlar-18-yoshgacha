// Young people under 18 open their own account and choose clubs; a parent decides.
// Until the parent confirms, only the few details needed to ask are kept, for 14 days.
import { age, check } from "./engine.mjs";
import { fields } from "./career.mjs";
import { topics } from "./topics.mjs";
export const DAYS = 14;
export const childKey = (y) => [y.first, y.last, y.birth, y.parent].join("|").toLowerCase();
export function choice(s, p) {
  const list = (v, max, ok) => (Array.isArray(v) ? [...new Set(v)].filter(ok).slice(0, max) : []);
  return {
    test: list(p?.test, 2, (k) => typeof k === "string" && Object.hasOwn(fields, k)),
    wishes: list(p?.wishes, 5, (k) => topics.some((t) => t.slug === k) || s.groups.some((g) => g.id === k && !s.disabled.includes(k))),
  };
}
export function applicant(p, phone) {
  const name = (v, msg) => {
    check(typeof v === "string" && v.trim().length > 1 && v.length <= 60 && !v.includes("|"), msg);
    return v.trim();
  };
  const first = name(p.first, "Ismingizni yozing"), last = name(p.last, "Familiyangizni yozing");
  check(
    typeof p.birth === "string" && /^\d{4}-\d\d-\d\d$/.test(p.birth) && !Number.isNaN(Date.parse(p.birth)) &&
      new Date(p.birth).toISOString().startsWith(p.birth),
    "Tug‘ilgan sanani kiriting",
  );
  const n = age(p.birth);
  check(n < 18, "18 yoshga to‘lgansiz. «Ota-ona» bo‘limidan o‘zingiz uchun ariza bering.");
  check(n >= 10, "10 yoshgacha bo‘lgan bolani ota-onasi ro‘yxatdan o‘tkazadi.");
  check(typeof p.parent === "string" && /^\+998\d{9}$/.test(p.parent), "Ota-ona telefoni +998 va 9 raqam bo‘lsin");
  check(p.parent !== phone, "Ota-onangizning raqami sizniki bilan bir xil bo‘lmasin");
  return { first, last, birth: p.birth, parent: p.parent };
}
async function drop(tx, id, demo) {
  const gone =
    await tx`delete from iq_staff where phone=${id} and profile->>'role'='bola' and (profile->'demo' is not null)=${demo} returning phone`;
  if (!gone.length) return;
  await tx`delete from iq_sessions where phone=${id}`;
  await tx`delete from iq_avatars where login=${id}`;
}
// Unanswered requests do not stay in the database.
export async function sweep(tx, s) {
  const old = (s.youths || []).filter((y) => y.status === "wait" && y.at < Date.now() - DAYS * 86400000);
  for (const y of old) await drop(tx, y.id, false);
  if (old.length) s.youths = s.youths.filter((y) => !old.includes(y));
  return old.length;
}
export async function decide(tx, s, u, { id, p }) {
  const y = (s.youths || []).find((x) => x.id === id);
  check(u.role === "oila" && y && y.parent === u.phone && typeof p?.on === "boolean", "Ruxsat yo‘q");
  if (p.on) {
    check(p.consent === true, "Rozilikni belgilang");
    y.status = "ok";
    y.okAt = Date.now();
    const child = childKey(y);
    const [other] =
      await tx`select phone from iq_staff where profile->>'role'='bola' and profile->>'child'=${child} and phone<>${id}`;
    check(!other, "Bu farzandingizda kabinet bor. Avval eskisini «Farzand kabineti» bo‘limida o‘chiring.");
    await tx`update iq_staff set profile=profile||${tx.json({ child })} where phone=${id} and profile->>'role'='bola' and (profile->'demo' is not null)=${!!u.demo}`;
  } else {
    s.youths = s.youths.filter((x) => x !== y);
    await drop(tx, id, !!u.demo);
  }
  s.audit.push({ op: "youthOk", id: "youth", role: u.role, actor: u.actor, at: Date.now(), on: p.on });
}
