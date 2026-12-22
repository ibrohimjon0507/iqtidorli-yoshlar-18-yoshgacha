// Sample cabinets for presentations. Everything here is invented and lives in
// its own table (iq_demo), so real records are never read or changed.
import { initial, today } from "./engine.mjs";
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
const child = ([first, last, birth], i) =>
  [first, last, birth, phone(i)].join("|").toLowerCase();
const hashes = {
  "azizbek-demo": "f7078d391c408500818f78cfe261625f:310ff69eaf86089b3fbef6cd982474d414b173bb893f806371cc5056501870cffd36cd00e1d55a8bb36f8f20c610247330766605dc97ac4d6536f7d941471b22",
  "madina-demo": "c404497c90b19364ce81a746ebc29582:dec1c5c7a89659634604385673f579c53a7146ef8f9f406dd6373c71653a4bba8d21d74e0175f6efcb40c67db1049bec6174482ca63ec85bdc41db66d73d0ddd",
  "jasur-demo": "ef9b17595deaa2c9fc5ddaeab632e832:93e2d2a13a446bc54adb8a00273f96084ef29c11d07efc9b4f68839d0aaed5ef17c27d9f8976fa57d8e187b35be9875e83ccf2664d0c420964ed57c4c4b9af30",
  "sevinch-demo": "18194254fa2239477fa8b379360646c1:0c5ab9a6421bd4d00000feb593ac3a3034da7b3206ab93594e5597584edea544adf4ee1543ac1eecbd4e3c195d3cbb9d93b4174404cff8ba3e824e72ce5e05df",
  "diyor-demo": "31a52dcc19b6a757b7e1b8131ea91c92:937c1275a238041645ff5c79f9353118732b37c33e3389b1fa088bce892dd4c41bb1a4de80dc121fec8fe75ceea85ffafbdc61444711cd101c9de2d7b61509cd",
  "otaona-demo": "8f70a9446c24ddef7f91947a2c5d19cc:d579a5811990cb425e0200a7997dc3a00905041d7af4629ad84885d404aa3705850b85f41a6c0cb7df290fc59c1e41977249fa2a0dadf5655b94d7569df68691",
  "trener-demo": "e4ca67d1f4e6916f2246c1981debb9a6:f9d3e4439c9de4186a9f2348937b1554ed81be87f5794de34ed7e6496ee2a81a41692826f49583d7d65e7aa49a05a44f23094a49c61a49413bf3c7b36300f28f",
  "homiy-demo": "6e3f1bfb5e70ae7e69397710b4352c0e:8a7567be5d447f7d0e5ffe418aedd0f3ae3c43846bbec20798cb715fe8a731c7d4f310a45e67e81af56b24019d74032a9b5afc53e188b581a84df44f991c44c9",
  "superadmin-demo": "1728f2909470e11f65dfba2538208241:1b4d3bf7b0643887a6421945d81c1124c41bb49bae6d87b2222dd5c37ba8a04e4b8801a89562c7b8d0159b3a046012cb44dc31cf1fd00a74ef5e7e6c9c78f32f"
};
export const accounts = [
  ...kids.map((k, i) => [
    k[0].toLowerCase() + "-demo",
    { role: "bola", name: k[0] + " " + k[1], child: child(k, i) },
  ]),
  ["otaona-demo", { role: "oila", name: "Karimova Nilufar", phone: phone(0) }],
  ["trener-demo", { role: "ustoz", name: TEACHER, groups: [GROUP] }],
  ["homiy-demo", { role: "homiy", name: TEACHER, phone: SPONSOR }],
  ["superadmin-demo", { role: "admin", name: TEACHER }],
].map(([login, profile]) => ({
  login,
  hash: hashes[login],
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
      who: "Ona", guardian: "Namuna vakil", street: "Namuna mahallasi", town: "Yunusobod",
      r: 1, d: 1, days: ["Du", "Cho", "Ju"], slots: ["Tushdan keyin"],
      club: "Kiberxavfsizlik asoslari", support: "Boshlash", note: "", group: GROUP,
      consent: true, source: "oila", version: "demo", consentAt: at(shift(start, -7)),
      status: "Qatnashmoqda", ref: "Y-NAMUNA-" + (i + 1), start, roll,
      history: [
        [at(shift(start, -7)), "Yuborildi"],
        [at(shift(start, -5)), "Joy taklif qilindi"],
        [at(shift(start, -4)), "Yo‘llanma berildi"],
        [at(lessons[0]), "Qatnashmoqda"],
      ],
      invoices: [bills[0]], invoice: bills[1],
      progress: [
        {
          date: lessons.at(-1), skill, goal, result: "Amaliy topshiriq bajarildi",
          ...(i < 2 ? { place: i + 1, contest: "Yosh kiberhimoyachi (namuna)" } : {}),
        },
      ],
    };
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
export async function load(tx) {
  await tx`insert into iq_demo(id,day,data) values(1,'',${tx.json({})}) on conflict do nothing`;
  const [row] = await tx`select day,data from iq_demo where id=1 for update`;
  // A new day starts from fresh samples, so earlier demo edits disappear.
  if (row.day === today()) return row.data;
  const data = build();
  await save(tx, data);
  return data;
}
export const save = (tx, data) =>
  tx`update iq_demo set day=${today()},data=${tx.json(data)} where id=1`;
