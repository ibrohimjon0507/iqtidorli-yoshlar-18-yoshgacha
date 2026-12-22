import { randomBytes, createHmac, timingSafeEqual, scrypt } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
export async function password(value, salt = randomBytes(16).toString("hex")) {
  return (
    salt +
    ":" +
    (await derive(value, salt, 64, { N: 32768, maxmem: 67108864 })).toString(
      "hex",
    )
  );
}
export async function matches(value, hash) {
  return timingSafeEqual(
    Buffer.from(hash),
    Buffer.from(await password(value, hash.split(":")[0])),
  );
}
export const digest = (x) =>
  createHmac("sha256", process.env.IQ_SECRET).update(x).digest("hex");
export const secure = () => randomBytes(32).toString("hex");
export const staffReady = () =>
  !!(
    process.env.IQ_DATABASE_URL &&
    process.env.IQ_SECRET?.length >= 32 &&
    process.env.IQ_TELEGRAM_TOKEN &&
    /^@?[a-z0-9_]{5,32}$/i.test(process.env.IQ_TELEGRAM_BOT || "")
  );
export const intake = () =>
  !!(
    staffReady() &&
    process.env.IQ_INTAKE === "approved" &&
    process.env.IQ_NOTICE &&
    process.env.IQ_CONSENT_VERSION
  );
// Open either through the hosting settings or by the administrator in the panel.
export async function intakeOpen(sql) {
  if (!staffReady()) return false;
  if (intake()) return true;
  return (await sql`select 1 from iq_records where id=1 and data->'intake'->>'open'='true'`).length > 0;
}
export async function limit(sql, key, max, seconds) {
  const [row] =
    await sql`insert into iq_limits values(${digest(key)},1,now()+${seconds}*interval '1 second')
 on conflict(key) do update set hits=case when iq_limits.expires<=now() then 1 else iq_limits.hits+1 end, expires=case when iq_limits.expires<=now() then excluded.expires else iq_limits.expires end returning hits`;
  return row.hits <= max;
}
const waiting = { error: "So‘rovingiz ko‘rib chiqilmoqda. Tasdiqlangach kira olasiz." };
export async function useOtp(t, phone, pin) {
  if (typeof pin !== "string" || !/^\d{6}$/.test(pin)) return false;
  const [otp] =
    await t`update iq_otp set attempts=attempts+1 where phone=${phone} and expires>now() and attempts<5 returning digest`;
  return !!otp && timingSafeEqual(Buffer.from(otp.digest), Buffer.from(digest(phone + pin)));
}
export async function authenticate(sql, op, { phone, pin, pass }, ip) {
  const fail = {
    error: "Kirish amalga oshmadi. Raqam, kod va parolni tekshiring.",
  };
  if (!staffReady() || !/^\+998\d{9}$/.test(phone) || typeof phone !== "string")
    return fail;
  if (
    !(await limit(sql, "ip:" + op + ip, op === "send" ? 20 : 60, 600)) ||
    !(await limit(sql, op + phone, op === "send" ? 1 : 8, 60))
  )
    return { error: "Juda ko‘p urinish. Biroz kuting." };
  const [staff] = await sql`select * from iq_staff where phone=${phone}`;
  if (op === "send") {
    const link = secure().slice(0, 48);
    await sql`delete from iq_links where expires<=now() or phone_key=${digest(phone)}`;
    await sql`insert into iq_links(id,phone_key,expires) values(${digest(link)},${digest(phone)},now()+interval '5 minutes')`;
    return {
      sent: true,
      link:
        "https://t.me/" +
        process.env.IQ_TELEGRAM_BOT.replace(/^@/, "") +
        "?start=" +
        link,
    };
  }
  if (!staff && !(await intakeOpen(sql))) return fail;
  if (!/^\d{6}$/.test(pin) || typeof pin !== "string") return fail;
  return sql.begin(async (t) => {
    if (!(await useOtp(t, phone, pin)))
      return { error: "Telegram kodi xato yoki eskirgan. Yangi kod oling." };
    if (staff?.profile.pending) return waiting;
    // A family proves itself through Telegram; staff also need the password.
    if (
      staff &&
      staff.profile.role !== "oila" &&
      (typeof pass !== "string" ||
        pass.length > 200 ||
        !(await matches(pass, staff.hash)))
    )
      return { error: "Kod to‘g‘ri, lekin kabinet paroli xato." };
    await t`delete from iq_otp where phone=${phone}`;
    return session(t, phone, staff);
  });
}
export async function session(t, phone, staff) {
  const token = secure();
  await t`insert into iq_sessions values(${digest(token)},${phone},${staff?.version ?? null},now()+interval '8 hours')`;
  return { token, role: staff?.profile.role || "oila" };
}
export const isLogin = (v) =>
  typeof v === "string" && /^(\+998\d{9}|[a-z][a-z0-9-]{3,29})$/.test(v);
let decoy;
const simple = ["bola", "oila", "ustoz", "homiy"];
// A child's own number, typed on the coach's phone when the child has none.
export const childPin = (scope, a) =>
  String(parseInt(digest("pin|" + scope + a.child + "|" + (a.pinv || 0)).slice(0, 8), 16) % 10000).padStart(4, "0");
// Lesson code on the coach's screen: changes every 10 minutes, the previous one still works.
export const lessonCode = (group, back = 0) =>
  String(
    parseInt(digest("lesson|" + group + "|" + (Math.floor(Date.now() / 600000) - back)).slice(0, 8), 16) % 10000,
  ).padStart(4, "0");
// Password-only sign-in. Team roles with wide access also need the bot while it is on.
export async function enter(sql, { login, pass }, ip) {
  const fail = { error: "Login yoki parol xato." };
  if (!staffReady() || !isLogin(login) || typeof pass !== "string" || pass.length > 200)
    return fail;
  if (
    !(await limit(sql, "ip:enter" + ip, 60, 600)) ||
    !(await limit(sql, "enter" + login, 10, 900))
  )
    return { error: "Juda ko‘p urinish. 15 daqiqadan keyin qayta urining." };
  const [staff] = await sql`select * from iq_staff where phone=${login}`;
  // Same work for unknown logins, so timing does not reveal accounts.
  decoy ??= await password(secure());
  const ok = await matches(pass, staff?.hash || decoy);
  if (!staff || !ok) return fail;
  if (staff.profile.pending) return waiting;
  if (!simple.includes(staff.profile.role) && !staff.profile.demo) {
    const [mode] = await sql`select data->>'login' as login from iq_records where id=1`;
    if (mode?.login !== "password")
      return { error: "Hozir Telegram kodi ham kerak. Sahifani yangilang." };
  }
  return session(sql, login, staff);
}
