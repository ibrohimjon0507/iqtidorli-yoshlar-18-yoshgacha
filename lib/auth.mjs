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
async function limit(sql, key, max, seconds) {
  const [row] =
    await sql`insert into iq_limits values(${digest(key)},1,now()+${seconds}*interval '1 second')
 on conflict(key) do update set hits=case when iq_limits.expires<=now() then 1 else iq_limits.hits+1 end, expires=case when iq_limits.expires<=now() then excluded.expires else iq_limits.expires end returning hits`;
  return row.hits <= max;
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
  if (!staff && !intake()) return fail;
  if (!/^\d{6}$/.test(pin) || typeof pin !== "string") return fail;
  return sql.begin(async (t) => {
    const [otp] =
      await t`update iq_otp set attempts=attempts+1 where phone=${phone} and expires>now() and attempts<5 returning digest`;
    if (
      !otp ||
      !timingSafeEqual(
        Buffer.from(otp.digest),
        Buffer.from(digest(phone + pin)),
      )
    )
      return { error: "Telegram kodi xato yoki eskirgan. Yangi kod oling." };
    if (
      staff &&
      (typeof pass !== "string" ||
        pass.length > 200 ||
        !(await matches(pass, staff.hash)))
    )
      return { error: "Kod to‘g‘ri, lekin kabinet paroli xato." };
    await t`delete from iq_otp where phone=${phone}`;
    const token = secure();
    await t`insert into iq_sessions values(${digest(token)},${phone},${staff?.version ?? null},now()+interval '8 hours')`;
    return { token, role: staff?.profile.role || "oila" };
  });
}
