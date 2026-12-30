// A short interest test. It suggests clubs and professions to look at;
// it does not measure ability and gives no diagnosis.
export const answers = [["Ha, menga yoqadi", 2], ["Bilmayman", 1], ["Yo‘q", 0]];
export const questions = [
  ["tech", "electronics", "Narsalar ichida nima borligini bilish uchun ularni ochib ko‘rgim keladi."],
  ["art", "painting", "Rasm chizganda vaqt qanday o‘tganini sezmayman."],
  ["sport", "running", "Yugurish va harakatli o‘yinlar menga kuch beradi."],
  ["logic", "chess", "Boshqotirma va mantiqiy masalalarni yechish menga qiziq."],
  ["hands", "pottery", "Loy, mato yoki yog‘ochdan biror narsa yasagim keladi."],
  ["code", "programming", "O‘yin yoki ilova qanday yaratilishini bilgim keladi."],
  ["team", "volleyball", "Jamoa bilan birga g‘alaba qozonishni yaxshi ko‘raman."],
  ["tech", "robotics", "Konstruktor yoki qo‘lbola qurilma yig‘ish menga yoqadi."],
  ["art", "graphic-design", "Rang va shakllarni chiroyli joylashtirishni yaxshi ko‘raman."],
  ["sport", "gymnastics", "Har kuni mashq qilishga tayyorman."],
  ["logic", "futsal", "O‘yinda bir necha qadam oldinni o‘ylayman."],
  ["hands", "wood-carving", "Nozik ishni qo‘lda, sabr bilan oxiriga yetkazaman."],
  ["code", "cybersecurity", "Kompyuterda faqat o‘ynamay, o‘zim biror narsa yaratgim keladi."],
];
// Name, professions
export const fields = {
  tech: ["Muhandis va ixtirochi", ["Robot muhandisi", "Elektronika muhandisi", "Konstruktor"]],
  code: ["Raqamli mutaxassis", ["Dasturchi", "Kiberxavfsizlik mutaxassisi", "Veb dasturchi"]],
  art: ["Rassom va dizayner", ["Grafik dizayner", "Me’mor", "Rassom"]],
  hands: ["Qo‘li gul usta", ["Tikuvchi-modelyer", "Kulol", "Yog‘och ustasi"]],
  sport: ["Sportchi va murabbiy", ["Sport murabbiyi", "Professional sportchi", "Sport shifokori"]],
  logic: ["Tahlilchi va strateg", ["Tahlilchi", "Iqtisodchi", "Matematik"]],
};
const weights = {
  robotics: { tech: 3, code: 1, logic: 1 }, pottery: { hands: 3, art: 2 }, basketball: { sport: 3, team: 3 },
  programming: { code: 3, logic: 1 }, painting: { art: 1 }, soccer: { sport: 3, team: 2 },
  electronics: { tech: 3, hands: 1 }, sewing: { hands: 3, art: 1 }, volleyball: { sport: 2, team: 3 },
  "3d-printing": { tech: 2, art: 2 }, "graphic-design": { art: 3, code: 1 }, gymnastics: { sport: 3, art: 1 },
  chess: { logic: 1 }, "wood-carving": { hands: 1 }, futsal: { sport: 2, team: 2, logic: 1 },
  "web-design": { code: 2, art: 2 }, mosaic: { art: 2, hands: 2, logic: 1 }, running: { sport: 1 },
  cybersecurity: { code: 3, logic: 2 },
};
export function outcome(given) {
  const sum = {}, count = {};
  questions.forEach(([k], i) => {
    sum[k] = (sum[k] || 0) + (given[i] ?? 1);
    count[k] = (count[k] || 0) + 2;
  });
  const share = Object.fromEntries(Object.keys(sum).map((k) => [k, sum[k] / count[k]]));
  const strengths = Object.keys(fields)
    .map((k) => ({ key: k, value: share[k] }))
    .sort((a, b) => b.value - a.value);
  // The same answer everywhere says nothing about what the child prefers.
  const clear = strengths[0].value > 0 && strengths[0].value > strengths.at(-1).value;
  const top = clear ? strengths.filter((x, i) => i < 2 && x.value >= 0.5).map((x) => x.key) : [];
  if (clear && !top.length) top.push(strengths[0].key);
  const topics = clear
    ? Object.entries(weights)
        .map(([slug, w]) => {
          const all = Object.values(w).reduce((a, b) => a + b, 0);
          return [slug, Object.entries(w).reduce((v, [k, n]) => v + n * share[k], 0) / all];
        })
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([slug]) => slug)
    : ["robotics", "painting", "soccer", "chess"];
  return { clear, top, topics, strengths };
}
