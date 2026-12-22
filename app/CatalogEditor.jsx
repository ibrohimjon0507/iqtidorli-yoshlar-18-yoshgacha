"use client";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { topics } from "../lib/topics.mjs";
import { regions, days, slots } from "../lib/engine.mjs";
export function CatalogEditor({ run, busy, groups, start, close, preset = "" }) {
  const id = start,
    g = groups.find((x) => x.id === id) || {
      photo: preset,
      name: topics.find((t) => t.slug === preset)?.name,
    };
  const [photo, choose] = useState("");
  return (
    <div className="adm-panel editor">
      <button type="button" className="text" onClick={close}>
        <ChevronLeft size={18} /> To‘garaklarga qaytish
      </button>
      <h3>{id ? "To‘garakni tahrirlash" : "Yangi to‘garak"}</h3>
      <p>
        Yangi to‘garak yopiq saqlanadi. Tayyor bo‘lgach, ro‘yxatda yoqasiz.
      </p>
      <form
        key={id}
        onSubmit={async (e) => {
          e.preventDefault();
          let form = e.currentTarget,
            f = new FormData(form),
            p = Object.fromEntries(f);
          p.days = f.getAll("days");
          p.access = f.has("access");
          for (let k of [
            "min",
            "max",
            "r",
            "slot",
            "cap",
            "price",
            "discount",
            "funded",
          ])
            p[k] = Number(p[k]);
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
          <select name="r" required defaultValue={g.r ?? ""}>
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
          ["center", "Markaz"],
          ["teacher", "Murabbiy"],
          ["town", "Tuman / shahar"],
          ["street", "Mahalla"],
          ["address", "Ko‘cha, uy"],
          ["equipment", "Jihozlar"],
          ["start", "Boshlanish sanasi", "date"],
          ["time", "Dars vaqti", "time"],
          ["min", "Eng kichik yosh", "number", 5, 18],
          ["max", "Eng katta yosh", "number", 5, 18],
          ["cap", "Sig‘im", "number", 1, 10000],
          ["funded", "Moliyalashtirilgan o‘rinlar", "number"],
          ["price", "Oylik narx (so‘m)", "number"],
          ["discount", "Chegirma (so‘m)", "number"],
        ].map(([k, l, type = "text", min = 0, max]) => (
          <label key={k}>
            {l}
            <input
              name={k}
              type={type}
              required
              min={type === "number" ? min : undefined}
              max={max}
              maxLength={150}
              defaultValue={g[k] ?? ""}
            />
          </label>
        ))}
        <label>
          Vaqt oralig‘i
          <select name="slot" defaultValue={g.slot}>
            {slots.map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <div className="row adm-days">
          {days.map((d) => (
            <label key={d}>
              <input
                type="checkbox"
                name="days"
                value={d}
                defaultChecked={g.days?.includes(d)}
              />
              {d}
            </label>
          ))}
        </div>
        <label>
          <input name="access" type="checkbox" defaultChecked={g.access} />{" "}
          Pandus mavjud
        </label>
        <button disabled={busy} className="blue">
          Saqlash
        </button>
      </form>
    </div>
  );
}
