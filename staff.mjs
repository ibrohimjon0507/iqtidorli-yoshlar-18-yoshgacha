import postgres from "postgres";
import { roles } from "./lib/engine.mjs";
import { password } from "./lib/auth.mjs";
import { readFileSync } from "node:fs";
const { phone, pass, role, r, town, groups, remove } = JSON.parse(
  readFileSync(0, "utf8"),
);
if (!process.env.IQ_DATABASE_URL || !/^\+998\d{9}$/.test(phone))
  throw Error("Baza yoki telefon xato");
const sql = postgres(process.env.IQ_DATABASE_URL, { max: 1, prepare: false });
try {
  await sql.begin(async (tx) => {
    await tx`delete from iq_sessions where phone=${phone}`;
    await tx`delete from iq_otp where phone=${phone}`;
    if (remove === true) {
      await tx`delete from iq_staff where phone=${phone}`;
      return;
    }
    if (
      !Object.hasOwn(roles, role) ||
      ["oila", "bola"].includes(role) ||
      typeof pass !== "string" ||
      pass.length < 14 ||
      pass.length > 200 ||
      (["ish", "hudud"].includes(role) &&
        (!Number.isInteger(r) || r < 0 || r > 13)) ||
      (role === "ish" && !town?.trim()) ||
      (["ustoz", "markaz"].includes(role) &&
        (!Array.isArray(groups) || !groups.length))
    )
      throw Error("Profil yoki parol xato");
    await tx`insert into iq_staff(phone,hash,profile) values(${phone},${await password(pass)},${tx.json({ role, r, town, groups })}) on conflict(phone) do update set profile=excluded.profile,hash=excluded.hash,version=gen_random_uuid()`;
  });
} finally {
  await sql.end();
}
