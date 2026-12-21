import { botName, telegram } from "./lib/telegram.mjs";
import { digest } from "./lib/auth.mjs";
const origin = new URL(process.argv[2]);
if (
  origin.protocol !== "https:" ||
  !process.env.IQ_TELEGRAM_TOKEN ||
  !(process.env.IQ_SECRET?.length >= 32)
)
  throw Error("Sozlamalarni tekshiring");
try {
  const me = await telegram("getMe");
  if (me.username.toLowerCase() !== botName().toLowerCase()) throw Error();
  const url = origin.origin + "/api/telegram";
  const info = await telegram("getWebhookInfo");
  if (info.url && info.url !== url) throw Error();
  await telegram("setWebhook", {
    url,
    secret_token: digest("telegram-webhook-v1"),
    allowed_updates: ["message"],
  });
  console.log("Ulandi", url);
} catch {
  console.error(
    "Telegram sozlamalarini tekshiring. Boshqa webhook almashtirilmaydi.",
  );
  process.exitCode = 1;
}
