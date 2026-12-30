"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, MapPin, RefreshCw } from "lucide-react";
import { enabled } from "../lib/engine.mjs";
import { answers, fields, outcome, questions } from "../lib/career.mjs";
import { topics } from "../lib/topics.mjs";
export function CareerTest({ s, given, keep, go, wish, wished, done }) {
  const [list, set] = useState(given || []),
    [started, begin] = useState(false);
  const step = list.length;
  if (step === questions.length)
    return <Outcome {...{ s, go, wish, wished }} result={outcome(list)} again={() => { set([]); keep(null); begin(true); }} />;
  if (!started && !step)
    return (
      <section className="career intro">
        <div>
          <h2>Qaysi kasb senga yaqin?</h2>
          <p>{questions.length} ta oson savol, taxminan 2 daqiqa. Oxirida yo‘nalishing, unga mos kasblar va to‘garaklar chiqadi.</p>
          <button type="button" className="blue" onClick={() => begin(true)}>Testni boshlash <ArrowRight /></button>
          <small>To‘g‘ri yoki noto‘g‘ri javob yo‘q. Kichik bolalar ota-onasi bilan birga ishlasin. Test bilimni baholamaydi, faqat qiziqishga qarab yo‘l ko‘rsatadi.</small>
        </div>
        <div className="career-pics" aria-hidden="true">
          {["robotics", "painting", "soccer", "sewing"].map((x) => <img key={x} src={"/topics/" + x + ".jpg"} alt="" />)}
        </div>
      </section>
    );
  const [, photo, text] = questions[step];
  const answer = (v) => {
    const next = [...list, v];
    set(next);
    if (next.length === questions.length) {
      keep(next);
      done?.(outcome(next));
      window.scrollTo(0, 0);
    }
  };
  return (
    <section className="career ask">
      <div className="career-bar">
        <button type="button" className="text" disabled={!step} onClick={() => set(list.slice(0, -1))}><ArrowLeft size={18} /> Oldingi</button>
        <progress max={questions.length} value={step} aria-label="Test jarayoni" />
        <b translate="no">{step + 1} / {questions.length}</b>
      </div>
      <img key={photo} src={"/topics/" + photo + ".jpg"} alt="" />
      <h2 aria-live="polite">{text}</h2>
      <div className="career-answers">
        {answers.map(([label, v]) => (
          <button type="button" key={v} className={"a" + v} onClick={() => answer(v)}>{label}</button>
        ))}
      </div>
    </section>
  );
}
function Outcome({ s, result, go, wish, wished, again }) {
  const { clear, top, strengths } = result;
  return (
    <section className="career result">
      <div className="career-head">
        <div>
          <p>{clear ? "Senga yaqin yo‘nalish" : "Javoblaring bir xil chiqdi"}</p>
          <h2>{clear ? fields[top[0]][0] : "Hammasini sinab ko‘r"}</h2>
          {clear ? (
            top.map((k, i) => (
              <div className="career-jobs" key={k}>
                <b>{i ? fields[k][0] : "Mos kasblar"}</b>
                <ul>{fields[k][1].map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))
          ) : (
            <span>Har yo‘nalishdan bittadan to‘garak tanladik. Birinchi darsga borib, qaysi biri yoqishini bil.</span>
          )}
        </div>
        <dl>
          {strengths.map((x) => (
            <div key={x.key}>
              <dt>{fields[x.key][0]}</dt>
              <dd><i style={{ width: Math.max(4, x.value * 100) + "%" }} /></dd>
            </div>
          ))}
        </dl>
      </div>
      <h3>Senga mos to‘garaklar</h3>
      <div className="career-clubs">
        {result.topics.map((slug) => {
          const t = topics.find((x) => x.slug === slug);
          const n = s.groups.filter((g) => enabled(s, g) && g.photo === slug).length;
          return (
            <article key={slug}>
              <img src={"/topics/" + slug + ".jpg"} alt="" />
              <h4>{t.name}</h4>
              <small>{n ? n + " ta ochiq guruh" : "Guruh hali ochilmagan"}</small>
              <div>
                {wish && (
                  <button type="button" className={wished.includes(slug) ? "soft" : "blue"} onClick={() => wish(slug)}>
                    {wished.includes(slug) ? "Tanlandi ✓" : "Tanlash"}
                  </button>
                )}
                <button type="button" className="soft" onClick={() => go("mavzu/" + slug)}>Ko‘rish</button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="row">
        <button type="button" className="blue" onClick={() => go("xarita")}><MapPin size={19} /> Xaritada ko‘rish</button>
        <button type="button" className="soft" onClick={again}><RefreshCw size={18} /> Qayta topshirish</button>
      </div>
      <p className="career-note">Bu qiziqish testi. U qobiliyatni baholamaydi va kasbni hal qilmaydi, faqat qayerdan boshlashni ko‘rsatadi.</p>
    </section>
  );
}
