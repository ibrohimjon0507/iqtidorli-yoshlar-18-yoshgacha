"use client";
import { hints } from "./Guide";
// One frame for every panel: grouped menu on the left, one task on the right.
export function Shell({ label, menu, tab, Tab, waiting = {}, notes = {}, children }) {
  const all = menu.flatMap(([, x]) => x);
  const now = all.find(([k]) => k === tab) ? tab : all[0][0];
  const go = (k) => {
    Tab(k);
    document.querySelector(".adm")?.scrollIntoView({ block: "start" });
  };
  const note = notes[now] ?? hints[now];
  return (
    <div className="adm">
      <nav aria-label={label}>
        {menu.map(([title, items], i) => (
          <div key={i}>
            {title && <p>{title}</p>}
            {items.map(([k, name, Icon]) => (
              <button key={k} aria-current={now === k ? "page" : undefined} onClick={() => go(k)}>
                <Icon size={20} />
                <span>{name}</span>
                {waiting[k] > 0 && <b>{waiting[k]}</b>}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <section key={now}>
        {now !== "umumiy" && (
          <header>
            <h3>{all.find(([k]) => k === now)[1]}</h3>
            {note && <p>{note}</p>}
          </header>
        )}
        {children(now, go)}
      </section>
    </div>
  );
}
