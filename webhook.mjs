import { connect } from "./lib/telegram.mjs";
if (!process.env.IQ_TELEGRAM_TOKEN || !(process.env.IQ_SECRET?.length >= 32))
  throw Error("Sozlamalarni tekshiring");
try {
  console.log("Ulandi", await connect(process.argv[2]));
} catch {
  console.error(
    "Telegram sozlamalarini tekshiring. Boshqa webhook almashtirilmaydi.",
  );
  process.exitCode = 1;
}
