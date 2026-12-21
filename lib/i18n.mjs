import { cyr, lat } from "./script.mjs";
import dict from "./dict.mjs";

export const langs = [
  { id: "uz", short: "UZ", label: "Özbekça", html: "uz-Latn" },
  { id: "cyrl", short: "ЎЗ", label: "Ўзбекча", html: "uz-Cyrl" },
  { id: "ru", short: "RU", label: "Русский", html: "ru" },
  { id: "en", short: "EN", label: "English", html: "en" },
];

const col = { ru: 0, en: 1 };
const units = {
  ru: { oy: "мес.", yosh: "лет", soat: "ч", kun: "дн.", "ta bo‘sh o‘rin": "своб. мест", "so‘m": "сум" },
  en: { oy: "mo.", yosh: "years", soat: "h", kun: "days", "ta bo‘sh o‘rin": "free seats", "so‘m": "UZS" },
};

// Translate one piece of Uzbek (Latin) text into the chosen language.
export function tr(text, lang) {
  if (!text) return text;
  if(text==="Bizning kashfiyotlarimiz")return ({ru:"Наши открытия",en:"Our discoveries",cyrl:"Бизнинг кашфиётларимиз"})[lang]||text;
  if (lang === "uz") return lat(text);
  if (lang === "cyrl") return cyr(text);
  const lead = text.match(/^\s*/)[0],
    trail = text.match(/\s*$/)[0],
    core = text.trim();
  if (!core) return text;
  return lead + phrase(core, lang) + trail;
}
function phrase(core, lang) {
  const hit = dict[core];
  if (hit) return hit[col[lang]];
  if (core.startsWith("· ")) return "· " + phrase(core.slice(2), lang);
  // Day lists such as "Du / Cho / Ju"
  if (core.includes(" / ") && core.split(" / ").every((x) => dict[x]))
    return core
      .split(" / ")
      .map((x) => dict[x][col[lang]])
      .join(" / ");
  // "A · B · C" is translated part by part
  if (core.includes(" · "))
    return core
      .split(" · ")
      .map((x) => phrase(x.trim(), lang))
      .join(" · ");
  // A trailing colon, question mark or arrow keeps its sign
  const m = core.match(/^(.*?)(\s*[:?!↗→]+)$/);
  if (m && dict[m[1].trim()]) return dict[m[1].trim()][col[lang]] + m[2];
  // Numbers with a unit: "3 oy", "10 ta bo‘sh o‘rin", "280 000 so‘m"
  const u = core.match(/^([\d\s ,.–-]+)\s(.+)$/);
  if (u && units[lang][u[2]]) return u[1] + " " + units[lang][u[2]];
  return core;
}

const attrs = ["placeholder", "aria-label", "title"];
export function translate(lang) {
  const info = langs.find((x) => x.id === lang) || langs[0];
  document.documentElement.lang = info.html;
  const skip = (el) => el?.closest("[translate=no],script,style");
  const walk = (n) => {
    if (n.nodeType === 3) {
      if (skip(n.parentElement)) return;
      if (n.nodeValue !== n.result) n.original = n.nodeValue;
      n.result = tr(n.original, lang);
      if (n.nodeValue !== n.result) n.nodeValue = n.result;
    } else if (n.nodeType === 1) {
      if (n.matches("script,style")) return;
      if (!skip(n)) {
        n.orig ??= {};
        n.done ??= {};
        for (const a of attrs) {
          const v = n.getAttribute(a);
          if (v == null) continue;
          if (v !== n.done[a]) n.orig[a] = v;
          n.done[a] = tr(n.orig[a], lang);
          if (v !== n.done[a]) n.setAttribute(a, n.done[a]);
        }
      }
      for (const c of n.childNodes) walk(c);
    }
  };
  walk(document.body);
  const ob = new MutationObserver((rs) =>
    rs.forEach((r) => walk(r.type === "attributes" ? r.target : r.target)),
  );
  ob.observe(document.body, {
    subtree: true,
    characterData: true,
    childList: true,
    attributes: true,
    attributeFilter: attrs,
  });
  return () => ob.disconnect();
}

