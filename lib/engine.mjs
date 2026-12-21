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
  ish: "Koordinator",
  markaz: "Markaz rahbari",
  ustoz: "Murabbiy",
  hudud: "Hududiy mas’ul",
  homiy: "Homiy",
  moliya: "Moliya mas’uli",
  panel: "Respublika ofisi",
  admin: "Administrator",
};
export const today = () =>
  new Date(Date.now() + 18000000).toISOString().slice(0, 10);
export const age = (date, now = today()) =>
  Number(now.slice(0, 4)) -
  Number(date.slice(0, 4)) -
  (now.slice(5) < date.slice(5) ? 1 : 0);
export const code = () => crypto.randomUUID().slice(0, 8).toUpperCase();
export const money = (n) =>
  n.toLocaleString("ru-RU").replaceAll(" ", " ") + " so‘m";
export const groups = [
  "Robototexnika",
  "Kulolchilik",
  "Basketbol",
  "Dasturlash",
  "Rangtasvir",
  "Futbol",
  "Elektronika",
  "Tikuvchilik",
  "Voleybol",
  "3D modellashtirish",
  "Dizayn",
  "Gimnastika",
  "Shaxmat",
  "Yog‘och o‘ymakorligi",
  "Mini futbol",
  "Veb dizayn",
  "Naqqoshlik",
  "Yengil atletika",
].map((name, i) => ({
  name,
  id: "g" + (i * 137 + 8291),
  r: Math.max(0, i - 4),
  d: [1, 0, 2][i % 3],
  center: ["Ziyo texnoparki", "Usta maktabi", "Olimp sport markazi"][i % 3],
  teacher: ["Aziz Karimov", "Dilnoza Akramova", "Ali Olimov"][i % 3],
  min: [8, 5, 7, 12, 6][i % 5],
  max: [16, 18, 15, 18][i % 4],
  days: i % 2 ? ["Se", "Pa", "Sha"] : ["Du", "Cho", "Ju"],
  slot: i % 3,
  time: ["10:00", "15:00", "18:00"][i % 3],
  street: ["Bog‘bon", "Navro‘z", "Istiqlol"][i % 3],
  access: i % 3 !== 2,
  price: 280000,
  discount: 56000,
  cap: 10,
  funded: [4, 2, 0, 3, 1][i % 5],
}));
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
  active: regions.map((_, i) => i),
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
export const fee = (g) => Math.max(0, g.price - g.discount);
export const funding = (s, g) =>
  s.pledges
    .filter((p) => p.group === g.id && p.contract)
    .reduce((v, p) => v + p.amount, 0);
export const need = (s, g) =>
  Math.max(0, (g.cap - g.funded) * fee(g) - funding(s, g));
export const free = (s, g) =>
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
export const get = (id) => groups.find((g) => g.id === id);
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
      can("ish");
      valid(
        a &&
          [wait, "Yuborildi", "Hudud kutilmoqda"].includes(a.status) &&
          a.r === g?.r &&
          a.d === g.d &&
          enabled(s, g) &&
          age(a.birth) >= g.min &&
          age(a.birth) <= g.max &&
          g.days.some((day) => a.days.includes(day)) &&
          a.slots.includes(slots[g.slot]),
      );
      check(
        free(s, g) && unique(a),
        "Bo‘sh joy yo‘q yoki amaldagi yo‘llanma bor",
      );
      a.group = g.id;
      a.until = Date.now() + s.hours * 3600000;
      log(a, offer);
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
      can("ish");
      valid(
        ["Yakunlash so‘raldi", "Ko‘chirish so‘raldi"].includes(a.status) &&
          !a.invoice?.dispute &&
          (!a.invoice || a.invoice.paid === a.invoice.total),
      );
      if (a.status === "Ko‘chirish so‘raldi") {
        a.previous = [
          ...(a.previous || []),
          { ref: a.ref, group: a.group, roll: a.roll, invoice: a.invoice },
        ];
        a.roll = [];
        a.invoice = null;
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
      can("ustoz", "markaz");
      valid(
        active(a) &&
          p.date >= a.start &&
          p.date <= today() &&
          !a.invoice &&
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
    case "bill":
      can("markaz");
      valid(
        a.roll.some((x) => x.mark !== "Bekor qilindi") &&
          !a.invoice &&
          p.number,
      );
      a.invoice = { number: p.number, total: fee(get(a.group)), paid: 0 };
      break;
    case "dispute":
      can("oila");
      valid(
        a.invoice && !a.invoice.ok && a.roll.some((x) => x.date === p.date),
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
      s.payments.push({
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
      s.tickets.push({ id, body: p.body, kind: p.kind });
      break;
    case "reply":
      can("ish");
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
      can("admin");
      valid(regions[p.r]);
      s.active = s.active.includes(p.r)
        ? s.active.filter((i) => i !== p.r)
        : [...s.active, p.r];
      break;
    case "group":
      can("admin");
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
