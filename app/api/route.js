import { manage } from "../../lib/staff.mjs";
import { NextResponse } from "next/server";
import postgres from "postgres";
import { initial, expire } from "../../lib/engine.mjs";
import { view, execute } from "../../lib/access.mjs";
import { authenticate, digest, staffReady, intake } from "../../lib/auth.mjs";
const sql = process.env.IQ_DATABASE_URL
  ? postgres(process.env.IQ_DATABASE_URL, {
      max: 3,
      prepare: false,
      connect_timeout: 6,
    })
  : null;
const reply = (data, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
const flags = () => ({
  ready: staffReady(),
  open: intake(),
  notice: process.env.IQ_NOTICE || "",
  version: process.env.IQ_CONSENT_VERSION || "",
});
export async function POST(req) {
  try {
    if (
      new URL(req.headers.get("origin") || "https://invalid").host !==
        req.headers.get("host") ||
      req.headers.get("x-iq") !== "portal"
    )
      return reply({ error: "Ruxsat yo‘q" }, 403);
    const raw = await req.text();
    if (raw.length > 16000) return reply({ error: "Hajm katta" }, 413);
    const cmd = JSON.parse(raw);
    if (!sql)
      return cmd.op === "read"
        ? reply({ ...initial(), ...flags() })
        : reply({ error: "Xizmat hali ulanmagan" }, 503);
    const token = req.cookies.get("iq_live")?.value;
    if (cmd.op === "logout") {
      if (token && staffReady())
        await sql`delete from iq_sessions where token=${digest(token)}`;
      const res = reply({ ok: true });
      res.cookies.delete("iq_live");
      return res;
    }
    if (["send", "verify"].includes(cmd.op)) {
      const result = await authenticate(
        sql,
        cmd.op,
        cmd.p,
        req.headers.get("x-vercel-forwarded-for") || "local",
      );
      if (result.error) return reply(result, 403);
      const res = reply({
        sent: result.sent,
        link: result.link,
        role: result.role,
      });
      if (result.token)
        res.cookies.set("iq_live", result.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/",
          maxAge: 28800,
        });
      return res;
    }
    return await sql.begin(async (tx) => {
      let user;
      if (token && staffReady()) {
        const [row] =
          await tx`select s.phone,s.version,f.profile from iq_sessions s left join iq_staff f on s.phone=f.phone where s.token=${digest(token)} and s.expires>now() and s.version is not distinct from f.version for update of s`;
        if (row && (row.profile || intake()))
          user = {
            ...row.profile,
            role: row.profile?.role || "oila",
            phone: row.phone,
            actor: digest(row.phone).slice(0, 18),
          };
      }
      const write = cmd.op !== "read";
      if (write && !user)
        return reply({ error: "Kabinetga qayta kiring" }, 401);
      if (write)
        await tx`insert into iq_records values(1,${tx.json(initial())}) on conflict do nothing`;
      const [record] = write
        ? await tx`select data from iq_records where id=1 for update`
        : await tx`select data from iq_records where id=1`;
      let s = expire(record?.data || initial());
      if (write) {
        try {
          if (
            cmd.op === "apply" &&
            cmd.p?.version !== process.env.IQ_CONSENT_VERSION
          )
            throw Error("Rozilik matni yangilandi");
          if (["invite", "removeStaff"].includes(cmd.op))
            await manage(tx, s, user, cmd);
          else s = execute(s, user, cmd, intake());
          if (cmd.op === "apply")
            s.apps.at(-1).version = process.env.IQ_CONSENT_VERSION;
        } catch (e) {
          return reply(
            {
              error:
                e instanceof TypeError || e instanceof RangeError
                  ? "Maydonlarni tekshiring"
                  : e.message,
            },
            409,
          );
        }
        await tx`update iq_records set data=${tx.json(s)} where id=1`;
      }
      if (user)
        await tx`insert into iq_events(actor,action,record) values(${user.actor},${cmd.op},${write ? (cmd.id ?? "settings") : null})`;
      const staff =
        user?.role === "admin"
          ? await tx`select phone,profile from iq_staff order by phone`
          : undefined;
      return reply({ ...view(s, user), ...flags(), staff });
    });
  } catch {
    return reply({ error: "Xizmat vaqtincha mavjud emas" }, 503);
  }
}
