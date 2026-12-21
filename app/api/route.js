import { NextResponse } from "next/server";
import postgres from "postgres";
import { initial, change, expire } from "../../lib/engine.mjs";
const sql = process.env.IQ_DATABASE_URL
  ? postgres(process.env.IQ_DATABASE_URL, { prepare: false, max: 3 })
  : null;
const sessions = (globalThis.iqSessions ??= new Map());
const send = (body, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req) {
  if (
    new URL(req.headers.get("origin") || "https://invalid").host !==
      req.headers.get("host") ||
    req.headers.get("x-iq") !== "trial"
  )
    return send({ error: "Ruxsat yo‘q" }, 403);
  let id = req.cookies.get("iq_session")?.value;
  if (!/^[a-f0-9-]{36}$/.test(id || "")) id = crypto.randomUUID();
  const raw = await req.text();
  if (raw.length > 16000) return send({ error: "Matn juda katta" }, 413);
  try {
    const cmd = JSON.parse(raw);
    function run(s) {
      s = expire(s || initial());
      if (cmd.op === "read") return s;
      if (cmd.op === "reset") return initial();
      if (cmd.rev !== s.audit.length)
        throw Error("Holat o‘zgardi. Sahifani yangilang.");
      return change(s, cmd);
    }
    let state;
    if (sql) {
      await sql`CREATE TABLE IF NOT EXISTS iq_trial(id uuid primary key, data jsonb not null, updated timestamptz default now())`;
      state = await sql.begin(async (tx) => {
        await tx`INSERT INTO iq_trial(id,data) VALUES(${id},${tx.json(initial())}) ON CONFLICT DO NOTHING`;
        const [r] =
          await tx`SELECT data FROM iq_trial WHERE id=${id} FOR UPDATE`;
        const next = run(r.data);
        await tx`UPDATE iq_trial SET data=${tx.json(next)},updated=now() WHERE id=${id}`;
        return next;
      });
    } else {
      state = run(sessions.get(id));
      if (sessions.size > 1000) sessions.delete(sessions.keys().next().value);
      sessions.set(id, state);
    }
    const res = send(state);
    res.cookies.set("iq_session", id, {
      httpOnly: true,
      sameSite: "strict",
      secure: !!process.env.VERCEL,
      maxAge: 86400,
      path: "/",
    });
    return res;
  } catch (e) {
    return send(
      { error: e.code ? "Saqlash xizmati vaqtincha ishlamayapti" : e.message },
      409,
    );
  }
}
