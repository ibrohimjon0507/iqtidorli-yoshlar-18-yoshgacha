import {
  randomBytes,
  randomInt,
  createHmac,
  timingSafeEqual,
  scrypt,
} from "node:crypto";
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
export const digest = (x) =>
  createHmac("sha256", process.env.IQ_SECRET).update(x).digest("hex");
export const secure = () => randomBytes(32).toString("hex");
export const staffReady = () =>
  !!(
    process.env.IQ_DATABASE_URL &&
    process.env.IQ_SECRET?.length >= 32 &&
    process.env.IQ_SMS_URL?.startsWith("https://") &&
    process.env.IQ_SMS_TOKEN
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
  if (!staff && !intake()) return fail;
  if (op === "send") {
    const code = String(randomInt(100000, 1000000)),
      h = digest(phone + code);
    await sql`insert into iq_otp values(${phone},${h},now()+interval '5 minutes',0) on conflict(phone) do update set digest=excluded.digest,expires=excluded.expires,attempts=0`;
    try {
      const res = await fetch(process.env.IQ_SMS_URL, {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(9000),
        headers: {
          Authorization: "Bearer " + process.env.IQ_SMS_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone,
          message:
            "Iqtidorga imkoniyat. Kirish kodi " +
            code +
            ". Kodni boshqalarga bermang.",
        }),
      });
      if (!res.ok) throw Error();
      return { sent: true };
    } catch {
      await sql`delete from iq_otp where phone=${phone} and digest=${h}`;
      return { error: "SMS xizmatida xatolik" };
    }
  }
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
      return fail;
    if (
      staff &&
      (typeof pass !== "string" ||
        pass.length > 200 ||
        !timingSafeEqual(
          Buffer.from(staff.hash),
          Buffer.from(await password(pass, staff.hash.split(":")[0])),
        ))
    )
      return fail;
    await t`delete from iq_otp where phone=${phone}`;
    const token = secure();
    await t`insert into iq_sessions values(${digest(token)},${phone},${staff?.version ?? null},now()+interval '8 hours')`;
    return { token, role: staff?.profile.role || "oila" };
  });
}
