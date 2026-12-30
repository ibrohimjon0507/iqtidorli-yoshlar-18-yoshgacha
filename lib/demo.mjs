// Sample cabinets for presentations. Everything here is invented and lives in
// its own table (iq_demo), so real records are never read or changed.
import { courses } from "./demo-courses.mjs";
import { center } from "./places.mjs";
import { days, initial, today } from "./engine.mjs";
const GROUP = "g-00000000-0000-4000-8000-000000000001";
const CENTER = "Raqamli avlod markazi (namuna)";
const TEACHER = "Ibrohimjon Rafiqov";
const SPONSOR = "+998000000010";
const phone = (i) => "+99800000000" + (i + 1);
const kids = [
  ["Azizbek", "Karimov", "2011-03-14", 24],
  ["Madina", "Yusupova", "2010-08-02", 11],
  ["Jasur", "Toshmatov", "2012-01-25", 8],
  ["Sevinch", "Aliyeva", "2011-11-09", 7],
  ["Diyor", "Nazarov", "2010-05-30", 5],
];
const parents = [
  ["Nilufar Karimova", "Ona"],
  ["Sherzod Yusupov", "Ota"],
  ["Gulnora Toshmatova", "Ona"],
  ["Bahrom Aliyev", "Ota"],
  ["Dilfuza Nazarova", "Ona"],
];
const child = ([first, last, birth], i) =>
  [first, last, birth, phone(i)].join("|").toLowerCase();
