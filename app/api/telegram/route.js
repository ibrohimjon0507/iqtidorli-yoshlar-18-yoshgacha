import postgres from "postgres";
import { checkHook, onMessage } from "../../../lib/telegram.mjs";
const sql = process.env.IQ_DATABASE_URL
  ? postgres(process.env.IQ_DATABASE_URL, {
      max: 2,
      prepare: false,
      connect_timeout: 6,
    })
  : null;
export async function POST(req) {
  if (!sql || !checkHook(req.headers.get("x-telegram-bot-api-secret-token")))
    return new Response(null, { status: 403 });
  try {
    const text = await req.text();
    if (text.length < 32768) await onMessage(sql, JSON.parse(text).message);
    return new Response("ok");
  } catch {
    return new Response(null, { status: 503 });
  }
}
