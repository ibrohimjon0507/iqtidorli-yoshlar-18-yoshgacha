// Runs before every build: tables, the first administrator, the Telegram webhook.
// Every step is safe to repeat and never overwrites existing data.
import postgres from "postgres";
import { readFileSync } from "node:fs";
import { password, matches, staffReady } from "./lib/auth.mjs";
import { accounts } from "./lib/demo.mjs";
import { connect } from "./lib/telegram.mjs";
const env = process.env;
const url = env.IQ_DATABASE_URL_UNPOOLED || env.IQ_DATABASE_URL;
if (!env.IQ_DATABASE_URL) console.log("[setup] IQ_DATABASE_URL yo‘q, baza o‘tkazib yuborildi");
else {
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 20, onnotice() {} });
  try {
    await sql.unsafe(readFileSync(new URL("schema.sql", import.meta.url), "utf8")).simple();
    console.log("[setup] Jadvallar tayyor");
    const [admin] = await sql`select 1 from iq_staff where profile->>'role'='admin' and profile->'demo' is null limit 1`;
    const phone = env.IQ_ADMIN_PHONE?.replace(/[\s()-]/g, ""),
      pass = env.IQ_ADMIN_PASSWORD?.trim();
    if (pass !== env.IQ_ADMIN_PASSWORD) console.log("[setup] IQ_ADMIN_PASSWORD atrofidagi bo‘sh joy olib tashlandi");
    if (admin) {
      // While IQ_ADMIN_PASSWORD is set, it is the password of IQ_ADMIN_PHONE.
      const [own] = pass && phone ? await sql`select hash from iq_staff where phone=${phone} and profile->>'role'='admin'` : [];
      if (!own) console.log("[setup] Administrator mavjud");
      else if (pass.length < 14 || pass.length > 200) throw Error("IQ_ADMIN_PASSWORD 14–200 belgi bo‘lishi kerak");
      else if (await matches(pass, own.hash)) console.log("[setup] Administrator paroli Vercel bilan bir xil");
      else {
        await sql`update iq_staff set hash=${await password(pass)},version=gen_random_uuid() where phone=${phone}`;
        console.log("[setup] Administrator paroli yangilandi");
      }
    } else if (!phone && !pass) console.log("[setup] IQ_ADMIN_PHONE va IQ_ADMIN_PASSWORD kiritilmagan");
    else {
      if (!/^\+998\d{9}$/.test(phone || "")) throw Error("IQ_ADMIN_PHONE +998 va 9 raqam bo‘lishi kerak");
      if (!pass || pass.length < 14 || pass.length > 200) throw Error("IQ_ADMIN_PASSWORD 14–200 belgi bo‘lishi kerak");
      const made = await sql`insert into iq_staff(phone,hash,profile) values(${phone},${await password(pass)},${sql.json({ role: "admin" })}) on conflict do nothing returning phone`;
      if (!made.length) throw Error("IQ_ADMIN_PHONE boshqa xodimga biriktirilgan");
      console.log("[setup] Birinchi administrator yaratildi");
    }
    for (const { login, hash, profile } of accounts)
      await sql`insert into iq_staff(phone,hash,profile) values(${login},${hash},${sql.json(profile)})
        on conflict(phone) do update set hash=excluded.hash,profile=excluded.profile,version=gen_random_uuid()
        where iq_staff.profile->'demo' is not null and (iq_staff.hash<>excluded.hash or iq_staff.profile<>excluded.profile)`;
    await sql`delete from iq_staff where profile->'demo' is not null and phone not in ${sql(accounts.map((a) => a.login))}`;
    console.log("[setup] Namuna kabinetlar tayyor");
  } finally {
    await sql.end();
  }
}
if (!staffReady()) console.log("[setup] IQ_SECRET yoki Telegram sozlamalari to‘liq emas, kirish yopiq");
else if (env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL)
  try {
    console.log("[setup] Telegram ulandi", await connect("https://" + env.VERCEL_PROJECT_PRODUCTION_URL));
  } catch (e) {
    console.error("[setup] Telegram ulanmadi:", e.message);
  }
