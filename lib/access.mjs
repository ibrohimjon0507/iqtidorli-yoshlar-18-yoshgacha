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
} from "./engine.mjs";
import { topics } from "./topics.mjs";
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
    "who first last middle guardian birth street town r d days slots club support note group consent phone paper paperDate storage",
  pledge: "name phone group amount seats months",
  center: "name tax phone address leader category cap price conditions r",
  ticket: "body kind",
  saveGroup:
    "name center teacher town street address equipment r min max time slot days access cap price discount funded start photo",
};
const within = (u, x) =>
  !!x &&
  (u.role === "oila"
    ? x.phone === u.phone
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
    finance = role === "moliya",
    panel = role === "panel";
  const groups = s.groups
    .filter(
      (g) =>
        admin ||
        enabled(s, g) ||
        (u && s.apps.some((x) => x.group === g.id && within(u, x))) ||
        (u &&
          s.pledges.some(
            (q) => q.group === g.id && (finance || q.owner === u.phone),
          )) ||
        panel,
    )
    .map((g) => ({ ...g, remaining: free(s, g), needed: need(s, g) }));
  const out = {
    ...initial(),
    groups,
    active: s.active,
    disabled: s.disabled,
    hours: s.hours,
    remind: s.remind,
    rev: s.audit.length,
  };
  if (!u) return out;
  out.user = { role, phone: u.phone };
  out.apps = s.apps
    .filter((x) => admin || panel || within(u, x))
    .map((x) =>
      admin
        ? pick(x, "id first last club r status group")
        : panel
          ? pick(x, "r status group")
          : finance
            ? pick(x, "id group status invoice roll club r town history")
            : ["ustoz", "markaz"].includes(role)
              ? pick(
                  x,
                  "id first last group status roll club r town history start invoice",
                )
              : x,
    );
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
  return out;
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
  check(rev === s.audit.length, "Ma’lumot yangilangan. Sahifani qayta oching.");
  const role = u.role;
  if (!open)
    check(
      role === "admin" &&
        ["saveGroup", "area", "group", "settings"].includes(op),
      "Qabul hozircha yopiq",
    );
  if (Object.hasOwn(fields, op)) p = pick(p, fields[op]);
  for (const [k, v] of Object.entries(p))
    valid(
      typeof v === "string"
        ? v.length <= 500
        : typeof v === "boolean" ||
            Number.isSafeInteger(v) ||
            (["days", "slots"].includes(k) &&
              Array.isArray(v) &&
              v.length <= 7 &&
              v.every((t) => (k === "days" ? days : slots).includes(t))),
    );
  if (op === "saveGroup") {
    valid(role === "admin");
    const topic = topics.find((t) => t.slug === p.photo);
    valid(topic && /^g-[a-f0-9-]{36}$/.test(id));
    for (const k of [
      "name",
      "center",
      "teacher",
      "town",
      "street",
      "address",
      "equipment",
    ])
      valid(typeof p[k] === "string" && p[k].trim() && p[k].length <= 150);
    for (const k of [
      "r",
      "min",
      "max",
      "slot",
      "cap",
      "price",
      "discount",
      "funded",
    ])
      valid(Number.isSafeInteger(p[k]) && p[k] >= 0 && p[k] <= 1000000000);
    valid(
      regions[p.r] &&
        slots[p.slot] &&
        p.min >= 5 &&
        p.max <= 18 &&
        p.min <= p.max &&
        p.cap > 0 &&
        p.cap <= 10000 &&
        p.funded <= p.cap &&
        p.discount <= p.price &&
        Array.isArray(p.days) &&
        p.days.length &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) &&
        /^\d{4}-\d\d-\d\d$/.test(p.start) &&
        new Date(p.start).toISOString().startsWith(p.start),
    );
    const old = s.groups.find((x) => x.id === id);
    check(
      !s.pledges.some((q) => q.group === id) &&
        !s.apps.some((a) => a.group === id),
      "Bog‘langan yozuvlar bor. Yangi guruh oching.",
    );
    if (old) Object.assign(old, p, { d: topic.d });
    else {
      s.groups.push({ ...p, id, d: topic.d });
      s.disabled.push(id);
    }
    s.audit.push({ op, id, role, at: Date.now(), actor: u.actor });
    return s;
  }
  if (["apply", "center", "pledge", "ticket"].includes(op)) {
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
        ["ish", "panel"].includes(role),
    );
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
  const result = change(s, { op, id, p, role });
  result.audit.at(-1).actor = u.actor;
  return result;
}