const hashes = {
  "sayt-demo": "7c491f8f339be440e38cf7eca5c071dd:eb88158f38608cae1f24a61549ed2d71ee6d1dd46027886016441795719f709f78f413a00e4a10d3b967f2b867a0f8f9f565b643c8501af3841e402527f8148b",
  "sardor-demo": "f77724dd65e2b30c828ef7efe4506f8a:d203d988848e66b5ad38fd91b9111010ad6138ac17f87dc0f993ccd7c93cbe01183ee2c1d6706e147d55a240427e788b60ac45d9cf74351c14d38121de522880",
  "azizbek-oila": "120ac89ec4b06fadbb8e646215296e13:8c7bddd960a461767488287cee01f75e63749e7adfd96d804ea3c44396ee29555e37ab1144bc0d2a6efb351b70b0b52462a312128df551b6dfd1df739bfbef78",
  "madina-oila": "e13818129166a1f6e6f5092aa9efc909:083107d48fd8ea8029364055edcc03e8e97c1abfa9a16cc82232056dd37bafb40b08975ba07292d49f33fa735d932b7d7388a4cd8766c87004aa67e8a649e388",
  "jasur-oila": "de454a2fb387a4a81e85836b8a0d3c87:2c662acfdb47f1e2d90b905c1fe751ae5626db3d5a34b81ac46947790c080a0ff761a7d0620f1ad851c02ea097070c406a591bdf15231f6f60e801d9136a85df",
  "sevinch-oila": "a2e4cd7612517e4cd3d3e9aca41d3e67:b96a1f910ab2f20eddefb1aeae1a36952138c3b64ee8f7772a2782d095103c9d05f41dbf5f23eb6ba99a172133c0624584d247d6cf81a2308e025356dd26d1e2",
  "diyor-oila": "b122f34e4a6299045e48f30bc061dabf:6e0026f6e73a7ede2665040ad9b5a2ac4dbc828d4d6661e6462c656dce28dbd180734f74ac5312cc278a6516bab7aa9df3ca35ee76e039b7d61d3675d2f406e7",
  "azizbek-demo": "c1f5d32f409f732edc6a7116e7208220:896eab71cff59bfaa400167d9c95599e136b9b7612fb9cbd95365c0bf130cf495d5fcc8d94681bbad3647b51d9a293023555240392ec33be5d58c33083803f84",
  "madina-demo": "4cc0dad737f61109edd08389084c91fa:a44ccffbeb03f0843f975c9f56cdf01e4a452f082926adf3b713a48831a8c4e8e2275d622bb7d7ac2b5c14e4651488cf9c9654b89a56f9abc4b2593a109cc62c",
  "jasur-demo": "93e4b036e301a2370f3784dfbaec83f8:ef9b365c774e67cc10d4146531cb4236e8e74604d0b2b9d83466be55c8e969a7bd12234176d4d98a02c2e1a9dfd291d7369f67d3d830be97c7d64abd8de63d22",
  "sevinch-demo": "aca371ecf8ed8146ffe7fe76470e220f:90a4f128cd5a734b7eb10991dca3e5b7a1919f86ef4f38898042b983f2f657c06c8d03d8269740b8dc30d4c1dd2a21be3ae1cb4e27546a6946380655ba53de48",
  "diyor-demo": "5179af81098a48bc2c4d81ecfb085487:8335431f94006dad7653c7560acb4633ebd22e4695d00b79b35799389e3f178db291c3a06567f6be9ee572ea734f06a115fec412a3d59d3c72299791e9ca6ecb",
  "trener-demo": "63b05107e001792c473562638ac24953:500932b379c57595cc8ea23565ef43cd84e9f84953264159556e2a1f219f219907b5c6f20b55aeeb9fe893eedb823aedfb1450b60aa15d5c85dcaf72699a95b6",
  "homiy-demo": "0c053b9fab88eac4b33cbc86cbf72579:eebe75b93b5dbe88809516cadbe1ab22fff4ef972c4a9aeec6ab3e083b47224c9273f6f86b080512bbb9c273ea0306035648ea3a855d6092b0e4dceb56339269",
  "superadmin-demo": "ed406b41b879ba113f45aa145ca8c0c0:d5537cdf15999f6d1d19cfde02401f32eca3b0c6a803a31e3290722383c7fde1a261d3c79923e982131436cf03ea21826a61e5bf3436a3cf10230d803478eaab"
};
const MAIN = { topic: "cybersecurity", club: "Kiberxavfsizlik asoslari" };
// No password can match this value: these panels are opened from /riz.
const closedHash = "0".repeat(32) + ":" + "0".repeat(128);
export const KEEP = "superadmin-demo";
export const accounts = [
  ...kids.map((k, i) => [
    k[0].toLowerCase() + "-demo",
    { role: "bola", name: k[0] + " " + k[1], child: child(k, i), ...MAIN },
  ]),
  ...kids.map((k, i) => [
    k[0].toLowerCase() + "-oila",
    { role: "oila", name: parents[i][0], phone: phone(i), ...MAIN },
  ]),
  ["yosh-demo", { role: "bola", name: "Asilbek Karimov", self: true }],
  ["sardor-demo", { role: "ustoz", name: "Sardor Olimov", pending: true, self: true, about: "Robototexnika, 4 yil tajriba", groups: [] }],
  ["trener-demo", { role: "ustoz", name: TEACHER, groups: [GROUP], ...MAIN }],
  ["homiy-demo", { role: "homiy", name: TEACHER, phone: SPONSOR }],
  ["sayt-demo", { role: "sayt", name: "Kamola Rustamova" }],
  [KEEP, { role: "admin", name: TEACHER }],
  ...courses.flatMap((c) => {
    const more = { auto: true, topic: c.slug, club: c.name };
    return [
      [c.key + "-trener", { role: "ustoz", name: c.coach, groups: [c.id], ...more }],
      ...c.kids.flatMap((k, i) => [
        [c.key + "-" + (i + 1), { role: "bola", name: k.first + " " + k.last, child: k.child, ...more }],
        [c.key + "-oila-" + (i + 1), { role: "oila", name: k.guardian, phone: k.phone, ...more }],
      ]),
    ];
  }),
].map(([login, profile]) => ({
  login,
  hash: hashes[login] || closedHash,
  profile: { ...profile, demo: true },
}));
export const flags = {
  demo: true,
  ready: true,
  open: true,
  notice: "Namuna rejimi. Haqiqiy shaxsiy ma’lumot kiritmang.",
  version: "demo",
};
const at = (date, hour = 10) => Date.parse(date + "T00:00:00+05:00") + hour * 3600000;
const shift = (date, n) =>
  new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
