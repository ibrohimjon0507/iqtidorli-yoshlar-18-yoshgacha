import { LIMIT, readAvatar, saveAvatar } from "../../lib/avatar.mjs";
import { PHOTO_LIMIT, dropPhoto, readPhoto, savePhoto } from "../../lib/photos.mjs";
import { decide, sweep } from "../../lib/youth.mjs";
import { register } from "../../lib/register.mjs";
import { allowed, begin, dress, end, person } from "../../lib/visit.mjs";
import { people, secret } from "../../lib/people.mjs";
import { demoKeys, listVault, unlock } from "../../lib/vault.mjs";
import { kid, ownPassword } from "../../lib/staff.mjs";
import * as demo from "../../lib/demo.mjs";
import { NextResponse } from "next/server";
import postgres from "postgres";
import { initial, expire } from "../../lib/engine.mjs";
import { view, execute } from "../../lib/access.mjs";
import { authenticate, enter, digest, intakeOpen, limit, lessonCode, childPin, staffReady, intake } from "../../lib/auth.mjs";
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
const flags = (s) => ({
  ready: staffReady(),
  open: intake() || !!(staffReady() && s?.intake?.open),
  notice: (s?.intake?.open && s.intake.notice) || process.env.IQ_NOTICE || "",
  version: (s?.intake?.open && s.intake.version) || process.env.IQ_CONSENT_VERSION || "",
});
const personnel = ["invite", "removeStaff", "resetPass", "participant", "approvePerson"];
// Returns the opened list; "demoKeys" re-reads it for an already opened page.
async function vault(tx, s, user, { op, p }) {
  await unlock(tx, s, user, p);
  if (op === "demoKeys") await demoKeys(tx, s, user, secret);
  return listVault(tx, user);
}
const scope = (user) => (user.demo ? "demo|" : "");
async function verifyCode(tx, s, user, { id, p }) {
  if (!(await limit(tx, "code" + user.actor, 6, 600)))
    throw Error("Juda ko‘p urinish. Biroz kuting.");
  const a = s.apps.find((x) => x.id === id);
  const group = scope(user) + a?.group;
  if (!a || ![lessonCode(group), lessonCode(group, 1)].includes(p?.code))
    throw Error("Kod noto‘g‘ri yoki eskirgan. Trenerdan yangisini so‘rang");
}
async function verifyPin(tx, s, user, { id, p }) {
  if (!(await limit(tx, "pin" + scope(user) + id, 5, 600)))
    throw Error("Juda ko‘p urinish. 10 daqiqadan keyin qayta urining.");
  const a = s.apps.find((x) => x.id === id);
  if (!a || p?.pin !== childPin(scope(user), a)) throw Error("PIN xato. Ota-onadan so‘rang");
}
const pins = (user, s, out) =>
  Object.fromEntries(
    out.apps.map((x) => [x.id, childPin(scope(user), s.apps.find((a) => a.id === x.id))]),
  );
const codes = (user, out) =>
  Object.fromEntries((user.groups || []).filter((id) => out.groups.some((g) => g.id === id)).map((id) => [id, lessonCode(scope(user) + id)]));
