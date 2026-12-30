// The administrator adds people; logins and passwords are generated here and
// returned once. Only hashes are stored. Demo administrators reach demo rows only.
import { randomInt, randomUUID } from "node:crypto";
import { password, digest, isLogin } from "./auth.mjs";
import { forget, keep } from "./vault.mjs";
import { active, accepted, age, check, enabled, free, regions, roles, today } from "./engine.mjs";
const prefix = { oila: "Oila", bola: "Yosh", ustoz: "Trener", homiy: "Homiy" };
export const secret = (role) =>
  `${prefix[role] || "Xodim"}-${randomInt(1000, 10000)}-${randomInt(1000, 10000)}`;
const letters = { "ʻ": "", "‘": "", "’": "", "'": "", ö: "o", ğ: "g", ş: "sh", ç: "ch" };
const slug = (name) =>
  ([...name.toLowerCase()].map((c) => letters[c] ?? c).join("").match(/[a-z]+/)?.[0] || "yosh")
    .slice(0, 14)
    .padEnd(3, "a");
const text = (v, max = 100) => {
  check(typeof v === "string" && v.trim() && v.length <= max, "Maydonlarni to‘ldiring");
  return v.trim();
};
const mobile = (v) => {
  check(typeof v === "string" && /^\+998\d{9}$/.test(v), "Telefon +998 va 9 raqam bo‘lsin");
  return v;
};
async function add(tx, u, profile, wanted) {
  const pass = secret(profile.role);
  const hash = await password(pass);
  const data = { ...profile, ...(u.demo ? { demo: true } : {}) };
  // Demo logins never use a phone number, so they cannot occupy a real one.
  for (let i = 0; i < 20; i++) {
    const login =
      wanted && !u.demo
        ? wanted
        : slug(profile.name) + "-" + randomInt(1000, 10000) + (u.demo ? "-demo" : "");
    const made =
      await tx`insert into iq_staff(phone,hash,profile) values(${login},${hash},${tx.json(data)}) on conflict do nothing returning phone`;
    if (made.length) await keep(tx, login, pass);
    if (made.length) return { login, pass, name: profile.name, role: profile.role };
    check(!wanted || u.demo, "Bu telefon ro‘yxatda bor");
  }
  throw Error("Qayta urinib ko‘ring");
}
async function find(tx, u, login) {
  check(isLogin(login) && login !== u.phone && login !== u.login, "Ruxsat yo‘q");
  const [row] =
    await tx`select phone,profile from iq_staff where phone=${login} and (profile->'demo' is not null)=${!!u.demo}`;
  check(row && row.profile.role !== "admin", "Ruxsat yo‘q");
  return row;
}
export async function people(tx, s, u, { op, p }, { open, version }) {
  check(u.role === "admin" && p && typeof p === "object", "Ruxsat yo‘q");
  let issued, id;
  if (op === "removeStaff") {
    const row = await find(tx, u, p.phone);
    await tx`delete from iq_staff where phone=${row.phone}`;
    await tx`delete from iq_avatars where login=${row.phone}`;
    await forget(tx, row.phone);
    if (s.youths) s.youths = s.youths.filter((y) => y.id !== row.phone);
    await tx`delete from iq_sessions where phone=${row.phone}`;
    await tx`delete from iq_otp where phone=${row.phone}`;
    id = row.phone;
  } else if (op === "resetPass") {
    const row = await find(tx, u, p.phone);
    const { role, name } = row.profile;
    const pass = secret(role);
    await tx`update iq_staff set hash=${await password(pass)},version=gen_random_uuid() where phone=${row.phone}`;
    await tx`delete from iq_sessions where phone=${row.phone}`;
    await keep(tx, row.phone, pass);
    issued = [{ login: row.phone, pass, name, role }];
    id = row.phone;
  } else if (op === "approvePerson") {
    const row = await find(tx, u, p.phone);
    check(row.profile.pending, "So‘rov topilmadi");
    check(
      Array.isArray(p.groups) && p.groups.length && p.groups.every((x) => s.groups.some((g) => g.id === x)),
      "Guruhni tanlang",
    );
    const { pending, ...profile } = row.profile;
    profile.groups = [...new Set(p.groups)];
    await tx`update iq_staff set profile=${tx.json(profile)} where phone=${row.phone}`;
    id = row.phone;
  } else if (op === "invite") {
    const { role } = p;
    check(Object.hasOwn(roles, role) && !["admin", "bola"].includes(role), "Vazifani tanlang");
    const profile = { role, name: text(p.name) };
    const phone = mobile(p.phone);
    if (u.demo) profile.phone = phone;
    if (["ish", "hudud"].includes(role)) {
      check(Number.isInteger(p.r) && regions[p.r], "Hududni tanlang");
      profile.r = p.r;
    }
    if (role === "ish") profile.town = text(p.town);
    if (["ustoz", "markaz"].includes(role)) {
      check(
        Array.isArray(p.groups) && p.groups.length && p.groups.every((x) => s.groups.some((g) => g.id === x)),
        "Guruhni tanlang",
      );
      profile.groups = [...new Set(p.groups)];
    }
    issued = [await add(tx, u, profile, phone)];
    id = issued[0].login;
  } else {
    // A participant: application, parent account and child account in one step.
    check(open, "Ariza qabuli yopiq. Avval Sozlamalar bo‘limidan oching");
    check(p.consent === true, "Ota-ona roziligini tasdiqlang");
    const first = text(p.first, 60), last = text(p.last, 60), guardian = text(p.guardian);
    const phone = mobile(p.phone);
    check(["Ona", "Ota", "Qonuniy vakil"].includes(p.who), "Vakilni tanlang");
    check(
      typeof p.birth === "string" && /^\d{4}-\d\d-\d\d$/.test(p.birth) && !Number.isNaN(Date.parse(p.birth)),
      "Tug‘ilgan sanani kiriting",
    );
    const g = s.groups.find((x) => x.id === p.group);
    check(g && enabled(s, g), "Faol guruhni tanlang");
    const years = age(p.birth);
    check(years >= g.min && years <= g.max, `Bu guruh ${g.min}–${g.max} yosh uchun`);
    check(free(s, g) > 0, "Guruhda bo‘sh joy yo‘q");
    const child = [first, last, p.birth, phone].join("|").toLowerCase();
    check(!s.apps.some((a) => a.child === child && active(a)), "Bu ishtirokchi allaqachon bor");
    issued = [];
    const [parent] =
      u.demo
        ? await tx`select phone,profile from iq_staff where profile->>'role'='oila' and profile->>'phone'=${phone} and profile->'demo' is not null`
        : await tx`select phone,profile from iq_staff where phone=${phone}`;
    check(!parent || parent.profile.role === "oila", "Bu telefon xodimga tegishli");
    if (parent && parent.profile.self && !parent.profile.verified) {
      // Nobody proved owning this number, so the account restarts with a new password.
      const pass = secret("oila");
      await tx`update iq_staff set hash=${await password(pass)},version=gen_random_uuid(),profile=${tx.json({ role: "oila", name: guardian })} where phone=${parent.phone}`;
      await tx`delete from iq_sessions where phone=${parent.phone}`;
      await keep(tx, parent.phone, pass);
      issued.push({ login: parent.phone, pass, name: guardian, role: "oila" });
    } else if (parent) issued.push({ login: parent.phone, name: guardian, role: "oila" });
    else
      issued.push(
        await add(tx, u, { role: "oila", name: guardian, ...(u.demo ? { phone } : {}) }, phone),
      );
    const [kid] =
      await tx`select phone from iq_staff where profile->>'role'='bola' and profile->>'child'=${child}`;
    if (kid) issued.push({ login: kid.phone, name: first + " " + last, role: "bola" });
    else issued.push(await add(tx, u, { role: "bola", name: first + " " + last, child }));
    const now = Date.now();
    id = "IQ-" + randomUUID().toUpperCase();
    s.apps.push({
      id, first, last, birth: p.birth, guardian, who: p.who, phone, child,
      street: g.street, town: g.town, r: g.r, d: g.d, days: g.days, slots: [],
      club: g.name, support: "Boshlash", note: "", group: g.id, consent: true, share: p.share === true, photoOk: p.photoOk === true,
      consentAt: now, version, source: "admin", ref: "Y-" + randomUUID().toUpperCase(),
      start: today(), status: accepted, history: [[now, accepted]], roll: [],
    });
  }
  s.audit.push({
    role: u.role, actor: u.actor, op, at: Date.now(),
    id: op === "participant" ? id : digest(id).slice(0, 18),
  });
  return issued;
}
