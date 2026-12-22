// Invented groups for the other eighteen courses: one coach and five pupils each.
import { topics } from "./topics.mjs";
import { towns } from "./engine.mjs";
const boys = ["Sardor", "Bekzod", "Otabek", "Shohruh", "Islom", "Doston", "Kamron", "Behruz", "Asadbek", "Ulug‘bek", "Farrux", "Temur", "Sanjar", "Nodir", "Javohir", "Abror", "Murod", "Eldor", "Husan", "Rustam", "Akmal", "Ravshan", "Zafar"];
const girls = ["Malika", "Shahnoza", "Dilnoza", "Gulsanam", "Nigora", "Zarina", "Kamila", "Robiya", "Mohira", "Feruza", "Sabina", "Umida", "Laylo", "Nozima", "Aziza", "Barno", "Iroda", "Munisa", "Oydin"];
const families = ["Rahimov", "Saidov", "Qodirov", "Ergashev", "Yo‘ldoshev", "Ismoilov", "Abdullayev", "Mirzayev", "Tursunov", "Haydarov", "Sobirov", "Normatov", "Usmonov", "Valiyev", "Xolmatov", "Jo‘rayev", "Boymurodov", "Hamidov", "Eshonqulov"];
const mothers = ["Nargiza", "Saodat", "Lola", "Hulkar", "Zulfiya", "Mavluda", "Ra’no"];
const fathers = ["Anvar", "Botir", "Davron", "G‘ayrat", "Hamid", "Jamshid", "Komil"];
// slug: [coach, what is learned, next goal, finished work, contest]
const facts = {
  robotics: ["Shavkat Nurmatov", "Sensorli robotni yig‘adi", "Labirintdan chiqadigan robot", "Chiziq bo‘ylab yuradigan robot yasadi", "Robo-poyga"],
  pottery: ["Muhayyo Safarova", "Charxda idish shakllantiradi", "Sirlash texnikasi", "Naqshli piyola yasadi", "Yosh kulollar ko‘rigi"],
  basketball: ["Oleg Kim", "To‘pni ikki qo‘lda olib yuradi", "Uch ochkolik zarba", "O‘yinda 12 ochko to‘pladi", "Maktablar kubogi"],
  programming: ["Dilshod Azimov", "Python’da funksiya yozadi", "Kichik o‘yin dasturlash", "Kalkulyator dasturini yozdi", "Kod marafoni"],
  painting: ["Gulchehra Karimova", "Soya va yorug‘likni beradi", "Manzara chizish", "Natyurmort chizdi", "Bahor ranglari tanlovi"],
  soccer: ["Bahodir Tojiyev", "Aniq pas beradi", "Zonali himoya", "Jamoa safida asosiy o‘yinchi bo‘ldi", "Mahalla ligasi"],
  electronics: ["Farhod Sattorov", "Oddiy zanjir yig‘adi", "Arduino bilan ishlash", "Harorat o‘lchagich yig‘di", "Yosh muhandis"],
  sewing: ["Zebo Mahmudova", "To‘g‘ri chok tikadi", "Ko‘ylak andazasi", "Fartuk tikdi", "Mohir qo‘llar"],
  volleyball: ["Sevara Olimova", "Pastdan qabul qiladi", "Kuchli uzatish", "Beshta to‘pni ketma-ket uzatdi", "Qizlar kubogi"],
  "3d-printing": ["Jahongir Umarov", "Oddiy model chizadi", "Harakatli model", "Kalit uchun ushlagich chop etdi", "3D g‘oyalar"],
  "graphic-design": ["Kamola Yusupova", "Rang uyg‘unligini tanlaydi", "Logotip yaratish", "Tadbir afishasini tayyorladi", "Afisha tanlovi"],
  gymnastics: ["Larisa Pak", "Muvozanatni saqlaydi", "Oldinga umbaloq", "Yakka mashqni bajardi", "Kichik yulduzlar"],
  chess: ["Rustam Qosimov", "Debyut tamoyillarini biladi", "Ikki yurishda mot", "Turnirda 4 o‘yin yutdi", "Oq shoh turniri"],
  "wood-carving": ["Usta Ne’mat Halimov", "Oddiy naqsh o‘yadi", "Islimiy naqsh", "Quticha bezadi", "Yosh ustalar"],
  futsal: ["Aziz Mansurov", "Tor joyda to‘p olib yuradi", "Tezkor hujum", "O‘yinda ikki gol urdi", "Zal kubogi"],
  "web-design": ["Nodira Hakimova", "Sahifa maketini chizadi", "Telefonga moslash", "Maktab sahifasi maketini qildi", "Veb g‘oya"],
  mosaic: ["Shahlo Ganiyeva", "Geometrik naqsh tuzadi", "Rangli kompozitsiya", "Girih naqshini yig‘di", "Naqsh bayrami"],
  running: ["Ulug‘bek Soliyev", "To‘g‘ri nafas oladi", "1000 metrga yugurish", "100 metrni 14 soniyada yugurdi", "Bahorgi kross"],
};
const plans = [["Du", "Cho", "Ju"], ["Se", "Pa", "Sha"], ["Du", "Pa"], ["Se", "Ju"], ["Cho", "Sha"], ["Sha", "Ya"]];
const times = ["09:00", "10:30", "14:00", "15:30", "16:30", "17:30"];
const places = [1, 1, 0, 10, 2, 1, 6, 3, 4, 1, 13, 7];
export const courses = topics
  .filter((t) => facts[t.slug])
  .map((t, n) => {
    const [coach, skill, goal, done, contest] = facts[t.slug];
    const key = t.slug.replace("3d-", "model-");
    const time = times[(n + 2 * Math.floor(n / 6)) % times.length];
    const min = [7, 9, 10, 8][n % 4];
    const r = places[n % places.length];
    const id = "g-00000000-0000-4000-8000-0000000001" + String(n).padStart(2, "0");
    return {
      ...t, n, id, key, coach, skill, goal, done, contest, r, min, max: min + 7,
      town: towns[r], time, slot: time < "12" ? 0 : time < "17" ? 1 : 2, plan: plans[n % plans.length],
      kids: [0, 1, 2, 3, 4].map((i) => {
        const k = n * 5 + i;
        const girl = ["sewing", "volleyball", "gymnastics"].includes(t.slug) || (k * 7) % 5 < 2;
        const first = girl ? girls[(k * 3 + n) % girls.length] : boys[(k * 5 + n) % boys.length];
        const family = families[(k * 4 + n * 3 + i) % families.length];
        const last = family + (girl ? "a" : "");
        const mother = k % 2 === 0;
        const birth = 2026 - min - 2 - (i % 4) + "-" + String(1 + ((k * 5) % 12)).padStart(2, "0") + "-" + String(1 + ((k * 7) % 27)).padStart(2, "0");
        const phone = "+9980001" + String(n).padStart(2, "0") + i + "00";
        return {
          app: "IQ-NAMUNA-" + key.toUpperCase() + "-" + (i + 1),
          first, last, birth, phone,
          child: [first, last, birth, phone].join("|").toLowerCase(),
          who: mother ? "Ona" : "Ota",
          guardian: (mother ? mothers : fathers)[k % 7] + " " + family + (mother ? "a" : ""),
          skips: [23, 11, 9, 7, 5][(i + n) % 5],
          growth: [[4, 5], [3, 4], [3, 3], [2, 3], [2, 2]][(i + n) % 5],
          place: ((i + n) % 5) + 1,
        };
      }),
    };
  });
