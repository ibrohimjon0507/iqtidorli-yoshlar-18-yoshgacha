import { useState } from "react";
import { roles, regions, minPass } from "../lib/engine.mjs";
export default function Staff({ s, run, busy }) {
  const [role, set] = useState("ish");
  return (
    <>
      {!s.demo && <form
        className="editor box signin"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            f = new FormData(form);
          const p = {
            phone: f.get("phone"),
            role,
            pass: f.get("pass"),
            r: Number(f.get("r")),
            town: f.get("town") || "",
            groups: f.getAll("groups"),
          };
          if (await run("invite", "staff", p)) {
            form.reset();
            set("ish");
          }
        }}
      >
        <h3>Kirish huquqi berish</h3>
        <label>
          Telefon
          <input
            name="phone"
            type="tel"
            placeholder="+998"
            pattern="[+]998[0-9]{9}"
            required
          />
        </label>
        <label>
          Vazifa
          <select value={role} onChange={(e) => set(e.target.value)}>
            {Object.entries(roles)
              .filter(([k]) => !["admin", "bola"].includes(k))
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
        </label>
        {["ish", "hudud"].includes(role) && (
          <label>
            Hudud
            <select name="r">
              {regions.map((r, i) => (
                <option value={i} key={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        )}
        {role === "ish" && (
          <label>
            Tuman / shahar
            <input name="town" required maxLength={100} />
          </label>
        )}
        {["ustoz", "markaz"].includes(role) && (
          <fieldset>
            <legend>Biriktirilgan guruhlar</legend>
            {!s.groups.length && "Avval guruh qo‘shing."}
            {s.groups.map((g) => (
              <label key={g.id}>
                <input type="checkbox" name="groups" value={g.id} />
                {g.center} · {g.name} · {g.time}
              </label>
            ))}
          </fieldset>
        )}
        <label>
          {"Parol · kamida " + minPass(role) + " belgi"}
          <input
            required
            type="password"
            minLength={minPass(role)}
            maxLength={200}
            name="pass"
            autoComplete="new-password"
          />
        </label>
        <button className="blue" disabled={busy}>
          Foydalanuvchi qo‘shish
        </button>
      </form>}
      {s.staff?.map((x) => (
        <div className="card" key={x.phone}>
          <b>
            {roles[x.profile.role]} · {x.phone}
          </b>
          <p>
            {x.profile.name || x.profile.child && x.profile.child.split("|").slice(0, 2).join(" ")}{" "}
            {regions[x.profile.r]} {x.profile.town}{" "}
            {x.profile.groups
              ?.map((id) => s.groups.find((g) => g.id === id)?.name)
              .join(", ")}
          </p>
          {x.profile.role !== "admin" && !s.demo && (
            <button
              className="soft"
              disabled={busy}
              onClick={() =>
                confirm("Xodim huquqi bekor qilinsinmi?") &&
                run("removeStaff", "staff", { phone: x.phone })
              }
            >
              Huquqni bekor qilish
            </button>
          )}
        </div>
      ))}
    </>
  );
}
