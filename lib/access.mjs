import { reports, results, control, marks, proof } from "./reports.mjs";
import {
  change,
  check,
  active,
  regions,
  days,
  slots,
  free,
  need,
  enabled,
  initial,
  today,
  shut,
  fixable,
  closed,
} from "./engine.mjs";
import { topics } from "./topics.mjs";
import { inside } from "./places.mjs";
import { choice } from "./youth.mjs";
function valid(b) {
  check(b, "Ma’lumotlar noto‘g‘ri yoki ruxsat yo‘q");
}
const pick = (o, keys) =>
  Object.fromEntries(
    keys
      .split(" ")
      .filter((k) => Object.hasOwn(o, k))
      .map((k) => [k, o[k]]),
  );
const fields = {
  apply:
    "who first last middle guardian birth street town r d days slots club support note group consent phone paper paperDate storage share photoOk",
  pledge: "name phone group amount seats months",
  center: "name tax phone address leader category cap price conditions r",
  ticket: "body kind",
  saveGroup:
    "open name center teacher town street address equipment r min max time slot days access cap price discount funded start photo lat lng",
};
const within = (u, x) =>
  !!x &&
  (u.role === "oila"
    ? x.phone === u.phone
    : u.role === "bola"
      ? !!u.child && x.child === u.child
      : u.role === "ish"
      ? u.r === x.r && u.town === x.town
      : ["ustoz", "markaz"].includes(u.role)
        ? u.groups?.includes(x.group) && active(x)
        : u.role === "moliya"
          ? !!x.invoice
          : false);