async function showPhoto(tx, s, user, id) {
  try {
    return reply({ image: await readPhoto(tx, user && view(s, user).photos, user || {}, id) });
  } catch (e) {
    return reply({ error: e.message }, 404);
  }
}
// Demo accounts work only with iq_demo and never reach the code below.
async function sample(tx, user, { op, id, p, rev }) {
  let s = expire(await demo.load(tx));
  let issued, keys;
  if (op === "seePhoto") return showPhoto(tx, s, user, id);
  if (op !== "read") {
    try {
      if (["signin", "password", "child", "childOff", "intake"].includes(op))
        throw Error("Namuna rejimida bu amal o‘chirilgan");
      if (op === "checkin") await verifyCode(tx, s, user, { id, p });
      if (op === "checkpin") await verifyPin(tx, s, user, { id, p });
      if (op === "demoReset") {
        s = demo.build();
        await demo.restore(tx, true);
      } else if (["demoClear", "demoFill"].includes(op)) {
        if (user.role !== "admin") throw Error("Ruxsat yo‘q");
        await (op === "demoClear" ? demo.clear(tx) : demo.fill(tx));
        s = await demo.load(tx);
      } else if (op === "avatar") await saveAvatar(tx, user.login, p.image);
      else if (op === "youthOk") await decide(tx, s, user, { id, p });
      else if (op === "photo") await savePhoto(tx, s, user, p);
      else if (op === "dropPhoto") await dropPhoto(tx, s, user, id);
      else if (["vault", "demoKeys"].includes(op)) keys = await vault(tx, s, user, { op, p });
      else if (personnel.includes(op))
        issued = await people(tx, s, user, { op, p }, demo.flags);
      else s = execute(s, user, { op, id, p, rev }, true);
    } catch (e) {
      return reply(
        { error: e instanceof TypeError || e instanceof RangeError ? "Maydonlarni tekshiring" : e.message },
        409,
      );
    }
    await demo.save(tx, s);
  }
  const out = { ...view(s, user), ...demo.flags };
  out.user = { ...out.user, name: user.name, password: true, avatar: await readAvatar(tx, user.login) };
  out.issued = issued;
  if (user.role === "admin") out.demoOff = await demo.isOff(tx);
  out.vault = keys;
  if (user.role === "ustoz") out.codes = codes(user, out);
  if (["oila", "bola"].includes(user.role)) out.pins = pins(user, s, out);
  if (["admin", "oila"].includes(user.role)) {
    const rows = await tx`select phone,profile from iq_staff where profile->'demo' is not null order by profile->>'role',phone`;
    if (user.role === "admin") out.staff = rows;
    else
      out.kids = Object.fromEntries(
        rows.filter((x) => out.apps.some((a) => a.child === x.profile.child)).map((x) => [x.profile.child, x.phone]),
      );
  }
  return reply(user.visit ? await dress(tx, user, out) : out);
}
export async function POST(req) {
  try {
    if (
      new URL(req.headers.get("origin") || "https://invalid").host !==
        req.headers.get("host") ||
      req.headers.get("x-iq") !== "portal"
    )
      return reply({ error: "Ruxsat yo‘q" }, 403);
    const raw = await req.text();
    if (raw.length > PHOTO_LIMIT + 1000) return reply({ error: "Hajm katta" }, 413);
    let cmd = JSON.parse(raw);
    if (raw.length > ({ photo: PHOTO_LIMIT, avatar: LIMIT }[cmd.op] || 15000) + 1000)
      return reply({ error: "Hajm katta" }, 413);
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
    if (["send", "verify", "enter", "register"].includes(cmd.op)) {
      const ip = req.headers.get("x-vercel-forwarded-for") || "local";
      const result =
        cmd.op === "enter"
          ? await enter(sql, cmd.p || {}, ip)
          : cmd.op === "register"
            ? await register(sql, cmd.p || {}, ip)
          : await authenticate(sql, cmd.op, cmd.p || {}, ip);
      if (result.error) return reply(result, 403);
      const res = reply({
        sent: result.sent,
        link: result.link,
        role: result.role,
        pending: result.pending,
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
          await tx`select s.phone,s.version,s.acting,s.acting_until>now() as visiting,f.profile from iq_sessions s left join iq_staff f on s.phone=f.phone where s.token=${digest(token)} and s.expires>now() and s.version is not distinct from f.version for update of s`;
        if (row && !row.profile?.pending && (row.profile || (await intakeOpen(tx))))
          user = person(row.phone, row.profile);
        const boss = user;
        let guest;
        try {
          if (cmd.op === "leaveAs") {
            await end(tx, token);
            cmd = { op: "read" };
          } else if (cmd.op === "enterAs") {
            guest = await begin(tx, boss, token, row?.visiting, cmd.p);
            cmd = { op: "read" };
          } else if (row?.visiting && row.acting)
            [guest] = await tx`select phone,profile from iq_staff where phone=${row.acting}`;
        } catch (e) {
          return reply({ error: e.message }, 409);
        }
        if (boss && allowed(boss, guest))
          user = {
            ...person(guest.phone, guest.profile),
            visit: { boss, readonly: !guest.profile.demo },
          };
        if (cmd.op === "demoPeople") {
          if (boss?.role !== "admin") return reply({ error: "Ruxsat yo‘q" }, 403);
          const list =
            await tx`select phone as login,profile from iq_staff where profile->'demo' is not null and profile->'pending' is null order by phone`;
          return reply({ people: list.map(({ login, profile: x }) => ({ login, name: x.name, role: x.role, topic: x.topic, club: x.club })) });
        }
        if (user?.visit?.readonly && !["read", "seePhoto"].includes(cmd.op))
          return reply({ error: "Ko‘rish rejimida o‘zgartirib bo‘lmaydi" }, 403);
      }
      if (user?.demo) return await sample(tx, user, cmd);
      const write = cmd.op !== "read";
      if (write && !user)
        return reply({ error: "Kabinetga qayta kiring" }, 401);
      if (write)
        await tx`insert into iq_records values(1,${tx.json(initial())}) on conflict do nothing`;
      const [record] = write
        ? await tx`select data from iq_records where id=1 for update`
        : await tx`select data from iq_records where id=1`;
      let s = expire(record?.data || initial());
      let issued, keys;
      if (cmd.op === "seePhoto") return await showPhoto(tx, s, user, cmd.id);
      if (write) {
        // Lesson pictures live 14 days, also when no new ones are added.
        await tx`delete from iq_photos where at<now()-interval '14 days'`;
        await sweep(tx, s);
        try {
          if (
            cmd.op === "apply" &&
            cmd.p?.version !== flags(s).version
          )
            throw Error("Rozilik matni yangilandi");
          if (cmd.op === "checkin") await verifyCode(tx, s, user, cmd);
          if (["photo", "dropPhoto"].includes(cmd.op) && !flags(s).open) throw Error("Qabul hozircha yopiq");
          if (cmd.op === "checkpin") await verifyPin(tx, s, user, cmd);
          if (personnel.includes(cmd.op))
            issued = await people(tx, s, user, cmd, {
              open: flags(s).open,
              version: flags(s).version,
            });
          else if (cmd.op === "youthOk") await decide(tx, s, user, cmd);
          else if (cmd.op === "photo") await savePhoto(tx, s, user, cmd.p);
          else if (cmd.op === "dropPhoto") await dropPhoto(tx, s, user, cmd.id);
          else if (["vault", "demoKeys"].includes(cmd.op))
            keys = await vault(tx, s, user, cmd);
          else if (["demoClear", "demoFill"].includes(cmd.op)) {
            if (user.role !== "admin") throw Error("Ruxsat yo‘q");
            await (cmd.op === "demoClear" ? demo.clear(tx) : demo.fill(tx));
            s.audit.push({ op: cmd.op, id: "demo", role: user.role, actor: user.actor, at: Date.now() });
          } else if (cmd.op === "avatar")
            await saveAvatar(tx, user.login, cmd.p.image);
          else if (["child", "childOff"].includes(cmd.op))
            await kid(tx, s, user, cmd);
          else if (cmd.op === "password")
            await ownPassword(tx, s, user, cmd, token);
          else s = execute(s, user, cmd, flags(s).open);
          if (cmd.op === "apply")
            s.apps.at(-1).version = flags(s).version;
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
        await tx`insert into iq_events(actor,action,record) values(${(user.visit?.boss || user).actor},${user.visit ? "view-as" : cmd.op},${write ? (cmd.id ?? "settings") : null})`;
      const staff =
        user?.role === "admin"
          ? await tx`select phone,profile from iq_staff where profile->'demo' is null order by phone`
          : undefined;
      const out = { ...view(s, user), ...flags(s), staff, issued, vault: keys };
      if (user) {
        out.user.name = user.name;
        if (user.role === "admin") out.demoOff = await demo.isOff(tx);
        out.user.avatar = await readAvatar(tx, user.login);
        if (user.role === "ustoz") out.codes = codes(user, out);
        if (["oila", "bola"].includes(user.role)) out.pins = pins(user, s, out);
        out.user.password = !!user.password || cmd.op === "password";
        if (user.role === "oila") {
          const mine = [...new Set(out.apps.map((a) => a.child))];
          const rows = mine.length
            ? await tx`select phone,profile->>'child' as child from iq_staff where profile->>'role'='bola' and profile->>'child' in ${tx(mine)}`
            : [];
          out.kids = Object.fromEntries(rows.map((r) => [r.child, r.phone]));
        }
      }
      return reply(user?.visit ? await dress(tx, user, out) : out);
    });
  } catch {
    return reply({ error: "Xizmat vaqtincha mavjud emas" }, 503);
  }
}
