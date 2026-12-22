"use client";
import { useEffect, useRef, useState } from "react";
import { Copy, Eye, EyeOff, Lock, LogIn, RefreshCw } from "lucide-react";
import { Password } from "./Access";
import { Avatar } from "./Avatar";
const groups = [
  ["admin", "Super admin"],
  ["sayt", "Sayt adminlari"],
  ["ustoz", "Trenerlar"],
  ["homiy", "Homiylar"],
  ["oila", "Ota-onalar"],
  ["bola", "Iqtidorli yoshlar"],
  ["jamoa", "Boshqa xodimlar"],
];
const place = (role) => (groups.some(([k]) => k === role) ? role : "jamoa");
const door = (x) =>
  x.demo ? "demo" : ["oila", "bola", "ustoz", "homiy"].includes(x.role) ? x.role : "jamoa";
const MINUTES = 5;
export function Vault({ s, request, link, run }) {
  const [list, set] = useState(null),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [all, showAll] = useState(false),
    [shown, show] = useState({}),
    [copied, mark] = useState(""),
    [q, find] = useState(""),
    [sample, pick] = useState(false);
  const demo = !!s.demo || sample;
  const secret = useRef("");
  // Locks itself, so an unattended screen does not stay open.
  useEffect(() => {
    if (!list) return;
    const t = setTimeout(() => {
      secret.current = "";
      set(null);
      show({});
      showAll(false);
    }, MINUTES * 60000);
    return () => clearTimeout(t);
  }, [!!list]);
  const call = async (cmd) => {
    wait(true);
    fail("");
    try {
      return await request({ id: "vault", rev: s.rev, ...cmd });
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  };
  if (s.user?.role !== "admin")
    return (
      <section className="box narrow signin iq-login">
        <span className="tag"><Lock size={18} /> Himoyalangan sahifa</span>
        <h2>Faqat super admin uchun</h2>
        <p>Avval super admin bo‘lib kiring, keyin shu sahifani qayta oching.</p>
        {link("admin", "Super admin bo‘lib kirish", "blue")}
      </section>
    );
  if (!list)
    return (
      <form
        className="box narrow signin iq-login"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          secret.current = new FormData(form).get("pass");
          const r = await call({ op: "vault", p: { pass: secret.current } });
          if (r) set(r.vault);
          else form.reset();
        }}
      >
        <span className="tag"><Lock size={18} /> Himoyalangan sahifa</span>
        <h2>Login va parollar</h2>
        <p>Davom etish uchun super admin parolingizni qayta yozing. Sahifa {MINUTES} daqiqadan keyin o‘zi yopiladi.</p>
        <Password label="Super admin paroli" />
        {error && <p className="iq-warn" role="alert">{error}</p>}
        <button className="blue" disabled={busy}>Ochish</button>
      </form>
    );
  const text = (x) =>
    `Iqtidorga imkoniyat\n${x.name || ""}\nSayt: ${location.origin}/kirish/${door(x)}\nLogin: ${x.login}\nParol: ${x.pass}`;
  const seen = list.filter(
    (x) => x.demo === demo && ((x.name || "") + " " + x.login + " " + (x.club || "")).toLowerCase().includes(q.toLowerCase()),
  );
  const unknown = list.some((x) => x.demo && !x.pass && !x.pending && !x.me && !x.auto);
  const refresh = async (x) => {
    if (!confirm("Yangi parol berilsinmi? Eskisi ishlamay qoladi.")) return;
    const r = await call({ op: "resetPass", p: { phone: x.login } });
    const made = r?.issued?.[0];
    if (made) {
      set((v) => v.map((y) => (y.login === x.login ? { ...y, pass: made.pass } : y)));
      show((v) => ({ ...v, [x.login]: true }));
    }
  };
  return (
    <section className="vault">
      <header>
        <div>
          <h2>Login va parollar</h2>
          <p>Bu yerda siz bergan parollar turadi. Odam parolini o‘zi almashtirsa, u ko‘rinmaydi, kerak bo‘lsa yangisini berasiz. «Kirish» tugmasi odamning panelini parolsiz ochadi.</p>
        </div>
        <button className="soft" onClick={() => { secret.current = ""; show({}); showAll(false); set(null); }}><Lock size={18} /> Yopish</button>
      </header>
      <div className="adm-tools">
        <input aria-label="Qidirish" placeholder="Ism, login yoki kurs" value={q} onChange={(e) => find(e.target.value)} />
        <button className="soft" onClick={() => showAll(!all)}>
          {all ? <EyeOff size={18} /> : <Eye size={18} />} {all ? "Hammasini yashirish" : "Hammasini ko‘rsatish"}
        </button>
      </div>
      {!s.demo && (
        <div className="adm-chips">
          <button aria-pressed={!demo} onClick={() => pick(false)}>Haqiqiy <b>{list.filter((x) => !x.demo).length}</b></button>
          <button aria-pressed={demo} onClick={() => pick(true)}>Namuna <b>{list.filter((x) => x.demo).length}</b></button>
        </div>
      )}
      {error && <p className="iq-note" role="alert">{error}</p>}
      {demo && unknown && (
        <div className="adm-panel adm-setting">
          <div>
            <h3>Namuna parollarini shu yerga chiqarish</h3>
            <p>Asosiy namuna kabinetlarga yangi parol yaratiladi. Oldin berilgan namuna parollari ishlamay qoladi.</p>
          </div>
          <button
            className="blue"
            disabled={busy}
            onClick={async () => {
              if (!confirm("Asosiy namuna kabinetlarga yangi parol yaratilsinmi?")) return;
              const r = await call({ op: "demoKeys", p: { pass: secret.current } });
              if (r) set(r.vault);
            }}
          >
            Yaratish
          </button>
        </div>
      )}
      {groups.map(([k, title]) => {
        const rows = seen.filter((x) => place(x.role) === k);
        if (!rows.length) return null;
        return (
          <details key={k + !!q} open={rows.length <= 8 || !!q}>
            <summary><h3>{title} <b>{rows.length}</b></h3></summary>
            {rows.map((x) => {
              const open = all || shown[x.login];
              return (
                <article key={x.login}>
                  <Avatar user={{ name: x.name }} size={42} />
                  <div>
                    {x.name && <b translate="no">{x.name}</b>}
                    <code translate="no">{x.login}</code>
                    {x.club && <small>{x.club}</small>}
                  </div>
                  <div translate={x.pass ? "no" : undefined}>
                    {x.pass ? (
                      <code className="secret">{open ? x.pass : "••••••••••"}</code>
                    ) : (
                      <small>
                        {x.pending
                          ? "Tasdiqlanishini kutmoqda"
                          : x.role === "admin" && !x.demo
                            ? "Vercel sozlamasida"
                            : x.auto
                              ? "«Kirish» bilan ochiladi"
                              : "Egasi o‘zi qo‘ygan yoki avval berilgan"}
                      </small>
                    )}
                  </div>
                  <span className="row">
                    {!x.me && !x.pending && (x.role !== "admin" || x.demo) && (
                      <button className="blue" disabled={busy} onClick={() => run("enterAs", "visit", { login: x.login, pass: secret.current })}>
                        <LogIn size={17} /> Kirish
                      </button>
                    )}
                    {x.pass && (
                      <>
                        <button className="soft" aria-label={open ? "Yashirish" : "Ko‘rsatish"} title={open ? "Yashirish" : "Ko‘rsatish"} onClick={() => show({ ...shown, [x.login]: !shown[x.login] })}>
                          {open ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                        <button
                          className="soft"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(text(x));
                              mark(x.login);
                            } catch {
                              prompt("Nusxalang", text(x));
                            }
                          }}
                        >
                          <Copy size={17} /> {copied === x.login ? "Nusxalandi" : "Nusxalash"}
                        </button>
                      </>
                    )}
                    {!x.me && !x.pending && x.role !== "admin" && x.demo === !!s.demo && (
                      <button className="soft" disabled={busy} onClick={() => refresh(x)}>
                        <RefreshCw size={17} /> Yangi parol
                      </button>
                    )}
                  </span>
                </article>
              );
            })}
          </details>
        );
      })}
      {!seen.length && <p className="adm-panel">Hech kim topilmadi.</p>}
    </section>
  );
}
