const letters = Object.fromEntries(
  [..."abvgdezijklmnoprstufxqhy"].map((x, i) => [
    x,
    [..."абвгдезижклмнопрстуфхқҳй"][i],
  ]),
);
Object.assign(letters, {
  "o‘": "ў",
  "g‘": "ғ",
  sh: "ш",
  ch: "ч",
  yo: "ё",
  ya: "я",
  yu: "ю",
  ye: "е",
  ng: "нг",
  "’": "ъ",
  c: "с",
  w: "в",
});
export function cyr(t) {
  return t.replace(/o‘|g‘|sh|ch|yo(?!‘)|ya|yu|ye|ng|[a-z’]/gi, (x, i) => {
    const k = x.toLowerCase();
    let y =
      k === "e" && (!i || /[^a-z‘]/i.test(t[i - 1])) ? "э" : letters[k] || x;
    return k === x ? y : y.toUpperCase();
  });
}
export function translate(on) {
  document.documentElement.lang = on ? "uz-Cyrl" : "uz-Latn";
  const walk = (n) => {
    if (n.nodeType === 3) {
      if (n.parentElement?.closest("[translate=no],script,style")) return;
      if (n.nodeValue !== n.result) n.original = n.nodeValue;
      n.result = on ? cyr(n.original) : n.original;
      if (n.nodeValue !== n.result) n.nodeValue = n.result;
    } else for (const c of n.childNodes) walk(c);
  };
  walk(document.body);
  const ob = new MutationObserver((rs) => rs.forEach((r) => walk(r.target)));
  ob.observe(document.body, {
    subtree: true,
    characterData: true,
    childList: true,
  });
  return () => ob.disconnect();
}