export function view(s, u) {
  const role = u?.role,
    admin = role === "admin",
    site = role === "sayt",
    finance = role === "moliya",
    panel = role === "panel";
  const groups = s.groups
    .filter(
      (g) =>
        admin ||
        site ||
        (role === "ustoz" && u.groups?.includes(g.id)) ||
        enabled(s, g) ||
        (u && s.apps.some((x) => x.group === g.id && within(u, x))) ||
        (u &&
          s.pledges.some(
            (q) => q.group === g.id && (finance || q.owner === u.phone),
          )) ||
        panel,
    )
    .map((g) => ({
      ...g,
      remaining: free(s, g),
      needed: need(s, g),
      ...(admin || site
        ? { enrolled: s.apps.filter((a) => a.group === g.id && active(a)).length }
        : {}),
    }));
  const out = {
    ...initial(),
    discoveries: (s.discoveries || [])
      .filter((x) => admin || site || x.published)
      .map((x) =>
        pick(
          x,
          "id topic name title date story published" + (admin || site ? " group" : ""),
        ),
      )
      .sort((a, b) => b.date.localeCompare(a.date)),
    groups,
    active: s.active,
    disabled: s.disabled,
    hours: s.hours,
    remind: s.remind,
    rev: s.audit.length,
    passwordLogin: s.login === "password",
    register: !!s.register,
  };
  if (!u) return out;
  if (role === "ustoz") out.assigned = u.groups || [];
  out.reports = reports(s, u);
  if (admin || out.reports.length) out.results = results(s, u);
  if (role === "ustoz")
    out.contests = (s.contests || []).filter((c) => u.groups?.includes(c.group));
  out.user = { role, phone: u.phone };
  out.apps = s.apps
    .filter((x) => admin || panel || within(u, x))
    .map((x) =>
      admin
        ? {
            ...pick(x, "id first last club r status group start"),
            // Contact details only while an application is being handled.
            ...(active(x)
              ? {}
              : pick(x, "birth town street d days slots who guardian phone note support history until reason")),
            roll: (x.roll || []).map((y) => ({ ...y, proof: proof(x, y) })),
          }
        : panel
          ? pick(x, "r status group")
          : finance
            ? pick(x, "id group status invoice invoices roll club r town history")
            : ["ustoz", "markaz"].includes(role)
              ? pick(
                  x,
                  "id first last group status roll club r town history start progress invoice invoices checks photoOk",
                )
              : role === "bola"
                ? {
                    ...pick(
                      x,
                      "id first last group status roll club r town start progress checks",
                    ),
                    previous: (x.previous || []).map((t) => ({ roll: t.roll })),
                  }
                : x,
    );
  if (role === "ustoz") 
    for (const a of out.apps) {
      // Coaches need only the closed date, never the amounts.
      if (a.invoice) a.invoice = { through: shut(a) };
      delete a.invoices;
      a.roll = (a.roll || []).map((x) => {
        const p = proof(a, x);
        return { ...x, proof: p === "no" ? "wait" : p };
      });
      // A parent's objection goes to the administrator, not to the coach.
      a.checks = (a.checks || []).filter((c) => c.by === "bola");
    }
  if (role === "oila" || role === "ustoz") {
    const allowed = new Map(
      out.apps.filter(active).map((a) => [a.id, a.group]),
    );
    out.messages = (s.messages || []).filter(
      (m) => allowed.has(m.id) && allowed.get(m.id) === m.group,
    );
  }
  if (["oila", "bola"].includes(role))
    // A family sees its own place, not the other children.
    out.contests = (s.contests || []).flatMap((c) =>
      c.places
        .filter((x) => out.apps.some((a) => a.id === x.id))
        .map((x) => ({ id: c.id, app: x.id, name: c.name, date: c.date, place: x.place, total: c.places.length })),
    );
  const fresh14 = (s.photos || []).filter((x) => x.at > Date.now() - 14 * 86400000);
  if (admin || role === "ustoz" || role === "oila")
    out.photos = fresh14.filter(
      (x) =>
        admin ||
        (role === "ustoz" && u.groups?.includes(x.group)) ||
        (role === "oila" &&
          out.apps.some((a) => a.group === x.group && active(a) && a.roll.some((y) => y.date === x.date))),
    );
  if (admin) out.intake = s.intake;
  if (role === "bola") out.me = (s.youths || []).find((y) => y.id === (u.login || u.phone));
  if (role === "oila") out.youths = (s.youths || []).filter((y) => y.parent === u.phone);
  out.tickets = s.tickets.filter(
    (t) =>
      admin ||
      (role === "panel" && t.kind === "Shikoyat") ||
      (role === "ish" &&
        t.kind !== "Shikoyat" &&
        s.apps.some((a) => a.phone === t.owner && within(u, a))) ||
      (role === "oila" && t.owner === u.phone),
  );
  out.pledges = s.pledges.filter(
    (q) => admin || finance || q.owner === u.phone,
  );
  out.centers = s.centers.filter(
    (c) => admin || (role === "hudud" && c.r === u.r) || c.owner === u.phone,
  );
  if (admin || panel || finance)
    out.payments = s.payments.map((x) =>
      finance ? x : pick(x, "amount group date"),
    );
  if (admin) out.audit = s.audit;
  if (admin || panel) out.control = control(s);
  return out;
}
// Reject only when this same record changed after the page was loaded.
export function fresh(s, id, rev) {
  check(
    Number.isSafeInteger(rev) &&
      rev >= 0 &&
      rev <= s.audit.length &&
      !s.audit.slice(rev).some((x) => x.id === id),
    "Ma’lumot yangilangan. Sahifani qayta oching.",
  );
}
const creates = ["apply", "center", "pledge", "ticket"];
function quota(s, u) {
  const since = Date.now() - 86400000;
  let n = 0;
  for (let i = s.audit.length - 1; i >= 0 && s.audit[i].at > since; i--)
    if (s.audit[i].actor === u.actor && creates.includes(s.audit[i].op)) n++;
  check(n < 20, "Bugungi yuborish chegarasiga yetdingiz");
}
export function execute(s, u, { op, id, p = {}, rev }, open) {
  if (op === "settings") id = "settings";
  valid(
    u &&
      typeof id === "string" &&
      id.length <= 80 &&
      p &&
      typeof p === "object" &&
      !Array.isArray(p),
  );
  fresh(s, op === "message" ? null : id, rev);
  const role = u.role;
  valid(role !== "bola" || ["checkin", "wish"].includes(op));
  if (op === "wish") {
    const y = (s.youths || []).find((v) => v.id === (u.login || u.phone));
    valid(role === "bola" && id === "wish" && y);
    check(!Array.isArray(p.wishes) || p.wishes.length <= 5, "Ko‘pi bilan 5 ta to‘garak tanlang");
    Object.assign(y, choice(s, p));
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  if (op === "signin") {
    valid(role === "admin" && id === "signin" && typeof p.bot === "boolean");
    s.login = p.bot ? "bot" : "password";
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now(), bot: p.bot });
    return s;
  }
  if (op === "intake") {
    valid(role === "admin" && id === "intake" && typeof p.open === "boolean");
    const old = s.intake || {};
    if (!p.open) s.intake = { ...old, open: false };
    else {
      const text = (k, min, max) => {
        check(typeof p[k] === "string" && p[k].trim().length >= min && p[k].length <= max, "Hamma maydonni to‘ldiring");
        return p[k].trim();
      };
      const next = { org: text("org", 3, 150), phone: text("phone", 9, 30), address: text("address", 5, 200), notice: text("notice", 100, 4000) };
      check(next.notice.includes(next.org), "Rozilik matnida mas’ul tashkilot nomi bo‘lsin");
      check(p.sure === true, "Javobgarlikni tasdiqlang");
      // Families agree to an exact text, so an edited one gets a new number.
      const n = old.notice === next.notice ? old.n : (old.n || 0) + 1;
      s.intake = { ...next, open: true, n, version: today() + "/" + n };
      if (old.notice === next.notice) s.intake.version = old.version;
    }
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now(), open: p.open });
    return s;
  }
  if (op === "photoOk") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "oila" && within(u, a) && typeof p.on === "boolean");
    for (const x of s.apps) if (x.child === a.child) x.photoOk = p.on;
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now(), on: p.on });
    return s;
  }
  if (op === "registration") {
    valid(role === "admin" && id === "registration" && typeof p.open === "boolean");
    s.register = p.open;
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now(), open: p.open });
    return s;
  }
  if (op === "saveDiscovery" || op === "hideDiscovery") {
    valid(["admin", "sayt"].includes(role) && /^[a-f0-9-]{36}$/.test(id));
    const items = (s.discoveries ??= []),
      i = items.findIndex((x) => x.id === id);
    if (op === "hideDiscovery") {
      valid(i >= 0);
      items[i].published = false;
    } else {
      const x = {
        id,
        published: p.published === true,
        topic: p.topic,
        group: p.group || "",
        date: p.date,
      };
      valid(
        (!p.group ||
          s.groups.some((g) => g.id === p.group && g.photo === p.topic)) &&
          topics.some((t) => t.slug === p.topic) &&
          typeof p.date === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
          p.date <= today() &&
          new Date(p.date).toISOString().startsWith(p.date),
      );
      for (const [key, max] of Object.entries({
        name: 80,
        title: 140,
        story: 500,
      })) {
        valid(
          typeof p[key] === "string" && p[key].trim() && p[key].length <= max,
        );
        x[key] = p[key].trim();
      }
      if (x.published) {
        check(p.consent === true, "E’lon qilish uchun rozilikni tasdiqlang");
        x.confirmedAt = Date.now();
      }
      if (i < 0) items.unshift(x);
      else items[i] = x;
    }
    s.audit.push({
      id,
      role,
      op,
      actor: u.actor,
      at: Date.now(),
      published: items.find((x) => x.id === id).published,
    });
    return s;
  }
  if (!open)
    check(
      (role === "admin" && ["saveGroup", "area", "group", "settings"].includes(op)) ||
        (role === "sayt" && ["saveGroup", "area", "group"].includes(op)),
      "Qabul hozircha yopiq",
    );
  if (op === "message") {
    const a = s.apps.find((x) => x.id === id);
    valid(
      ["oila", "ustoz"].includes(role) &&
        within(u, a) &&
        active(a) &&
        a.group &&
        a.group === p.group,
    );
    valid(typeof p.body === "string" && p.body.trim() && p.body.length <= 800);
    const at = Date.now();
    const thread = (s.messages ??= []);
    check(
      thread.filter((m) => m.id === id && m.role === role && at - m.at < 60000)
        .length < 10,
      "Biroz kuting",
    );
    thread.push({ id, group: a.group, role, at, body: p.body.trim() });
    s.audit.push({ op, id, role, actor: u.actor, at });
    return s;
  }
  if (op === "journal") {
    valid(
      role === "ustoz" &&
        u.groups?.includes(id) &&
        Array.isArray(p.entries) &&
        p.entries.length > 0 &&
        p.entries.length <= 120,
    );
    valid(
      typeof p.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
        new Date(p.date).toISOString().startsWith(p.date) &&
        p.date <= today(),
    );
    const copy = structuredClone(s);
    for (const item of p.entries) {
      const a = copy.apps.find((x) => x.id === item.id);
      valid(
        a &&
          within(u, a) &&
          a.group === id &&
          marks.includes(item.mark) &&
          p.date >= a.start &&
          p.date > shut(a),
      );
      const saved = a.roll.find((x) => x.date === p.date);
      if (saved) {
        check(saved.mark !== item.mark, "Bu kun uchun davomat kiritilgan");
        check(!saved.judged, "Bu davomatni administrator tekshirgan");
        check(fixable(p.date) || saved.back, "Davomatni faqat 7 kun ichida tuzatish mumkin");
        copy.audit.push({
          role, actor: u.actor, id: a.id, at: Date.now(), op: "rollFix",
          date: p.date, from: saved.mark, to: item.mark,
        });
        Object.assign(saved, { mark: item.mark, fixed: true });
        delete saved.back;
        if (item.mark !== marks[0] || a.status === "Qatnashmoqda") continue;
      } else
        a.roll.push({
          date: p.date,
          mark: item.mark,
          at: Date.now(),
          ...(p.date < today() ? { late: true } : {}),
        });
      a.roll.sort((x, y) => x.date.localeCompare(y.date));
      if (item.mark === marks[0] && a.status === "Yo‘llanma berildi") {
        a.status = "Qatnashmoqda";
        a.history.push([Date.now(), a.status]);
      }
      if (!saved)
        copy.audit.push({
          role,
          actor: u.actor,
          id: a.id,
          at: Date.now(),
          op: "roll",
        });
    }
    return copy;
  }
  // The lesson code itself is verified in the API route before this point.
  if (op === "checkin") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "bola" && within(u, a) && active(a) && a.start <= today());
    check(!a.checks?.some((x) => x.date === today() && x.by === "bola"), "Bugun allaqachon tasdiqlangan");
    (a.checks ??= []).push({ date: today(), by: "bola", came: true, at: Date.now() });
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  if (op === "attest") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "oila" && within(u, a) && typeof p.came === "boolean");
    const row = a.roll.find((x) => x.date === p.date);
    valid(row && !row.judged && row.mark !== marks[3]);
    check(fixable(p.date), "Faqat so‘nggi 7 kunni tasdiqlash mumkin");
    a.checks = (a.checks || []).filter((x) => !(x.date === p.date && x.by === "oila"));
    a.checks.push({ date: p.date, by: "oila", came: p.came, at: Date.now() });
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  // Only the coach writes marks. The administrator can return one or close the case.
  if (op === "judge") {
    const a = s.apps.find((x) => x.id === id),
      row = a?.roll.find((x) => x.date === p.date);
    valid(["admin", "panel"].includes(role) && row && ["return", "close"].includes(p.action));
    if (p.action === "return") {
      check(p.date > shut(a), "Bu kunga hisob chiqarilgan");
      row.back = true;
    } else {
      delete row.back;
      row.judged = true;
    }
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now(), date: p.date, action: p.action });
    return s;
  }
  // The child's number itself is verified in the API route before this point.
  if (op === "checkpin") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "ustoz" && within(u, a) && active(a) && a.start <= today());
    check(!a.checks?.some((x) => x.date === today() && x.by === "bola"), "Bugun allaqachon tasdiqlangan");
    (a.checks ??= []).push({ date: today(), by: "bola", via: "pin", came: true, at: Date.now() });
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  if (op === "newPin") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "oila" && within(u, a));
    const pinv = (a.pinv || 0) + 1;
    for (const x of s.apps) if (x.child === a.child) x.pinv = pinv;
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  if (op === "share") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "oila" && within(u, a) && typeof p.on === "boolean");
    for (const x of s.apps) if (x.child === a.child) Object.assign(x, { share: p.on, shareAt: Date.now() });
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now(), on: p.on });
    return s;
  }
  if (op === "contest" || op === "dropContest") {
    const list = (s.contests ??= []),
      i = list.findIndex((x) => x.id === id);
    valid(role === "ustoz" && /^c-[a-f0-9-]{36}$/.test(id));
    valid(i < 0 || u.groups?.includes(list[i].group));
    if (op === "dropContest") {
      valid(i >= 0);
      list.splice(i, 1);
    } else {
      valid(
        u.groups?.includes(p.group) &&
          (i < 0 || list[i].group === p.group) &&
          typeof p.name === "string" && p.name.trim() && p.name.length <= 120 &&
          typeof p.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
          new Date(p.date).toISOString().startsWith(p.date) && p.date <= today() &&
          Array.isArray(p.places) && p.places.length <= 200,
      );
      check(p.places.length, "Kamida bitta bolaning o‘rnini kiriting");
      valid(new Set(p.places.map((x) => x?.id)).size === p.places.length);
      const places = p.places.map((x) => {
        const a = s.apps.find((y) => y.id === x.id);
        valid(a && within(u, a) && a.group === p.group && Number.isInteger(x.place) && x.place >= 1 && x.place <= 999);
        return { id: x.id, place: x.place };
      });
      const c = { id, group: p.group, name: p.name.trim(), date: p.date, places: places.sort((a, b) => a.place - b.place) };
      if (i < 0) list.unshift(c);
      else list[i] = c;
    }
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  if (op === "progress") {
    const a = s.apps.find((x) => x.id === id);
    valid(role === "ustoz" && within(u, a));
    const note = { date: today() };
    for (const k of ["skill", "goal", "result"]) {
      valid(typeof p[k] === "string" && p[k].length <= 400);
      note[k] = p[k].trim();
    }
    valid(note.skill && note.goal);
    if (p.level) {
      valid(["1", "2", "3", "4", "5"].includes(String(p.level)));
      note.level = Number(p.level);
    }
    if (p.place || p.contest) {
      check(
        typeof p.contest === "string" &&
          p.contest.trim() &&
          p.contest.length <= 120 &&
          /^[1-9]\d{0,3}$/.test(String(p.place)) &&
          ["number", "string"].includes(typeof p.place),
        "Musobaqa nomi va o‘rinni birga kiriting",
      );
      note.place = Number(p.place);
      note.contest = p.contest.trim();
    }
    (a.progress ??= []).push(note);
    s.audit.push({ op, id, role, actor: u.actor, at: Date.now() });
    return s;
  }
  if (Object.hasOwn(fields, op)) p = pick(p, fields[op]);
  for (const [k, v] of Object.entries(p))
    valid(
      typeof v === "string"
        ? v.length <= 500
        : typeof v === "boolean" ||
            Number.isSafeInteger(v) ||
            (["lat", "lng"].includes(k) && (v === null || Number.isFinite(v))) ||
            (["days", "slots"].includes(k) &&
              Array.isArray(v) &&
              v.length <= 7 &&
              v.every((t) => (k === "days" ? days : slots).includes(t))),
    );
  if (op === "saveGroup") {
    valid(["admin", "sayt"].includes(role));
    const { open, ...g } = p;
    const topic = topics.find((t) => t.slug === g.photo);
    check(topic, "Mashg‘ulot mavzusini tanlang");
    valid(/^g-[a-f0-9-]{36}$/.test(id));
    for (const [k, label, must] of [
      ["name", "To‘garak nomini yozing", 1],
      ["center", "Markaz nomini yozing", 1],
      ["teacher", "Murabbiy ismini yozing", 1],
      ["town", "Tuman yoki shaharni yozing", 1],
      ["street", "Mahallani yozing", 1],
      ["address", "Ko‘cha va uyni yozing", 1],
      ["equipment", "Jihozlar matni juda uzun", 0],
    ])
      check(typeof g[k] === "string" && (!must || g[k].trim()) && g[k].length <= 150, label);
    check(Number.isSafeInteger(g.r) && regions[g.r], "Viloyatni tanlang");
    check(Number.isSafeInteger(g.slot) && slots[g.slot], "Vaqt oralig‘ini tanlang");
    check(Array.isArray(g.days) && g.days.length && g.days.every((d) => days.includes(d)), "Kamida bitta dars kunini belgilang");
    check(/^([01]\d|2[0-3]):[0-5]\d$/.test(g.time), "Dars vaqtini kiriting");
    check(
      /^\d{4}-\d\d-\d\d$/.test(g.start) && !Number.isNaN(Date.parse(g.start)) && new Date(g.start).toISOString().startsWith(g.start),
      "Boshlanish sanasini kiriting",
    );
    const whole = (k) => Number.isSafeInteger(g[k]) && g[k] >= 0 && g[k] <= 1000000000;
    check(whole("min") && whole("max") && g.min >= 5 && g.max <= 18, "Yosh 5 dan 18 gacha bo‘lsin");
    check(g.min <= g.max, "Eng kichik yosh eng kattasidan oshmasin");
    check(whole("cap") && g.cap > 0 && g.cap <= 10000, "Nechta bola sig‘ishini yozing");
    check(whole("funded") && g.funded <= g.cap, "Moliyalashtirilgan o‘rinlar sig‘imdan oshmasin");
    check(whole("price") && whole("discount") && g.discount <= g.price, "Chegirma narxdan oshmasin");
    const marked = g.lat != null || g.lng != null;
    check(!marked || inside(g.lat, g.lng), "Xaritada O‘zbekiston ichidan joy belgilang");
    const old = s.groups.find((x) => x.id === id);
    check(
      !s.pledges.some((q) => q.group === id) &&
        !s.apps.some((a) => a.group === id),
      "Bog‘langan yozuvlar bor. Yangi guruh oching.",
    );
    if (old) Object.assign(old, g, { d: topic.d });
    else {
      s.groups.push({ ...g, id, d: topic.d });
      s.disabled.push(id);
    }
    // "Save and open": the club and its region become visible at once.
    if (open === true) {
      s.disabled = s.disabled.filter((x) => x !== id);
      if (!s.active.includes(g.r)) s.active = [...s.active, g.r];
    }
    s.audit.push({ op, id, role, at: Date.now(), actor: u.actor });
    return s;
  }
  if (creates.includes(op)) {
    if (u.role !== "ish") quota(s, u);
    valid(/^IQ-[0-9A-F-]{36}$/.test(id));
    valid(
      ![...s.apps, ...s.centers, ...s.pledges, ...s.tickets].some(
        (x) => x.id === id,
      ),
    );
    if (op === "apply") {
      if (role === "oila") {
        p.phone = u.phone;
        delete p.paper;
        delete p.paperDate;
        delete p.storage;
      } else valid(role === "ish" && within(u, p));
      valid(
        p.consent === true &&
          p.town?.trim() &&
          ["Ona", "Ota", "Qonuniy vakil", "O‘zim"].includes(p.who) &&
          Array.isArray(p.days) &&
          Array.isArray(p.slots) &&
          /^\d{4}-\d\d-\d\d$/.test(p.birth) &&
          new Date(p.birth).toISOString().startsWith(p.birth),
      );
      const mine = s.apps.filter(
        (x) => x.phone === p.phone && x.status !== closed,
      );
      check(mine.length < 10, "Bitta raqamdan 10 tagacha ochiq ariza mumkin");
      const same = (v) => String(v || "").trim().toLowerCase();
      check(
        !mine.some(
          (x) =>
            same(x.first) === same(p.first) &&
            same(x.last) === same(p.last) &&
            x.birth === p.birth &&
            (x.group || "") === (p.group || "") &&
            same(x.club) === same(p.club),
        ),
        "Bu ariza avval yuborilgan",
      );
    } else {
      p.owner = u.phone;
      if (op === "center") valid(Number.isInteger(p.r) && regions[p.r]);
    }
  } else if (op === "revoke")
    valid(s.pledges.some((x) => x.id === id && x.owner === u.phone));
  else if (op === "approve")
    valid(
      s.centers.some((x) => x.id === id && x.r === u.r) && p.checked === true,
    );
  else if (op === "reply")
    valid(
      view(s, u).tickets.some((x) => x.id === id) &&
        ["ish", "panel", "admin"].includes(role),
    );
  else if (role === "admin" && ["offer", "reject", "finish"].includes(op))
    valid(s.apps.some((x) => x.id === id));
  else if (!["area", "settings", "group", "contract"].includes(op))
    valid(
      within(
        u,
        s.apps.find((x) => x.id === id),
      ),
    );
  if (op === "area") valid(Number.isInteger(p.r));
  if (op === "settings")
    valid(Number.isInteger(p.hours) && Number.isInteger(p.remind));
  if (op === "roll")
    valid(
      typeof p.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
        new Date(p.date).toISOString().startsWith(p.date),
    );
  const result = change(s, { op, id, p, role });
  result.audit.at(-1).actor = u.actor;
  return result;
}
