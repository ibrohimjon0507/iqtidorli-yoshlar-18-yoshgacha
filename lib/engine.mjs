export const regions = [
  "Toshkent viloyati",
  "Toshkent shahri",
  "Andijon",
  "Buxoro",
  "Farg‘ona",
  "Jizzax",
  "Namangan",
  "Navoiy",
  "Qashqadaryo",
  "Qoraqalpog‘iston",
  "Samarqand",
  "Sirdaryo",
  "Surxondaryo",
  "Xorazm",
];
export const towns = [
  "Qibray",
  "Yunusobod",
  "Asaka",
  "G‘ijduvon",
  "Quva",
  "Zomin",
  "Chust",
  "Karmana",
  "Kitob",
  "Nukus",
  "Urgut",
  "Guliston",
  "Denov",
  "Xiva",
];
export const dirs = ["Kasb-hunar", "Fan va texnologiyalar", "Sport"];
export const days = ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"];
export const slots = ["Ertalab", "Tushdan keyin", "Kechqurun"];
export const roles = {
  oila: "Oila",
  bola: "Iqtidorli yosh",
  ish: "Koordinator",
  markaz: "Markaz rahbari",
  ustoz: "Murabbiy",
  hudud: "Hududiy mas’ul",
  homiy: "Homiy",
  moliya: "Moliya mas’uli",
  panel: "Respublika ofisi",
  sayt: "Sayt admini",
  admin: "Super admin",
};
export const minPass = (role) =>
  ["oila", "bola", "ustoz", "homiy"].includes(role) ? 8 : 14;
export const today = () =>
  new Date(Date.now() + 18000000).toISOString().slice(0, 10);
// A coach may correct a saved mark for a week.
export const fixable = (date) =>
  date >= new Date(Date.parse(today()) - 7 * 86400000).toISOString().slice(0, 10);
export const age = (date, now = today()) =>
  Number(now.slice(0, 4)) -
  Number(date.slice(0, 4)) -
  (now.slice(5) < date.slice(5) ? 1 : 0);
export const code = () => crypto.randomUUID().toUpperCase();
export const money = (n) =>
  n.toLocaleString("ru-RU").replaceAll(" ", " ") + " so‘m";
export const initial = () => ({
  apps: [],
  pledges: [],
  tickets: [],
  centers: [],
  audit: [],
  hours: 48,
  remind: 7,
  disabled: [],
  payments: [],
  active: [],
  groups: [],
});
export const wait = "Joy kutilmoqda",
  offer = "Joy taklif qilindi",
  accepted = "Yo‘llanma berildi",
  attend = "Qatnashmoqda",
  closed = "Qaytarildi";
export const active = (a) =>
  [accepted, attend, "Ko‘chirish so‘raldi", "Yakunlash so‘raldi"].includes(
    a.status,
  );
// Attendance up to this date is already covered by an invoice.
export const shut = (a) =>
  a.invoice ? (a.invoice.through ?? a.roll?.at(-1)?.date ?? "") : "";
export const settled = (b) => !b || (!b.dispute && b.paid === b.total);
// Earliest month with attendance that has not been invoiced yet.
export const billable = (a) => {
  const last = a.invoice ? (a.invoice.month ?? shut(a).slice(0, 7)) : "";
  return a.roll
    .filter((x) => x.mark !== "Bekor qilindi" && x.date.slice(0, 7) > last)
    .map((x) => x.date.slice(0, 7))
    .sort()[0];
};
export const fee = (g) => Math.max(0, g.price - g.discount);
export const funding = (s, g) =>
  s.pledges
    .filter((p) => p.group === g.id && p.contract)
    .reduce((v, p) => v + p.amount, 0);
export const need = (s, g) =>
  g.needed ?? Math.max(0, (g.cap - g.funded) * fee(g) - funding(s, g));
export const free = (s, g) =>
  g.remaining ??
  Math.max(
    0,
    Math.min(
      g.cap,
      fee(g) ? g.funded + Math.floor(funding(s, g) / fee(g)) : g.cap,
    ) -
      s.apps.filter(
        (a) =>
          a.group === g.id &&
          (active(a) || (a.status === offer && a.until > Date.now())),
      ).length,
  );

export const enabled = (s, g) =>
  g && s.active.includes(g.r) && !s.disabled.includes(g.id);
