"use client";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { PlacePick } from "./Map";
import { topics } from "../lib/topics.mjs";
import { regions, days, today } from "../lib/engine.mjs";
export function CatalogEditor({ run, busy, groups, start, close, preset = "" }) {
  const id = start,
    g = groups.find((x) => x.id === id) || {
      photo: preset,
      name: topics.find((t) => t.slug === preset)?.name,
    };
  const [photo, choose] = useState(""),
    [error, fail] = useState(""),
    [r, region] = useState(g.r ?? ""),
    [town, setTown] = useState(g.town || "");
  const field = ([k, l, type = "text", min = 0, max, value = "", hint]) => (
    <label key={k}>
      {l}
      <input
        name={k}
        type={type}
        required={!["equipment", "price", "discount", "funded"].includes(k)}
        min={type === "number" ? min : undefined}
        max={max}
        maxLength={150}
        placeholder={hint}
        defaultValue={g[k] ?? value}
        onBlur={k === "town" ? (e) => setTown(e.target.value) : undefined}
      />
    </label>
  );
  return (
    <div className="adm-panel editor">
      <button type="button" className="text" onClick={close}>
        <ChevronLeft size={18} /> To‘garaklarga qaytish
      </button>
      <h3>{id ? "To‘garakni tahrirlash" : "Yangi to‘garak"}</h3>
      <p>
        To‘ldirib, «Saqlash va saytda ochish» ni bosing. To‘garak darhol
        ko‘rinadi, uning viloyati ham o‘zi ochiladi.
      </p>
      <form
        key={id}
        onSubmit={async (e) => {
          e.preventDefault();
          let form = e.currentTarget,
            f = new FormData(form),
            p = Object.fromEntries(f);
          p.days = f.getAll("days");
          p.open = e.nativeEvent.submitter?.value === "open";
          p.access = f.has("access");
          for (let k of [
            "min",
            "max",
            "r",
            "cap",
            "price",
            "discount",
            "funded",
          ])
            p[k] = Number(p[k]);
          for (const k of ["lat", "lng"]) p[k] = p[k] === "" ? null : Number(p[k]);
          // Morning until 12, afternoon until 17, then evening.
          const hour = +p.time.slice(0, 2);
          p.slot = hour < 12 ? 0 : hour < 17 ? 1 : 2;
          fail("");
          if (!p.days.length) return fail("Kamida bitta dars kunini belgilang");
          if (p.min > p.max) return fail("Eng kichik yosh eng kattasidan oshmasin");
          if (p.funded > p.cap) return fail("Moliyalashtirilgan o‘rinlar sig‘imdan oshmasin");
          if (p.discount > p.price) return fail("Chegirma narxdan oshmasin");
          if (await run("saveGroup", id || "g-" + crypto.randomUUID(), p)) {
            form.reset();
            close();
          }
        }}
      >
        <label>
          Mashg‘ulot mavzusi
          <select
            name="photo"
            required
            defaultValue={g.photo || ""}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Tanlang</option>
            {topics.map((t) => (
              <option value={t.slug} key={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        {(photo || g.photo) && (
          <img
            className="sample"
            src={"/topics/" + (photo || g.photo) + ".jpg"}
            alt="Tanlangan rasm"
          />
        )}
        <label>
          Viloyat
          <select name="r" required value={r} onChange={(e) => region(e.target.value)}>
            <option value="">Tanlang</option>
            {regions.map((r, i) => (
              <option key={r} value={i}>
                {r}
              </option>
            ))}
          </select>
        </label>
        {[
          ["name", "To‘garak nomi"],
          ["center", "Markaz", "text", 0, undefined, "", "Masalan, 12-maktab"],
          ["teacher", "Murabbiy"],
          ["town", "Tuman / shahar"],
          ["street", "Mahalla"],
          ["address", "Ko‘cha, uy"],
          ["min", "Eng kichik yosh", "number", 5, 18, 7],
          ["max", "Eng katta yosh", "number", 5, 18, 18],
          ["cap", "Nechta bola sig‘adi", "number", 1, 10000, 15],
          ["start", "Boshlanish sanasi", "date", 0, undefined, today()],
          ["time", "Dars vaqti", "time", 0, undefined, "15:00"],
        ].map(field)}
        <PlacePick g={g} r={r} town={town} />
        <fieldset className="day-pick">
          <legend>Dars kunlari</legend>
          {days.map((d) => (
            <label key={d}>
              <input type="checkbox" name="days" value={d} defaultChecked={g.days?.includes(d)} />
              <span>{d}</span>
            </label>
          ))}
        </fieldset>
        <details className="editor-more">
          <summary>Qo‘shimcha: narx, homiy o‘rinlari, jihozlar</summary>
          <div>
            {[
              ["price", "Oylik narx (so‘m)", "number", 0, undefined, 0],
              ["discount", "Chegirma (so‘m)", "number", 0, undefined, 0],
              ["funded", "Moliyalashtirilgan o‘rinlar", "number", 0, undefined, 0],
              ["equipment", "Jihozlar"],
            ].map(field)}
            <label>
              <input name="access" type="checkbox" defaultChecked={g.access} /> Pandus mavjud
            </label>
          </div>
        </details>
        {error && <p className="iq-warn" role="alert">{error}</p>}
        <div className="row">
          <button disabled={busy} className="blue" value="open">Saqlash va saytda ochish</button>
          <button disabled={busy} className="soft" value="save">Faqat saqlash</button>
        </div>
      </form>
    </div>
  );
}
