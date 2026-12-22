import { randomInt, timingSafeEqual } from "node:crypto";
import { digest, staffReady, intake } from "./auth.mjs";
export const botName = () =>
  process.env.IQ_TELEGRAM_BOT?.replace(/^@/, "") || "";
export function checkHook(secret) {
  if (!staffReady() || !secret) return false;
  return timingSafeEqual(
    Buffer.from(digest(secret)),
    Buffer.from(digest(digest("telegram-webhook-v1"))),
  );
}
export async function telegram(method, payload = {}) {
  const res = await fetch(
    "https://api.telegram.org/bot" +
      process.env.IQ_TELEGRAM_TOKEN +
      "/" +
      method,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(9000),
    },
  );
  if (!res.ok) throw Error("Telegram");
  const result = await res.json();
  if (!result.ok) throw Error("Telegram");
  return result.result;
}
// Registers this site as the bot webhook; never replaces a foreign one.
export async function connect(site) {
  const origin = new URL(site);
  if (origin.protocol !== "https:") throw Error("HTTPS kerak");
  const me = await telegram("getMe");
  if (me.username.toLowerCase() !== botName().toLowerCase())
    throw Error("IQ_TELEGRAM_BOT token egasiga mos emas");
  const url = origin.origin + "/api/telegram";
  const info = await telegram("getWebhookInfo");
  if (info.url && info.url !== url)
    throw Error("Botda boshqa webhook bor");
  await telegram("setWebhook", {
    url,
    secret_token: digest("telegram-webhook-v1"),
    allowed_updates: ["message"],
  });
  return url;
}
export async function onMessage(sql, m, send = telegram) {
  if (
    !m ||
    m.chat?.type !== "private" ||
    !Number.isSafeInteger(m.from?.id) ||
    m.chat.id !== m.from.id ||
    m.from.is_bot ||
    m.forward_origin
  )
    return;
  const key = digest("chat:" + m.from.id);
  const say = (text, reply_markup = { remove_keyboard: true }) =>
    send("sendMessage", {
      chat_id: m.chat.id,
      text,
      reply_markup,
      protect_content: true,
    });
  const link = m.text?.match(/^\/start ([a-f0-9]{48})$/)?.[1];
  if (link) {
    const ok = await sql.begin(async (t) => {
      await t`delete from iq_links where chat_key=${key} and id<>${digest(link)}`;
      return (
        await t`update iq_links set chat_key=${key} where id=${digest(link)} and expires>now() and (chat_key is null or chat_key=${key}) returning id`
      ).length;
    });
    if (ok)
      return say(
        "Saytda kirish so‘rovini o‘zingiz boshlagan bo‘lsangiz, o‘z telefon raqamingizni tasdiqlang.",
        {
          keyboard: [[{ text: "Raqamni tasdiqlash", request_contact: true }]],
          resize_keyboard: true,
          one_time_keyboard: true,
        },
      );
  }
  const c = m.contact;
  if (!c || c.user_id !== m.from.id || !/^\+?998\d{9}$/.test(c.phone_number))
    return say(
      "Avval Iqtidorga imkoniyat saytida telefon raqamingiz bilan kod so‘rang.",
    );
  const phone = "+" + c.phone_number.replace(/^\+/, "");
  const [request] =
    await sql`delete from iq_links where chat_key=${key} and phone_key=${digest(phone)} and expires>now() returning id`;
  if (!request)
    return say(
      "So‘rov topilmadi. Raqamni tekshiring yoki saytdan qayta boshlang.",
    );
  if (
    !intake() &&
    !(await sql`select 1 from iq_staff where phone=${phone}`).length &&
    !(await sql`select 1 from iq_records where id=1 and (data->>'register'='true' or data->'intake'->>'open'='true')`).length
  )
    return say("Ro‘yxatdan o‘tish hozir yopiq.");
  const pin = String(randomInt(100000, 1000000)),
    hash = digest(phone + pin);
  await sql`insert into iq_otp values(${phone},${hash},now()+interval '5 minutes',0) on conflict(phone) do update set digest=excluded.digest,expires=excluded.expires,attempts=0`;
  try {
    await say(
      "Kirish kodi " +
        pin +
        ". U 5 daqiqa amal qiladi. Kodni hech kimga bermang, faqat o‘zingiz ochgan saytda kiriting.",
    );
  } catch (e) {
    await sql`delete from iq_otp where phone=${phone} and digest=${hash}`;
    throw e;
  }
}