export const check = (ok, msg) => {
  if (!ok) throw Error(msg);
};
function log(a, status) {
  a.status = status;
  a.history.push([Date.now(), status]);
}
export function expire(s) {
  for (const a of s.apps)
    if (a.status === offer && a.until <= Date.now()) log(a, wait);
  return s;
}
export function change(prev, { role, op, id, p = {} }) {
  const s = expire(structuredClone(prev)),
    get = (id) => s.groups.find((g) => g.id === id),
    a = s.apps.find((x) => x.id === id),
    g = get(p.group || a?.group),
    q = s.pledges.find((x) => x.id === id);
  const can = (...r) => check(r.includes(role), "Ruxsat yo‘q");
  const valid = (v) => check(v, "Ma’lumotlarni tekshiring");
  const unique = (x) =>
    !s.apps.some((b) => b !== x && b.child === x.child && active(b));
  switch (op) {
    case "apply": {
      can("oila", "ish");
      if (a) return s;
      const n = age(p.birth);
      valid(
        id &&
          p.first?.trim() &&
          p.last?.trim() &&
          p.consent &&
          n >= 5 &&
          n <= 18 &&
          p.days.length &&
          p.slots.length &&
          p.club?.trim() &&
          p.street &&
          regions[p.r] &&
          dirs[p.d] &&
          /^\+998\d{9}$/.test(p.phone),
      );
      valid(p.who === "O‘zim" ? n === 18 : p.guardian?.trim());
      if (role === "ish") valid(p.paper && p.paperDate && p.storage);
      if (p.group)
        valid(
          enabled(s, g) &&
            g.r === p.r &&
            g.town === p.town &&
            g.d === p.d &&
            n >= g.min &&
            n <= g.max,
        );
      const x = {
        ...p,
        id,
        child: [p.first, p.last, p.birth, p.phone].join("|").toLowerCase(),
        history: [],
        roll: [],
        consentAt: Date.now(),
        version: "2.0",
        source: role,
      };
      log(
        x,
        !s.active.includes(p.r)
          ? "Hudud kutilmoqda"
          : g && free(s, g)
            ? "Yuborildi"
            : wait,
      );
      s.apps.push(x);
      break;
    }
    case "offer":
      can("ish", "admin");
      valid(
        a &&
          [wait, "Yuborildi", "Hudud kutilmoqda"].includes(a.status) &&
          a.r === g?.r &&
          (role === "admin" || a.town === g.town) &&
          a.d === g.d &&
          enabled(s, g) &&
          age(a.birth) >= g.min &&
          age(a.birth) <= g.max &&
          (role === "admin" ||
            (g.days.some((day) => a.days.includes(day)) &&
              a.slots.includes(slots[g.slot]))),
      );
      check(
        free(s, g) && unique(a),
        "Bo‘sh joy yo‘q yoki amaldagi yo‘llanma bor",
      );
      a.group = g.id;
      a.club = g.name;
      a.until = Date.now() + s.hours * 3600000;
      log(a, offer);
      break;
    case "reject":
      can("admin");
      valid(!active(a) && a.status !== closed && p.reason?.trim());
      a.reason = p.reason.trim();
      log(a, closed);
      break;
    case "accept":
      can("oila");
      check(
        a.status === offer &&
          a.until > Date.now() &&
          enabled(s, get(a.group)) &&
          unique(a),
        "Taklif muddati tugagan yoki faol yo‘llanma mavjud",
      );
      a.ref = "Y-" + code();
      a.start = today();
      log(a, accepted);
      break;
    case "other":
      can("oila");
      valid(a.status === offer);
      a.group = "";
      log(a, wait);
      break;
    case "cancel":
      can("oila");
      valid(a.status !== closed);
      log(a, active(a) ? "Yakunlash so‘raldi" : closed);
      break;
    case "finish":
      can("ish", "admin");
      valid(
        ["Yakunlash so‘raldi", "Ko‘chirish so‘raldi"].includes(a.status) &&
          !a.invoice?.dispute &&
          (!a.invoice || a.invoice.paid === a.invoice.total),
      );
      if (a.status === "Ko‘chirish so‘raldi") {
        a.previous = [
          ...(a.previous || []),
          {
            ref: a.ref,
            group: a.group,
            roll: a.roll,
            invoice: a.invoice,
            invoices: a.invoices || [],
            progress: a.progress || [],
          },
        ];
        a.roll = [];
        a.progress = [];
        a.invoice = null;
        a.invoices = [];
        a.group = "";
        a.ref = "";
        log(a, wait);
      } else log(a, closed);
      break;
    case "move":
      can("oila");
      valid(active(a));
      log(a, "Ko‘chirish so‘raldi");
      break;
    case "roll":
      can("ustoz");
      valid(
        active(a) &&
          p.date >= a.start &&
          p.date <= today() &&
          p.date > shut(a) &&
          ["Qatnashdi", "Kelmadi", "Sababli kelmadi", "Bekor qilindi"].includes(
            p.mark,
          ),
      );
      check(
        !a.roll.some((x) => x.date === p.date),
        "Sana allaqachon qayd etilgan",
      );
      a.roll.push({ date: p.date, mark: p.mark });
      a.roll.sort((x, y) => x.date.localeCompare(y.date));
      if (p.mark === "Qatnashdi" && a.status !== attend) log(a, attend);
      break;
    case "bill": {
      can("markaz");
      const month = billable(a);
      valid(month && p.number);
      check(settled(a.invoice), "Oldingi hisob hali yopilmagan");
      if (a.invoice) (a.invoices ??= []).push(a.invoice);
      a.invoice = {
        number: p.number,
        month,
        through: a.roll.filter((x) => x.date.startsWith(month)).at(-1).date,
        total: fee(get(a.group)),
        paid: 0,
      };
      break;
    }
    case "dispute":
      can("oila");
      valid(
        a.invoice &&
          !a.invoice.ok &&
          p.date <= shut(a) &&
          (!a.invoice.month || p.date.startsWith(a.invoice.month)) &&
          a.roll.some((x) => x.date === p.date),
      );
      a.invoice.dispute = p.date;
      break;
    case "resolve":
      can("ish");
      valid(
        a.invoice?.dispute &&
          Number.isInteger(p.total) &&
          p.total >= 0 &&
          p.total <= a.invoice.total &&
          p.reason,
      );
      Object.assign(a.invoice, {
        dispute: null,
        total: p.total,
        reason: p.reason,
        ok: false,
      });
      break;
    case "confirm":
      can("oila");
      valid(a.invoice && !a.invoice.dispute);
      a.invoice.ok = true;
      break;
    case "pay":
      can("moliya");
      valid(
        a.invoice?.ok &&
          !a.invoice.dispute &&
          p.bank?.trim() &&
          p.payer?.trim() &&
          Number.isInteger(p.amount) &&
          p.amount > 0 &&
          p.amount <= a.invoice.total - a.invoice.paid,
      );
      check(
        !s.payments.some(
          (x) => x.bank === p.bank.trim() && x.payer === p.payer.trim(),
        ),
        "Bank hujjati avval kiritilgan",
      );
      if (p.pledge) {
        const pledge = s.pledges.find(
          (x) => x.id === p.pledge && x.group === a.group && x.contract,
        );
        valid(
          pledge &&
            p.amount +
              s.payments
                .filter((x) => x.pledge === p.pledge)
                .reduce((v, x) => v + x.amount, 0) <=
              pledge.amount * pledge.months,
        );
      }
      s.payments.push({
        pledge: p.pledge || "",
        id,
        bank: p.bank.trim(),
        payer: p.payer.trim(),
        amount: p.amount,
        date: today(),
        group: a.group,
      });
      a.invoice.paid += p.amount;
      break;
    case "pledge":
      can("homiy", "oila");
      valid(
        enabled(s, g) &&
          p.name &&
          p.phone &&
          Number.isInteger(p.amount) &&
          p.amount > 0 &&
          p.amount <= need(s, g) &&
          p.months >= 1 &&
          p.months <= 12 &&
          p.seats > 0 &&
          p.seats <= Math.ceil(need(s, g) / fee(g)),
      );
      if (!q) s.pledges.push({ ...p, id });
      break;
    case "contract":
      can("moliya");
      valid(
        q &&
          !q.contract &&
          p.number &&
          q.amount <= need(s, get(q.group)) &&
          !s.pledges.some((x) => x.contract === p.number),
      );
      q.contract = p.number;
      q.since = today();
      break;
    case "revoke":
      can("homiy", "oila");
      valid(q && !q.contract);
      s.pledges = s.pledges.filter((x) => x !== q);
      break;
    case "center":
      can("oila", "markaz");
      valid(p.name && p.phone && p.address && p.tax);
      s.centers.push({ ...p, id });
      break;
    case "approve":
      can("hudud");
      valid(p.checked);
      s.centers.find((x) => x.id === id).checked = true;
      break;
    case "ticket":
      can("oila");
      valid(p.body?.trim());
      s.tickets.push({ id, owner: p.owner, body: p.body, kind: p.kind });
      break;
    case "reply":
      can("ish", "panel", "admin");
      valid(p.reply?.trim());
      s.tickets.find((x) => x.id === id).reply = p.reply;
      break;
    case "settings":
      can("admin");
      valid(p.hours > 0 && p.hours <= 168 && p.remind > 0 && p.remind <= 30);
      s.hours = p.hours;
      s.remind = p.remind;
      break;
    case "area":
      can("admin", "sayt");
      valid(regions[p.r]);
      s.active = s.active.includes(p.r)
        ? s.active.filter((i) => i !== p.r)
        : [...s.active, p.r];
      break;
    case "group":
      can("admin", "sayt");
      valid(get(id));
      s.disabled = s.disabled.includes(id)
        ? s.disabled.filter((x) => x !== id)
        : [...s.disabled, id];
      break;
    default:
      throw Error("Noma’lum amal");
  }
  s.audit.push({ id, role, op, at: Date.now() });
  return s;
}