export function build(day = today()) {
  const s = initial();
  const [y, m] = day.split("-").map(Number);
  const month = (back) => new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 7);
  const start = month(2) + "-01";
  const lessons = [];
  // Monday, Wednesday, Friday, up to yesterday: today is left for the live demo.
  for (let d = start; d < day; d = shift(d, 1))
    if ([1, 3, 5].includes(new Date(d).getUTCDay())) lessons.push(d);
  s.active = [1];
  s.groups = [
    {
      id: GROUP, name: "Kiberxavfsizlik asoslari", photo: "cybersecurity", d: 1,
      center: CENTER, teacher: TEACHER, town: "Yunusobod", street: "Namuna mahallasi",
      address: "Namuna ko‘chasi, 1", equipment: "Kompyuter markazda beriladi", r: 1,
      min: 12, max: 18, slot: 1, days: ["Du", "Cho", "Ju"], time: "15:00", access: true,
      cap: 12, price: 400000, discount: 0, funded: 0, start,
    },
  ];
  const pledge = "IQ-NAMUNA-HOMIY";
  s.pledges = [
    { id: pledge, owner: SPONSOR, name: TEACHER, phone: SPONSOR, group: GROUP, amount: 3200000, seats: 8, months: 6, contract: "NAMUNA-01", since: start },
  ];
  const skills = [
    ["Kuchli parol va ikki bosqichli himoyani tushuntira oladi", "Veb-ilova zaifliklarini topishni o‘rganish"],
    ["Fishing xatlarini aniq ajratadi", "Tarmoq trafigini tahlil qilish"],
    ["Linux buyruqlari bilan mustaqil ishlaydi", "Shifrlash asoslarini mustahkamlash"],
    ["Shaxsiy ma’lumotni himoyalash qoidalarini biladi", "Xavfsiz kod yozishni boshlash"],
    ["Tarmoq asoslarini o‘zlashtirdi", "Darslarni qoldirmasdan qatnashish"],
  ];
  const growth = [[3, 4, 5], [3, 4, 4], [2, 3, 4], [2, 3, 3], [2, 2, 3]];
  const done = ["Himoyalangan sayt loyihasini topshirdi", "Fishing bo‘yicha taqdimot qildi", "Linux serverni mustaqil sozladi", "Parol siyosati loyihasini tuzdi", "Tarmoq sxemasini chizdi"];
  s.contests = [
    ["Yosh kiberhimoyachi (namuna)", lessons.at(-1), [1, 2, 4, 3, 5]],
    ["CTF bellashuvi (namuna)", month(1) + "-20", [2, 1, 3, 5, 4]],
  ].map(([name, date, places], n) => ({
    id: "c-00000000-0000-4000-8000-00000000000" + n, group: GROUP, name, date,
    places: places.map((place, i) => ({ id: "IQ-NAMUNA-" + (i + 1), place })).sort((a, b) => a.place - b.place),
  }));
  s.apps = kids.map((k, i) => {
    const id = "IQ-NAMUNA-" + (i + 1);
    const roll = lessons.map((date, n) => ({
      date,
      mark: (n + 3) % k[3] ? "Qatnashdi" : n % 2 ? "Kelmadi" : "Sababli kelmadi",
    }));
    const bills = [2, 1].map((back) => {
      const mon = month(back);
      const open = back === 1 && i === 0;
      if (!open)
        s.payments.push({ pledge, id, bank: "NAMUNA-" + mon + "-" + (i + 1), payer: TEACHER, amount: 400000, date: month(back - 1) + "-01", group: GROUP });
      return {
        number: "N-" + mon.replace("-", "") + "-" + (i + 1), month: mon,
        through: roll.filter((x) => x.date.startsWith(mon)).at(-1).date,
        total: 400000, paid: open ? 0 : 400000, ok: !open,
      };
    });
    const [skill, goal] = skills[i];
    return {
      id, first: k[0], last: k[1], birth: k[2], child: child(k, i), phone: phone(i),
      who: parents[i][1], guardian: parents[i][0], street: "Namuna mahallasi", town: "Yunusobod",
      r: 1, d: 1, days: ["Du", "Cho", "Ju"], slots: ["Tushdan keyin"],
      club: "Kiberxavfsizlik asoslari", support: "Boshlash", note: "", group: GROUP,
      consent: true, share: true, photoOk: true, source: "oila", version: "demo", consentAt: at(shift(start, -7)),
      status: "Qatnashmoqda", ref: "Y-NAMUNA-" + (i + 1), start, roll,
      history: [
        [at(shift(start, -7)), "Yuborildi"],
        [at(shift(start, -5)), "Joy taklif qilindi"],
        [at(shift(start, -4)), "Yo‘llanma berildi"],
        [at(lessons[0]), "Qatnashmoqda"],
      ],
      // The last child's latest mark is disputed, to show how checks work.
      checks: roll
        .filter((x, n) => x.mark === "Qatnashdi" && (n + i) % 9)
        .map((x) => ({ date: x.date, by: "bola", came: true, at: at(x.date, 15) }))
        .filter((x) => i < 4 || x.date !== roll.findLast((y) => y.mark === "Qatnashdi").date)
        .concat(
          i === 4
            ? [{ date: roll.findLast((y) => y.mark === "Qatnashdi").date, by: "oila", came: false, at: at(lessons.at(-1), 19) }]
            : [],
        ),
      invoices: [bills[0]], invoice: bills[1],
      progress: [2, 1, 0].map((back, n) => ({
        date: back ? month(back) + "-25" : lessons.at(-1),
        skill, goal, level: growth[i][n],
        result: ["Kirish topshirig‘ini bajardi", "Amaliy mashqni mustaqil bajardi", done[i]][n],
      })),
    };
  });
  // The other courses: this month and the previous one.
  const from = month(1) + "-01";
  for (const c of courses) {
    s.groups.push({
      id: c.id, name: c.name, photo: c.slug, d: c.d, center: c.name + " markazi (namuna)", teacher: c.coach,
      town: c.town, street: "Namuna mahallasi", address: "Namuna ko‘chasi, " + (c.n + 2), equipment: "Markazda beriladi",
      r: c.r, min: c.min, max: c.max, slot: c.slot, days: c.plan, time: c.time, access: c.n % 2 === 0,
      cap: 12, price: 300000, discount: 0, funded: 8, start: from,
    });
    if (!s.active.includes(c.r)) s.active.push(c.r);
    const held = [];
    for (let d = from; d < day; d = shift(d, 1))
      if (c.plan.includes(days[(new Date(d).getUTCDay() + 6) % 7])) held.push(d);
    s.contests.push({
      id: "c-00000000-0000-4000-8000-0000000001" + String(c.n).padStart(2, "0"), group: c.id,
      name: c.contest + " (namuna)", date: held[Math.floor(held.length / 2)],
      places: c.kids.map((k) => ({ id: k.app, place: k.place })).sort((a, b) => a.place - b.place),
    });
    for (const k of c.kids) {
      const roll = held.map((date, n) => ({
        date, mark: (n + 2) % k.skips ? "Qatnashdi" : n % 2 ? "Kelmadi" : "Sababli kelmadi",
      }));
      s.apps.push({
        id: k.app, first: k.first, last: k.last, birth: k.birth, child: k.child, phone: k.phone,
        who: k.who, guardian: k.guardian, street: "Namuna mahallasi", town: c.town, r: c.r, d: c.d,
        days: c.plan, slots: [], club: c.name, support: "Boshlash", note: "", group: c.id, consent: true, share: true, photoOk: true,
        source: "oila", version: "demo", consentAt: at(shift(from, -5)), status: "Qatnashmoqda", ref: "Y-" + k.app, start: from, roll,
        history: [[at(shift(from, -5)), "Yuborildi"], [at(shift(from, -3)), "Yo‘llanma berildi"], [at(held[0]), "Qatnashmoqda"]],
        checks: roll.slice(-6).filter((x) => x.mark === "Qatnashdi").map((x) => ({ date: x.date, by: "bola", came: true, at: at(x.date, 15) })),
        progress: k.growth.map((level, n) => ({
          date: n ? held.at(-1) : held[Math.floor(held.length / 2)], skill: c.skill, goal: c.goal, level,
          result: n ? c.done : "Birinchi topshiriqni bajardi",
        })),
      });
    }
  }
  for (const [slug, seats] of [["robotics", 5], ["chess", 3]]) {
    const c = courses.find((x) => x.slug === slug);
    s.pledges.push({ id: "IQ-NAMUNA-" + slug.toUpperCase(), owner: SPONSOR, name: TEACHER, phone: SPONSOR, group: c.id, amount: seats * 300000, seats, months: 3, contract: "NAMUNA-" + slug, since: from });
  }
  // Last lesson of every group: the picture is there, some parents have answered.
  s.photos = s.groups.map((g, n) => {
    const date = s.apps.find((a) => a.group === g.id).roll.at(-1).date;
    return { id: "photo-" + n, group: g.id, date, at: at(date, 17), src: "/demo-group.jpg" };
  });
  for (const { group, date } of s.photos) {
    const came = s.apps.filter((a) => a.group === group && a.roll.at(-1).mark === "Qatnashdi");
    came.forEach((a, n) => {
      if (n > 2 && a.id !== "IQ-NAMUNA-5") a.checks = a.checks.filter((c) => c.date !== date);
    });
    const kid = came.find((a) => a.id === "IQ-NAMUNA-2");
    if (kid) kid.checks = kid.checks.filter((c) => c.date !== date);
  }
  // Applications at every stage, for the administrator's queue.
  const now = Date.now();
  const queue = [
    ["Shahzod", "Mamatov", "2013-06-11", "chess", "Yuborildi", 1],
    ["Mubina", "Sultonova", "2012-04-19", "painting", "Yuborildi", 1],
    ["Oybek", "Rasulov", "2014-02-08", "soccer", "Joy kutilmoqda", 4],
    ["Zilola", "Hamroyeva", "2013-11-23", "", "Joy kutilmoqda", 6],
    ["Samandar", "Olimjonov", "2013-07-30", "robotics", "Joy taklif qilindi", 3],
    ["Muslima", "Yusupova", "2014-09-15", "graphic-design", "Joy taklif qilindi", 2],
    ["Bobur", "Shodiyev", "2012-12-01", "", "Hudud kutilmoqda", 8],
    ["Gulnoza", "Akbarova", "2012-10-27", "sewing", "Qaytarildi", 20],
  ];
  queue.forEach(([first, last, birth, slug, status, ago], i) => {
    const c = courses.find((x) => x.slug === slug);
    const own = last === "Yusupova";
    const tel = own ? phone(1) : "+99800090000" + i;
    const sent = now - ago * 86400000;
    s.apps.push({
      id: "IQ-NAMUNA-ARIZA-" + (i + 1), first, last, birth, child: [first, last, birth, tel].join("|").toLowerCase(),
      phone: tel, who: i % 2 ? "Ona" : "Ota", guardian: own ? parents[1][0] : (i % 2 ? "Munira " : "Olim ") + last, street: "Namuna mahallasi",
      town: c?.town || (i === 6 ? "Zomin" : "Yunusobod"), r: c?.r ?? (i === 6 ? 5 : 1), d: c?.d ?? 1,
      days: c?.plan || ["Du", "Cho"], slots: ["Ertalab", "Tushdan keyin", "Kechqurun"], club: c?.name || "Dasturlash",
      support: "Boshlash", note: i === 3 ? "Uyga yaqin guruh kerak" : "", group: c && status !== "Joy kutilmoqda" ? c.id : "",
      consent: true, consentAt: sent, source: "oila", version: "demo", roll: [], status,
      ...(status === "Joy taklif qilindi" ? { until: now + 40 * 3600000 } : {}),
      ...(status === "Qaytarildi" ? { reason: "Oila boshqa to‘garak tanladi" } : {}),
      history: [[sent, "Yuborildi"], ...(status === "Yuborildi" ? [] : [[sent + 3600000, status]])],
    });
  });
  s.centers = [
    { id: "IQ-NAMUNA-MARKAZ-1", owner: "+998000900100", name: "Ziyo markazi (namuna)", address: "Namuna ko‘chasi, 40", tax: "000000000", phone: "+998000900100", r: 1, checked: true },
    { id: "IQ-NAMUNA-MARKAZ-2", owner: "+998000900101", name: "Yosh sportchi klubi (namuna)", address: "Namuna ko‘chasi, 52", tax: "000000001", phone: "+998000900101", r: 10 },
  ];
  // A teenager who registered alone and waits for the parent.
  s.youths = [{
    id: "yosh-demo", first: "Asilbek", last: "Karimov", birth: "2012-09-14", parent: phone(1), status: "wait", at: Date.now(),
    test: ["tech", "code"], wishes: [courses.find((c) => c.slug === "robotics").id, "cybersecurity"],
  }];
  // Invented spots around each district, so the map shows separate pins.
  s.groups.forEach((g, n) => {
    const at = center(g.r, g.town);
    g.lat = +(at[0] + Math.sin(n * 2.4) * 0.022).toFixed(5);
    g.lng = +(at[1] + Math.cos(n * 2.4) * 0.03).toFixed(5);
  });
  s.messages = [
    ["oila", "Assalomu alaykum, uyda qaysi mavzuni takrorlasak bo‘ladi?"],
    ["ustoz", "Vaalaykum assalom! Parol xavfsizligi mashqini takrorlasin, juda yaxshi ketyapti."],
  ].map(([role, body], i) => ({ id: "IQ-NAMUNA-1", group: GROUP, role, body, at: at(lessons.at(-1), 17 + i) }));
  s.discoveries = [
    { id: "00000000-0000-4000-8000-000000000002", published: true, topic: "cybersecurity", group: GROUP, date: lessons.at(-1), name: "Azizbek K. (namuna)", title: "Kiberhimoya musobaqasida 1-o‘rin", story: "Namuna yozuv: ishtirokchi jamoasi bilan himoyalangan sayt loyihasini taqdim etdi." },
  ];
  s.tickets = [
    { id: "IQ-NAMUNA-SAVOL", owner: phone(0), kind: "Savol", body: "Yangi oy jadvali o‘zgaradimi?" },
  ];
  s.audit = [
    ["admin", "saveGroup", shift(start, -10)], ["homiy", "pledge", shift(start, -9)],
    ["moliya", "contract", start], ["oila", "apply", shift(start, -7)],
    ["ish", "offer", shift(start, -5)], ["ustoz", "roll", lessons.at(-1)],
    ["ustoz", "progress", lessons.at(-1)],
  ].map(([role, op, date], i) => ({ id: "namuna-" + i, role, op, at: at(date), actor: "namuna" })).sort((a, b) => a.at - b.at);
  return s;
}
// Puts the prepared accounts back and removes people added during a demo.
export async function restore(tx, photos = false) {
  // Passwords issued from the vault stay until somebody presses "start over".
  if (photos)
    await tx`delete from iq_issued where login in (select phone from iq_staff where profile->'demo' is not null)`;
  if (photos) await tx`delete from iq_photos where demo`;
  if (photos)
    await tx`delete from iq_avatars where login in (select phone from iq_staff where profile->'demo' is not null)`;
  const [state] = await tx`select day from iq_demo where id=1`;
  const list = state?.day === "off" ? accounts.filter((a) => a.login === KEEP) : accounts;
  await tx`insert into iq_staff(phone,hash,profile)
    select login,hash,profile from jsonb_to_recordset(${tx.json(list)}) as x(login text,hash text,profile jsonb)
    on conflict(phone) do update set
      hash=case when exists(select 1 from iq_issued where login=iq_staff.phone) then iq_staff.hash else excluded.hash end,
      profile=excluded.profile,version=gen_random_uuid()
    where iq_staff.profile->'demo' is not null and (iq_staff.profile<>excluded.profile
      or (iq_staff.hash<>excluded.hash and not exists(select 1 from iq_issued where login=iq_staff.phone)))`;
  const gone = await tx`delete from iq_staff where profile->'demo' is not null and phone not in ${tx(list.map((a) => a.login))} returning phone`;
  if (gone.length) {
    await tx`delete from iq_avatars where login in ${tx(gone.map((x) => x.phone))}`;
    await tx`delete from iq_issued where login in ${tx(gone.map((x) => x.phone))}`;
  }
}
// Raise the number when the samples change, so a deploy replaces today’s copy.
const stamp = () => today() + "|4";
export async function load(tx) {
  await tx`insert into iq_demo(id,day,data) values(1,'',${tx.json({})}) on conflict do nothing`;
  const [row] = await tx`select day,data from iq_demo where id=1 for update`;
  // A new day starts from fresh samples, so earlier demo edits disappear.
  if (row.day === stamp() || row.day === "off") return row.data;
  await tx`delete from iq_photos where demo`;
  const data = build();
  await restore(tx);
  await save(tx, data);
  return data;
}
export const save = (tx, data) =>
  tx`update iq_demo set day=case when day='off' then 'off' else ${stamp()} end,data=${tx.json(data)} where id=1`;
export const isOff = async (tx) =>
  (await tx`select 1 from iq_demo where id=1 and day='off'`).length > 0;
// Removes every sample person, group and mark at once; only the demo super admin stays.
export async function clear(tx) {
  await load(tx);
  await tx`delete from iq_photos where demo`;
  await tx`update iq_demo set day='off',data=${tx.json(initial())} where id=1`;
  await restore(tx);
}
export async function fill(tx) {
  await tx`update iq_demo set day='' where id=1`;
  return load(tx);
}
