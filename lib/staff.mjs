import { password, digest } from "./auth.mjs";
import { fresh } from "./access.mjs";
import { roles, regions, check } from "./engine.mjs";
export async function manage(tx, s, u, { op, p, rev }) {
  check(
    u.role === "admin" &&
      typeof p.phone === "string" &&
      /^\+998\d{9}$/.test(p.phone) &&
      u.phone !== p.phone,
    "Ruxsat yo‘q",
  );
  fresh(s, digest(p.phone).slice(0, 18), rev);
  const [old] = await tx`select profile from iq_staff where phone=${p.phone}`;
  if (op === "removeStaff") {
    check(old && old.profile.role !== "admin", "Ruxsat yo‘q");
    await tx`delete from iq_staff where phone=${p.phone}`;
  } else {
    check(!old, "Bu raqam ro‘yxatda bor");
    const { role, pass, r, town, groups } = p;
    check(
      Object.hasOwn(roles, role) &&
        !["admin", "oila"].includes(role) &&
        typeof pass === "string" &&
        pass.length >= 14 &&
        pass.length <= 200,
      "Vazifa yoki parol xato",
    );
    const profile = { role };
    if (["ish", "hudud"].includes(role)) {
      check(Number.isInteger(r) && regions[r], "Hududni tanlang");
      profile.r = r;
    }
    if (role === "ish") {
      check(typeof town === "string" && town.trim(), "Tumanni kiriting");
      profile.town = town.trim();
    }
    if (["ustoz", "markaz"].includes(role)) {
      check(
        Array.isArray(groups) &&
          groups.length &&
          groups.every((id) => s.groups.some((g) => g.id === id)),
        "Guruhni tanlang",
      );
      profile.groups = groups;
    }
    await tx`insert into iq_staff(phone,hash,profile) values(${p.phone},${await password(pass)},${tx.json(profile)})`;
  }
  await tx`delete from iq_sessions where phone=${p.phone}`;
  await tx`delete from iq_otp where phone=${p.phone}`;
  s.audit.push({
    role: u.role,
    actor: u.actor,
    id: digest(p.phone).slice(0, 18),
    op,
    at: Date.now(),
  });
}
