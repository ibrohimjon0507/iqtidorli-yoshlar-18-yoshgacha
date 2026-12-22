"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Search,
  MapPin,
  Layers,
  Globe,
  UserRound,
  Menu,
  X,
  CalendarDays,
  Clock,
  Users,
  ChevronDown,
  Check,
  Palette,
  Cpu,
  Trophy,
  Star,
  Heart,
  Plus,
  Download,
  RefreshCw,
  ShieldCheck,
  Settings,
  School,
  BookOpen,
  Map as MapIcon,
  Smile,
  Sun,
  Send,
  LogOut,
  LayoutDashboard,
  FileText,
  Building2,
  MessageSquare,
  History,
  Sparkles,
  GraduationCap,
  Lock,
  Phone as PhoneIcon,
  Mail,
  BadgeCheck,
  HandHeart,
  Wallet,
  House,
  Eye,
} from "lucide-react";
import {
  regions,
  dirs,
  days,
  slots,
  roles,
  initial,
  enabled,
  free,
  need,
  fee,
  money,
  change,
  expire,
  age,
  code,
  today,
  wait,
  offer,
  accepted,
  attend,
  active,
  closed,
  settled,
  billable,
} from "../lib/engine.mjs";
import { translate, langs } from "../lib/i18n.mjs";
import { topics, descriptions } from "../lib/topics.mjs";
import { CatalogEditor } from "./CatalogEditor";
import { Discoveries, DiscoveryEditor } from "./Discoveries";
import { Family, Coach, Reports } from "./Dashboards";
import Staff from "./Staff";
import Splash from "./Splash";
const nav = {
  loyiha: "Loyiha haqida",
  togaraklar: "To‘garaklar",
  hamkorlik: "Hamkorlik",
  natijalar: "Natijalar",
  kashfiyotlar: "Bizning kashfiyotlarimiz",
  yordam: "Yordam",
};
const icons = [Palette, Cpu, Trophy];
const date = (x) => x?.split("-").reverse().join(".");
const stamp = (x) =>
  new Date(x).toLocaleString("ru-RU", {
    timeZone: "Asia/Tashkent",
    dateStyle: "short",
    timeStyle: "short",
  });
const blank = {
  r: "",
  town: "",
  d: "",
  day: "",
  slot: "",
  street: "",
  age: "",
  access: false,
  free: false,
  query: "",
};
const draft = () => ({
  id: "IQ-" + code(),
  who: "Ona",
  first: "",
  last: "",
  guardian: "",
  birth: "",
  street: "",
  r: 0,
  d: 1,
  days: [],
  slots: [],
  club: "",
  support: "Boshlash",
  note: "",
  group: "",
});
const read = (key, def) => {
  try {
    return JSON.parse(sessionStorage.getItem("iq-" + key)) ?? def;
  } catch {
    return def;
  }
};
const save = (key, v) => {
  try {
    sessionStorage.setItem("iq-" + key, JSON.stringify(v));
  } catch {}
};
const pic = (i) => ({
  backgroundImage: "var(--photo)",
  backgroundPosition: ["0 0", "100% 0", "0 100%", "100% 100%"][i],
});
function Photo({ i, alt, photo }) {
  return (
    <div className="photo" role="img" aria-label={alt}>
      {photo ? (
        <img
          className="topic-img"
          src={"/topics/" + photo + ".jpg"}
          alt=""
          loading="lazy"
        />
      ) : (
        <i style={pic(i)} />
      )}
    </div>
  );
}
function Options({ name, list, v, set, empty, icon: Icon }) {
  const items = [
    ...(empty ? [["", empty]] : []),
    ...list.map((x) => (Array.isArray(x) ? [String(x[0]), x[1]] : [x, x])),
  ];
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef(),
    btn = useRef(),
    listEl = useRef();
  const uid = React.useId();
  const cur = items.find((x) => x[0] === String(v ?? "")) || items[0];
  useEffect(() => {
    if (!open) return;
    const close = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", close);
    listEl.current
      ?.querySelector("[aria-selected=true]")
      ?.scrollIntoView({ block: "nearest" });
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  useEffect(() => {
    listEl.current?.children[hi]?.scrollIntoView({ block: "nearest" });
  }, [hi]);
  const pick = (x) => {
    set(x[0]);
    setOpen(false);
    btn.current?.focus();
  };
  const show = () => {
    setHi(Math.max(0, items.indexOf(cur)));
    setOpen(true);
  };
  const key = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      const d = e.key === "ArrowDown" ? 1 : -1;
      setHi((h) => (h + d + items.length) % items.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open ? pick(items[hi]) : show();
    } else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
    else if (e.key === "Home" && open) setHi(0);
    else if (e.key === "End" && open) setHi(items.length - 1);
  };
  return (
    <div className="field" ref={box}>
      <span id={uid + "l"}>
        {Icon && <Icon size={18} />}
        {name}
      </span>
      <div className={"sel pick" + (open ? " open" : "")}>
        <button
          type="button"
          ref={btn}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={uid + "l " + uid + "v"}
          aria-activedescendant={open ? uid + "o" + hi : undefined}
          aria-controls={uid + "list"}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={key}
        >
          <span id={uid + "v"}>{cur?.[1]}</span>
        </button>
        <ChevronDown size={17} />
        {open && (
          <ul
            className="options"
            role="listbox"
            id={uid + "list"}
            aria-labelledby={uid + "l"}
            ref={listEl}
          >
            {items.map((x, i) => (
              <li
                key={x[0] + i}
                id={uid + "o" + i}
                role="option"
                aria-selected={x === cur}
                className={i === hi ? "hi" : ""}
                onPointerEnter={() => setHi(i)}
                onClick={() => pick(x)}
              >
                {x[1]}
                {x === cur && <Check size={16} />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
function Input({ label, value, set, ...rest }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        value={value ?? ""}
        onChange={(e) => set(e.target.value)}
        {...rest}
      />
    </label>
  );
}
function Chips({ title, list, v, set }) {
  return (
    <div>
      <b>{title}</b>
      <div className="row">
        {list.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={v.includes(x)}
            className={v.includes(x) ? "blue" : "soft"}
            onClick={() =>
              set(v.includes(x) ? v.filter((y) => y !== x) : [...v, x])
            }
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
const indexed = (a) => a.map((x, i) => [i, x]);
const FAQ = [
  [
    "Kim ariza bera oladi?",
    "5–17 yoshdagi bola nomidan ota-ona yoki qonuniy vakil ariza beradi. 18 yoshli ishtirokchi mustaqil murojaat qilishi mumkin.",
  ],
  [
    "Oila qancha to‘laydi?",
    "Oila to‘lovi 0 so‘m. Xizmat haqini homiy yoki jamg‘arma markazga o‘tkazadi.",
  ],
  [
    "Bo‘sh o‘rin bo‘lmasa nima qilaman?",
    "Arizangiz saqlanadi. Mos joy topilganda kabinetda taklif paydo bo‘ladi. Muqobil guruhni so‘rashingiz mumkin.",
  ],
  [
    "Diplom yoki tavsiyanoma kerakmi?",
    "Yo‘q. Imtihon, reyting, diplom, surat va a’zolik talab qilinmaydi.",
  ],
  [
    "Bir nechta farzand uchun ariza bersam bo‘ladimi?",
    "Ha, har bir farzand uchun alohida ariza to‘ldiring.",
  ],
];
export default function Platform() {
  const [s, S] = useState(initial),
    [route, R] = useState(""),
    [f, F] = useState(blank),
    [a, A] = useState(() => ({ ...draft(), id: "IQ-START" })),
    [step, Step] = useState(0),
    [role, Role] = useState("oila"),
    [phone, Phone] = useState(""),
    [otp, Otp] = useState(false),
    [tel, Tel] = useState("+998"),
    [staff, setStaffLogin] = useState(false),
    [showPass, ShowPass] = useState(false),
    [pin, Pin] = useState(""),
    [target, T] = useState("oila"),
    [modal, M] = useState(""),
    [busy, B] = useState(true),
    [err, E] = useState(""),
    [msg, N] = useState(""),
    [menu, U] = useState(false),
    [lang, L] = useState("uz"),
    [langOpen, LO] = useState(false),
    [ready, Ready] = useState(false),
    [tab, Tab] = useState("umumiy"),
    [region, H] = useState(0),
    [view, V] = useState(""),
    [online, O] = useState(true);
  const groups = s.groups,
    get = (id) => groups.find((g) => g.id === id),
    towns = regions.map(
      (_, i) =>
        [...new Set(groups.filter((g) => g.r === i).map((g) => g.town))].join(
          ", ",
        ) || regions[i],
    );
  const districts = [
    ...new Set(
      groups
        .filter((g) => enabled(s, g) && (f.r === "" || g.r === +f.r))
        .map((g) => g.town),
    ),
  ];
  const authenticated = useRef(false),
    lock = useRef(false),
    timer = useRef(),
    dialog = useRef();
  const [page, id] = route.split("/");
  const binding = (key, obj, set) => (v) => set({ ...obj, [key]: v });
  const setF = (k) => binding(k, f, F),
    setA = (k) => binding(k, a, A);
  const area = (r, set) => (
    <Options
      name="Hudud"
      icon={MapPin}
      list={indexed(regions)}
      v={r}
      set={set}
      empty={r === "" || set === filterArea ? "Barcha hududlar" : undefined}
    />
  );
  function filterArea(x) {
    F({ ...f, r: x, town: "", street: "" });
  }
  function go(path, replace = false, verified = false) {
    if (path.startsWith("/")) path = path.slice(1);
    if (
      (path === "ariza" || Object.keys(roles).includes(path.split("/")[0])) &&
      !phone &&
      !verified
    ) {
      T(path);
      path = "kirish";
    }
    if (path === "kirish" && phone) path = role;
    history[replace ? "replaceState" : "pushState"]({}, "", "/" + path);
    R(path);
    M("");
    E("");
    U(false);
    window.scrollTo(0, 0);
  }
  function link(path, title, cl = "") {
    return (
      <a
        className={cl}
        href={"/" + path}
        onClick={(e) => {
          e.preventDefault();
          go(path);
        }}
      >
        {title}
      </a>
    );
  }
  function flash(x) {
    N(x);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => N(""), 3500);
  }

  async function request(cmd) {
    const response = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-iq": "portal" },
      body: JSON.stringify(cmd),
    });
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        Phone("");
        Role("oila");
        S(initial());
        R("kirish");
        A(draft());
        Step(0);
      }
      throw Error(data.error);
    }
    return data;
  }
  async function run(op, id, p = {}) {
    if (lock.current) return false;
    lock.current = true;
    B(true);
    E("");
    try {
      if (op === "logout") {
        await request({ op });
        window.location.replace("/");
        return true;
      }
      if (op === "send") {
        const challenge = await request({ op, p });
        Otp(challenge.link);
        Pin("");

        return true;
      }
      if (op === "verify") {
        await request({ op, p });
        Otp(false);
        Pin("");
      }
      const next = await request(
        op === "verify" ? { op: "read" } : { op, id, p, rev: s.rev },
      );
      authenticated.current = !!next.user;
      S(next);
      O(true);
      Phone(next.user?.phone || "");
      Role(next.user?.role || "oila");
      if (
        next.user &&
        (op === "verify" ||
          location.pathname === "/kirish" ||
          location.pathname === "/admin" ||
          location.pathname === "/ariza" ||
          (Object.hasOwn(roles, location.pathname.slice(1)) &&
            (!phone || location.pathname !== "/" + next.user.role)))
      ) {
        const want = op === "verify" ? target : location.pathname.slice(1);
        go(
          want === "ariza" &&
            next.open &&
            ["oila", "ish"].includes(next.user.role)
            ? "ariza"
            : want === "hamkorlik"
              ? "hamkorlik"
              : next.user.role,
          true,
          true,
        );
      } else if (!next.user && op === "read" && phone) {
        A(draft());
        Step(0);
        M("");
        R("kirish");
      }
      if (!["read", "verify"].includes(op)) {
        M("");
        flash("Saqlandi");
      }
      return true;
    } catch (e) {
      if (e instanceof TypeError) O(false);
      E(e.message);
      return false;
    } finally {
      lock.current = false;
      B(false);
    }
  }
  useEffect(() => {
    const path = () => location.pathname.slice(1);
    const init = () => {
      let p = path();
      if (!authenticated.current && (p === "ariza" || roles[p.split("/")[0]])) {
        T(p);
        p = "kirish";
      }
      R(p);
      M("");
      U(false);
    };
    init();
    F(read("filters", blank));
    L(read("lang", read("cy", false) ? "cyrl" : "uz"));
    A(draft());
    run("read");
    window.addEventListener("popstate", init);
    const off = () => O(false),
      on = () => O(true);
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      window.removeEventListener("popstate", init);
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, []);
  useEffect(() => {
    save("filters", f);
    save("lang", lang);
  }, [f, lang]);
  useEffect(() => translate(lang), [lang]);
  useEffect(() => {
    if (!langOpen) return;
    const close = (e) =>
      (e.type === "keydown"
        ? e.key === "Escape"
        : !e.target.closest(".langs")) && LO(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [langOpen]);
  useEffect(() => {
    if (!busy && !ready) setTimeout(() => Ready(true), 350);
  }, [busy]);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !["", "loyiha"].includes(page)
    )
      return;
    const els = document.querySelectorAll(
      "main .block, main .card, main .direction, main .feature, main .stat, main .group, main .banner",
    );
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el, i) => {
      if (el.classList.contains("in")) return;
      el.classList.add("reveal");
      el.style.setProperty("--d", (i % 4) * 70 + "ms");
      io.observe(el);
    });
    // Safety net: never leave content hidden if the observer misses it
    const t = setTimeout(
      () =>
        document
          .querySelectorAll(".reveal:not(.in)")
          .forEach((el) => el.classList.add("in")),
      2500,
    );
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  });
  useEffect(() => {
    if (modal && !dialog.current.open) dialog.current.showModal();
    if (!modal) dialog.current.close();
  }, [modal]);
  useEffect(() => {
    const t = setInterval(() => {
      if (
        !document.hidden &&
        !modal &&
        ["natijalar", "kashfiyotlar", "panel", "oila", "ish", "homiy"].includes(
          page,
        )
      )
        run("read");
    }, 60000);
    return () => clearInterval(t);
  });
  const filtered = groups.filter(
    (g) =>
      enabled(s, g) &&
      (f.r === "" || g.r === +f.r) &&
      (!f.town || g.town === f.town) &&
      (f.d === "" || g.d === +f.d) &&
      (!f.day || g.days.includes(f.day)) &&
      (!f.slot || slots[g.slot] === f.slot) &&
      (!f.street || g.street === f.street) &&
      (!f.age || (g.min <= +f.age && g.max >= +f.age)) &&
      (!f.access || g.access) &&
      (!f.free || free(s, g)) &&
      (g.name + " " + g.center).toLowerCase().includes(f.query.toLowerCase()),
  );
  function apply(g) {
    if (!s.open) {
      go("togaraklar");
      flash("Ariza qabuli hali ochilmagan");
      return;
    }
    const d = g?.d ?? (f.d === "" ? 1 : +f.d);
    A({
      ...draft(),
      d,
      r: g?.r ?? +f.r,
      town: g?.town || f.town || "",
      club: g?.name || f.query,
      group: g?.id || "",
      days: g?.days || [],
      slots: g ? [slots[g.slot]] : [],
    });
    Step(0);
    go("ariza");
  }
  function quick() {
    if (!groups.some((g) => enabled(s, g)))
      return (
        <div className="quick topic-search">
          <Input
            label="Qidiruv"
            value={f.query}
            set={setF("query")}
            placeholder="Masalan, shaxmat"
          />
          <Options
            icon={Layers}
            name="Yo‘nalish"
            list={indexed(dirs)}
            v={f.d}
            set={setF("d")}
            empty="Barcha yo‘nalishlar"
          />
          <button className="blue" onClick={() => go("togaraklar")}>
            <Search />
            To‘garak topish
          </button>
        </div>
      );

    return (
      <div className="quick">
        {area(f.r, filterArea)}
        <Options
          icon={School}
          name="Tuman / shahar"
          v={f.town}
          list={districts}
          empty="Barcha tumanlar"
          set={(x) => F({ ...f, town: x, street: "" })}
        />
        <Options
          icon={Layers}
          name="Yo‘nalish"
          v={f.d}
          list={indexed(dirs)}
          empty="Barcha yo‘nalishlar"
          set={setF("d")}
        />
        <button
          className="blue"
          onClick={() => {
            F({ ...blank, r: f.r, town: f.town, d: f.d });
            go("togaraklar");
          }}
        >
          <Search /> To‘garak topish
        </button>
      </div>
    );
  }
  function home() {
    return (
      <>
        <section className="hero">
          <div className="copy">
            <div className="label">
              <Sun size={19} /> 5–18 yosh uchun
            </div>
            <h1>
              Farzandingizga
              <br />
              <em>to‘garak</em> toping
            </h1>
            <p>
              {s.open
                ? "Qiziqishiga mos mashg‘ulotni tanlang va to‘garak haqini qoplash uchun ariza bering."
                : "Kasb-hunar, fan va sport mashg‘ulotlari bilan tanishing. Farzandingizga mos yo‘nalishni birga tanlang."}
            </p>
            <button
              className="blue"
              onClick={() => (s.open ? apply() : go("togaraklar"))}
            >
              {s.open ? "Ariza berish" : "To‘garaklarni ko‘rish"}{" "}
              <ArrowUpRight />
            </button>
            <button className="text" onClick={() => go("loyiha")}>
              Qanday ishlaydi? <ArrowRight size={18} />
            </button>
          </div>
          <div className="art">
            <Photo i={0} alt="Robot yasagan o‘quvchi" />
            <span className="burst" />
            <span className="zig">✳</span>
            <span className="spark">✦</span>
            <div className="cost">
              <Heart fill="currentColor" size={26} />
              <div>
                Oila to‘lovi<strong>0 so‘m</strong>
              </div>
            </div>
          </div>
        </section>
        {quick()}
        {groups.some((g) => enabled(s, g)) && stats()}
        <section className="block">
          <div className="head">
            <h2>Uch yo‘nalish</h2>
            {link(
              "togaraklar",
              <>
                Barcha to‘garaklar <ArrowRight />
              </>,
              "text",
            )}
          </div>
          <div className="grid">
            {dirs.map((d, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={d}
                  className={"direction c" + i}
                  onClick={() => {
                    F({ ...blank, d: String(i) });
                    go("togaraklar");
                  }}
                >
                  <span>
                    <Icon />
                    <ArrowUpRight />
                  </span>
                  <h3>{d}</h3>
                  <Photo i={i + 1} alt={d} />
                </button>
              );
            })}
          </div>
        </section>
        {features()}
        {steps()}
        {popular()}
        {groups.some((g) => enabled(s, g)) && results()}
        <section className="block banner">
          <h2>Hamkorlik</h2>
          <p>
            To‘garaklar uchun yangi o‘rinlarni moliyalashtiring yoki
            markazingizni ro‘yxatdan o‘tkazing.
          </p>
          <div className="row">
            {link("hamkorlik", "Homiy bo‘lish", "lime")}
            <button className="white" onClick={() => partner("center")}>
              Markazni qo‘shish <Plus />
            </button>
          </div>
        </section>
        {faq()}
      </>
    );
  }
  function steps() {
    return (
      <section className="block">
        <h2>Qanday ishlaydi?</h2>
        <div className="grid">
          {[
            [
              "To‘garakni tanlang",
              "Yosh, hudud va qulay vaqt bo‘yicha qidiring. Markaz tanlash ixtiyoriy.",
            ],
            [
              "Ariza yuboring",
              "Telefonni tasdiqlang va besh qadamli anketani to‘ldiring.",
            ],
            [
              "Yo‘llanmani oling",
              "Taklifni kabinetda qabul qiling. Joy bo‘lmasa ham ariza ochiq qoladi.",
            ],
          ].map(([h, p], i) => (
            <article key={h} className={"card c" + i}>
              <big>{i + 1}</big>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }
  function faq() {
    return (
      <section className="block split">
        <div>
          <h2>Ko‘p beriladigan savollar</h2>
          {link("yordam", "Yordam markazi ↗", "text")}
        </div>
        <div>
          {FAQ.map(([q, p]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{p}</p>
            </details>
          ))}
        </div>
      </section>
    );
  }
  function groupCard(g) {
    return (
      <button
        key={g.id}
        className="group card"
        onClick={() => go("guruh/" + g.id)}
      >
        <Photo photo={g.photo} alt={g.name} />
        <span className="tag">
          {free(s, g) ? free(s, g) + " ta bo‘sh o‘rin" : "Joy kutish"}
        </span>
        <h3>{g.name} ↗</h3>
        <p>
          {g.town} · {g.min}–{g.max} yosh
        </p>
        <b>
          {g.days.join(" / ")} · {g.time}
        </b>
      </button>
    );
  }
  function stats() {
    const open = groups.filter((g) => enabled(s, g));
    const list = [
      [s.active.length, "Faol hudud"],
      [open.length, "To‘garak guruhi"],
      [new Set(open.map((g) => g.center)).size, "Hamkor markaz"],
      ["0 so‘m", "Oila to‘lovi"],
    ];
    return (
      <section className="stats">
        {list.map(([v, k]) => (
          <div key={k} className="stat">
            <strong>{v}</strong>
            <span>{k}</span>
          </div>
        ))}
      </section>
    );
  }
  function features() {
    const list = [
      [
        Wallet,
        "Oila uchun bepul",
        "To‘garak haqini homiy yoki jamg‘arma to‘g‘ridan-to‘g‘ri markazga o‘tkazadi.",
      ],
      [
        BadgeCheck,
        "Imtihonsiz",
        "Saralash, reyting va diplom talab qilinmaydi. Qiziqish yetarli.",
      ],
      [
        House,
        "Uyingizga yaqin",
        "Mahalla, tuman va qulay vaqt bo‘yicha eng yaqin guruhni toping.",
      ],
      [
        ShieldCheck,
        "Tekshirilgan markazlar",
        "Har bir markazning hujjatlari, ustozlari va xavfsizligi tekshiriladi.",
      ],
    ];
    return (
      <section className="block">
        <div className="head">
          <h2>Nega Iqtidorga imkoniyat?</h2>
        </div>
        <div className="features">
          {list.map(([Icon, h, p], i) => (
            <article key={h} className={"feature f" + i}>
              <span className="badge">
                <Icon />
              </span>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }
  function topicCard(t) {
    return (
      <button
        key={t.slug}
        className="group card"
        onClick={() => go("mavzu/" + t.slug)}
      >
        <Photo photo={t.slug} alt={t.name} />
        <h3>{t.name} ↗</h3>
        <p>{descriptions[topics.indexOf(t)]}</p>
      </button>
    );
  }
  function subject(t) {
    if (!t) return link("togaraklar", "Katalogga qaytish");
    const list = groups.filter((g) => enabled(s, g) && g.photo === t.slug);
    return (
      <>
        <section className="subject box">
          <img src={"/topics/" + t.slug + ".jpg"} alt={t.name} />
          <div>
            <span className="tag">{dirs[t.d]}</span>
            <h2>{t.name}</h2>
            <p>{descriptions[topics.indexOf(t)]}</p>
            {link("togaraklar", "Barcha mashg‘ulotlar", "soft")}
          </div>
        </section>
        <h3>{list.length ? "Guruhlar" : "Hozircha tasdiqlangan guruh yo‘q"}</h3>
        <div className="grid">{list.map(groupCard)}</div>
        {s.open && (
          <button
            className="blue"
            onClick={() => {
              F({ ...blank, query: t.name });
              apply();
              A((a) => ({ ...a, d: t.d, club: t.name }));
            }}
          >
            To‘garak so‘rash
          </button>
        )}
      </>
    );
  }
  function popular() {
    const list = groups.filter((g) => enabled(s, g)).slice(0, 6);
    return (
      <section className="block">
        <div className="head">
          <h2>
            {list.length ? "Faol guruhlar" : "Mashg‘ulotlarni kashf eting"}
          </h2>
          {link(
            "togaraklar",
            <>
              Hammasini ko‘rish <ArrowRight />
            </>,
            "text",
          )}
        </div>
        <div className="grid">
          {list.length
            ? list.map(groupCard)
            : topics.slice(0, 6).map(topicCard)}
        </div>
      </section>
    );
  }
  function catalog() {
    const normalize = (x) =>
      x
        .toLowerCase()
        .replace(/ş/g, "sh")
        .replace(/ç/g, "ch")
        .replace(/ö/g, "o")
        .replace(/ğ/g, "g")
        .replace(/[‘’ʼʻ']/g, "");

    const choices = topics.filter(
      (t) =>
        (f.d === "" || t.d === +f.d) &&
        normalize(t.name).includes(normalize(f.query)),
    );
    const has = groups.some((g) => enabled(s, g));

    return (
      <>
        <h2>To‘garaklar</h2>
        {!has && (
          <p>
            Hozircha guruhlar e’lon qilinmagan. Quyida mashg‘ulot turlari bilan
            tanishishingiz mumkin.
          </p>
        )}
        <div className="box filters">
          <Input
            label="Qidiruv"
            placeholder="To‘garak yoki markaz"
            value={f.query}
            set={setF("query")}
          />
          {has && area(f.r, filterArea)}
          {has && (
            <Options
              name="Tuman"
              v={f.town}
              list={districts}
              empty="Barchasi"
              set={setF("town")}
            />
          )}
          {has && (
            <Options
              name="Mahalla"
              v={f.street}
              list={[
                ...new Set(
                  groups
                    .filter(
                      (g) =>
                        (!f.town || g.town === f.town) &&
                        (f.r === "" || g.r === +f.r),
                    )
                    .map((g) => g.street),
                ),
              ]}
              empty="Barchasi"
              set={setF("street")}
            />
          )}
          <Options
            name="Yo‘nalish"
            v={f.d}
            list={indexed(dirs)}
            empty="Barchasi"
            set={setF("d")}
          />
          {has && (
            <>
              <Input
                label="Yosh"
                type="number"
                min="5"
                max="18"
                value={f.age}
                set={setF("age")}
              />
              <Options
                name="Hafta kuni"
                list={days}
                v={f.day}
                empty="Barchasi"
                set={setF("day")}
              />
              <Options
                name="Vaqt"
                list={slots}
                v={f.slot}
                empty="Barchasi"
                set={setF("slot")}
              />
              {[
                ["access", "Moslashtirilgan sharoit"],
                ["free", "Faqat bo‘sh o‘rinlar"],
              ].map(([k, t]) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={f[k]}
                    onChange={() => setF(k)(!f[k])}
                  />
                  {t}
                </label>
              ))}
            </>
          )}
        </div>
        <div className="head">
          <b>
            {has
              ? filtered.length + " ta guruh"
              : choices.length + " ta mashg‘ulot"}
          </b>
          <button className="text" onClick={() => F(blank)}>
            <RefreshCw size={18} /> Filtrlarni tozalash
          </button>
        </div>
        <div className="grid">
          {has ? filtered.map(groupCard) : choices.map(topicCard)}
        </div>
        {has && !filtered.length && <p>Guruh topilmadi.</p>}
        {has && choices.length > 0 && (
          <>
            <h3>Mashg‘ulot turlari</h3>
            <div className="grid">
              {choices
                .filter((t) => !filtered.some((g) => g.photo === t.slug))
                .map(topicCard)}
            </div>
          </>
        )}
        {s.open && (
          <button className="blue gap" onClick={() => apply()}>
            To‘garak so‘rash <ArrowRight />
          </button>
        )}
      </>
    );
  }
  function detail(g) {
    return !enabled(s, g) ? (
      <p>
        Guruh yopilgan yoki topilmadi. {link("togaraklar", "Katalogga qaytish")}
      </p>
    ) : (
      <div className="split">
        <Photo photo={g.photo} alt={g.name} />
        <div>
          <span className="tag">{dirs[g.d]}</span>
          <h2>{g.name}</h2>
          <h3>{g.center}</h3>
          <p>
            {regions[g.r]}, {g.town}, {g.street} mahallasi, {g.address}
          </p>
          <a
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(
                g.town + " " + g.street + " " + g.address + " Uzbekistan",
              )
            }
          >
            Xaritada ochish ↗
          </a>
          <p>
            Ustoz · {g.teacher}
            <br />
            Yosh · {g.min}–{g.max}
            <br />
            {g.days.join(", ")} · {g.time}
            <br />
            Boshlanishi · {date(g.start)}
            <br />
            Jihozlar · {g.equipment}
            <br />
            {g.access ? "Pandus mavjud" : "Kirish zinali"}
          </p>
          <b>Oila to‘lovi 0 so‘m · {free(s, g)} ta bo‘sh o‘rin</b>
          <div className="row">
            <button
              className="blue"
              disabled={!s.open}
              onClick={() => apply(g)}
            >
              {!s.open
                ? "Qabul yopiq"
                : free(s, g)
                  ? "Joy so‘rash"
                  : "Joy kutish"}{" "}
              <ArrowRight />
            </button>
            {link("togaraklar", "Katalogga qaytish")}
          </div>
        </div>
      </div>
    );
  }
  function login() {
    return (
      <form
        className="box narrow signin iq-login"
        onSubmit={(e) => {
          e.preventDefault();
          const pass = new FormData(e.currentTarget).get("pass");
          run(otp ? "verify" : "send", "", { phone: tel, pin, pass });
        }}
      >
        <span className="tag">
          <Lock size={18} />
          Himoyalangan kirish
        </span>
        <h2>
          {otp
            ? "Telegram orqali tasdiqlash"
            : target === "admin"
              ? "Admin panel"
              : "Kabinetga kirish"}
        </h2>
        <p>Ota-ona, murabbiy, homiy va tashkilot uchun yagona kirish. Kabinet telefon raqamingizga qarab ochiladi.</p>
        {!s.ready ? (
          <>
            <p>
              Kirish xizmati hali ulanmagan. Hozircha shaxsiy ma’lumot qabul
              qilinmaydi.
            </p>
            {link("togaraklar", "Mashg‘ulotlarni ko‘rish", "blue")}
          </>
        ) : (
          <>
            {!s.open && <p>Hozir faqat xodimlar uchun kirish ochiq.</p>}
            <label>
              Telefon
              <input
                type="tel"
                pattern="[+]998[0-9]{9}"
                autoComplete="tel"
                required
                value={tel}
                readOnly={otp}
                onChange={(e) => Tel(e.target.value.replace(/[^0-9+]/g, ""))}
              />
            </label>
            {otp && (
              <>
                <a className="blue" target="_blank" rel="noreferrer" href={otp}>
                  <Send size={18} />
                  Botni ochish
                </a>
                <p>
                  Botda Start tugmasini bosing. O‘z raqamingizni tasdiqlang va
                  kelgan olti xonali kodni shu yerga kiriting.
                </p>
                <label>
                  Telegram kodi
                  <input
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    autoComplete="one-time-code"
                    value={pin}
                    onChange={(e) => Pin(e.target.value)}
                  />
                </label>
                {s.open && target !== "admin" && (
                  <label>
                    <input
                      type="checkbox"
                      checked={staff}
                      onChange={(e) => setStaffLogin(e.target.checked)}
                    />{" "}
                    Murabbiy, homiy yoki administrator paroli bilan kirish
                  </label>
                )}
                {(!s.open || staff || target === "admin") && (
                  <label>
                    Kabinet paroli
                    <input
                      required
                      name="pass"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="text"
                      onClick={() => ShowPass(!showPass)}
                    >
                      {showPass ? "Parolni yashirish" : "Parolni ko‘rsatish"}
                    </button>
                  </label>
                )}
                <button
                  type="button"
                  className="text"
                  onClick={() => Otp(false)}
                >
                  Raqamni o‘zgartirish yoki qayta yuborish
                </button>
              </>
            )}
            <button className="blue" disabled={busy}>
              {otp ? "Tasdiqlash" : "Telegram orqali kirish"}
            </button>
          </>
        )}
      </form>
    );
  }
  function wizard() {
    if (!s.open) return <p>Ariza qabuli yopiq.</p>;
    const labels = [
        "Murojaatchi",
        "Ishtirokchi",
        "Mashg‘ulot",
        "Yordam",
        "Tasdiq",
      ],
      n = age(a.birth);
    const input = (k, t, type = "text", required = true) => (
      <Input
        key={k}
        required={required}
        label={t}
        type={type}
        value={a[k]}
        set={setA(k)}
        maxLength={120}
      />
    );
    const opts = groups.filter(
      (g) =>
        enabled(s, g) &&
        g.r === a.r &&
        g.town === a.town &&
        g.d === a.d &&
        n >= g.min &&
        n <= g.max,
    );
    return (
      <form
        className="box narrow"
        onSubmit={async (e) => {
          e.preventDefault();
          E("");
          if (step === 1 && !a.street) return E("Mahallani tanlang");
          if (
            step === 1 &&
            (!(n >= 5 && n <= 18) || (a.who === "O‘zim" && n !== 18))
          )
            return E(
              "Tug‘ilgan sanani tekshiring. Mustaqil murojaat uchun 18 yosh, boshqa holatda 5–18 yosh talab etiladi.",
            );
          if (step === 2 && a.group && !opts.some((g) => g.id === a.group))
            return E(
              "Yoshga mos guruhni tanlang yoki markaz tanlovini olib tashlang",
            );
          if (step === 2 && (!a.days.length || !a.slots.length))
            return E("Kamida bitta kun va vaqtni tanlang");
          if (step < 4) {
            Step(step + 1);
            return;
          }
          if (
            await run("apply", a.id, {
              ...a,
              version: s.version,
              phone: role === "ish" ? a.phone : phone,
            })
          ) {
            flash("Ariza raqami " + a.id);
            A(draft());
            Step(0);
            go(role);
          }
        }}
      >
        <div className="head">
          <b>Ariza · {step + 1} / 5</b>
          <small>Sahifani yangilasangiz qoralama o‘chadi</small>
        </div>
        <progress value={step + 1} max={5} />
        <h2>{labels[step]}</h2>

        {step === 0 && (
          <>
            <Options
              name="Kim ariza bermoqda?"
              v={a.who}
              set={setA("who")}
              list={["Ona", "Ota", "Qonuniy vakil", "O‘zim"]}
            />
            {a.who !== "O‘zim" && input("guardian", "Vakilning F.I.Sh.")}
            {role === "ish" ? (
              <>
                {input("phone", "Oila telefoni (+998…)")}
                {input("paper", "Rozilik hujjati raqami")}
                {input("paperDate", "Hujjat sanasi", "date")}
                {input("storage", "Saqlash joyi")}
              </>
            ) : (
              <p>Telefon · {phone}</p>
            )}
          </>
        )}
        {step === 1 && (
          <>
            {input("last", "Familiya")}
            {input("first", "Ism")}
            {input("middle", "Otasining ismi (ixtiyoriy)", "text", false)}
            {input("birth", "Tug‘ilgan sana", "date")}
            {a.birth && <b>{n} yosh</b>}
            {area(a.r, (x) =>
              A({ ...a, r: +x, town: "", street: "", group: "" }),
            )}
            {input("town", "Tuman / shahar")}
            {input("street", "Mahalla")}
          </>
        )}
        {step === 2 && (
          <>
            <Options
              name="Yo‘nalish"
              v={a.d}
              list={indexed(dirs)}
              set={(x) => A({ ...a, d: +x, group: "", club: "" })}
            />
            <Options
              name="Markaz va guruh (ixtiyoriy)"
              v={a.group}
              empty="Markaz tanlamayman"
              list={opts.map((g) => [g.id, g.name + " · " + g.center])}
              set={(x) => {
                const g = get(x);
                A({
                  ...a,
                  group: x,
                  club: g?.name || "",
                  days: g?.days || a.days,
                  slots: g ? [slots[g.slot]] : a.slots,
                });
              }}
            />
            {input("club", "To‘garak nomi")}
            <Chips
              title="Qulay kunlar"
              list={days}
              v={a.days}
              set={setA("days")}
            />
            <Chips
              title="Qulay vaqt"
              list={slots}
              v={a.slots}
              set={setA("slots")}
            />
          </>
        )}
        {step === 3 && (
          <>
            <Options
              name="Yordam turi"
              v={a.support}
              set={setA("support")}
              list={["Boshlash", "Davom ettirish", "Qayta boshlash"]}
            />
            {input("note", "Qatnov va sharoit (ixtiyoriy)", "text", false)}
            <p>
              Tashxis, daromad hujjati, pasport yoki surat talab qilinmaydi.
            </p>
          </>
        )}
        {step === 4 && (
          <>
            <b translate="no">
              {a.last} {a.first} {a.middle} · {date(a.birth)}
            </b>
            <p>
              {a.who} · <span translate="no">{a.guardian}</span> ·{" "}
              {a.phone || phone}
              <br />
              {regions[a.r]}, {a.street}
              <br />
              {dirs[a.d]} · {a.club} ·{" "}
              {get(a.group)?.center || "Markaz tanlanmagan"}
              <br />
              {a.days.join(", ")} · {a.slots.join(", ")}
              <br />
              {a.support} · {a.note}
            </p>
            <details>
              <summary>Rozilik matni va maxfiylik</summary>
              {privacy}
            </details>
            <label>
              <input
                type="checkbox"
                required
                checked={!!a.consent}
                onChange={() => setA("consent")(!a.consent)}
              />
              Rozilik matnini o‘qidim va ma’lumotlar qayta ishlanishiga roziman.
            </label>
          </>
        )}
        <div className="row">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                Step(step - 1);
                E("");
              }}
            >
              ← Ortga
            </button>
          )}
          <button className="blue" key={step} disabled={busy}>
            {step === 4 ? "Yuborish" : "Davom etish"} <ArrowRight />
          </button>
        </div>
      </form>
    );
  }
  const privacy = (
    <p translate="no">
      {s.notice || "Ariza qabuli yopiq. Shaxsiy ma’lumot yubormang."}{" "}
      {s.version}
    </p>
  );
  function partner(k, x) {
    if (!s.open) return flash("Hamkorlik arizalari qabuli yopiq");
    if (!phone) {
      T("hamkorlik");
      go("kirish");
      return;
    }
    V(x);
    M(k);
  }
  function partners() {
    return (
      <>
        <div className="head">
          <h2>Hamkorlik</h2>
          <button className="blue" onClick={() => partner("center")}>
            Markazni qo‘shish <Plus />
          </button>
        </div>
        <p>
          Bir o‘rin uchun oylik ehtiyoj chegirmadan keyin hisoblanadi. Oila
          to‘lovi 0 so‘m.
        </p>
        <div className="row">
          {area(f.r, filterArea)}
          <Options
            name="Yo‘nalish"
            list={indexed(dirs)}
            v={f.d}
            set={setF("d")}
            empty="Barchasi"
          />
        </div>
        <div className="grid">
          {groups
            .filter(
              (g) =>
                enabled(s, g) &&
                need(s, g) &&
                (f.r === "" || g.r === +f.r) &&
                (f.d === "" || g.d === +f.d),
            )
            .map((g) => (
              <article className="card" key={g.id}>
                <span className="tag">{g.town}</span>
                <h3>{g.name}</h3>
                <p>
                  {Math.ceil(need(s, g) / fee(g))} o‘rin · har biri{" "}
                  {money(fee(g))}
                </p>
                <strong>{money(need(s, g))} / oy</strong>
                <button
                  className="blue gap"
                  onClick={() => partner("pledge", g)}
                >
                  Homiy bo‘lish ↗
                </button>
              </article>
            ))}
        </div>
      </>
    );
  }
  function results() {
    const gs = groups.filter((g) => g.r === region && enabled(s, g));
    const values = [
      ["Markazlar", new Set(gs.map((g) => g.center)).size],
      ["Bo‘sh o‘rinlar", gs.reduce((n, g) => n + free(s, g), 0)],
      ["Mashg‘ulotni boshlaganlar", "—"],
    ];
    return (
      <section className="block">
        <div className="head">
          <h2>Hududlar bo‘yicha</h2>
          <span>{date(today())} · Tasdiqlangan guruhlar</span>
        </div>
        <div className="box split">
          <div className="map">
            <div className="tiles">
              {regions.map((r, i) => (
                <button
                  key={r}
                  aria-pressed={region === i}
                  onClick={() => H(i)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div>
            {area(region, (x) => H(+x))}
            <h3>
              {towns[region]} ·{" "}
              {s.active.includes(region) ? "Faol" : "Hali ochilmagan"}
            </h3>
            {values.map(([k, v]) => (
              <div key={k} className="line">
                {k}
                <b>{v}</b>
              </div>
            ))}
            <p>Ishtirokchilar soni kichik kesimlarda berilmaydi.</p>
            <button
              className="blue"
              onClick={() => {
                F({ ...blank, r: String(region) });
                go("togaraklar");
              }}
            >
              Guruhlarni ko‘rish <ArrowRight />
            </button>
          </div>
        </div>
      </section>
    );
  }
  function act(op, label, x, p = {}, cl = "blue") {
    return (
      <button className={cl} disabled={busy} onClick={() => run(op, x.id, p)}>
        {label}
      </button>
    );
  }
  function open(k, label, x) {
    return (
      <button
        className="soft"
        onClick={() => {
          V(x);
          M(k);
          E("");
        }}
      >
        {label}
      </button>
    );
  }
  function record(x) {
    const g = get(x.group),
      bill = x.invoice,
      own = role === "oila",
      coord = role === "ish",
      coach = ["markaz", "ustoz"].includes(role);
    const missed =
      x.roll
        .filter((y) => y.mark !== "Bekor qilindi")
        .slice(-2)
        .filter((y) => y.mark !== "Qatnashdi").length === 2;
    return (
      <article className="card" key={x.id}>
        <div className="head">
          <b>{x.id}</b>
          <span className="tag">{x.status}</span>
        </div>
        {role !== "moliya" && (
          <h3 translate="no">
            {x.first} {x.last}
          </h3>
        )}
        <p>
          {x.club} · {x.town || towns[x.r]} ·{" "}
          {g?.center || "Markaz tanlanmagan"}
        </p>
        {g && (
          <p>
            {g.street}, {g.address} · {g.days.join(" / ")} · {g.time}
          </p>
        )}
        {own && (
          <>
            {x.status === wait && (
              <p>Mos joy topilganda xabar beramiz. Arizangiz ochiq.</p>
            )}
            {x.status === offer && (
              <>
                <p>
                  {stamp(x.until)} gacha · Toshkent vaqti. Oila to‘lovi 0 so‘m.
                  Boshqa variant so‘ralsa, bu bandlov bekor bo‘ladi.
                </p>
                <div className="row">
                  {act("accept", "Qabul qilaman", x)}
                  {act("other", "Boshqa guruh", x, {}, "soft")}
                </div>
              </>
            )}
            <div className="row">
              {x.ref && open("pdf", "Yo‘llanma · " + x.ref, x)}
              {x.status === attend || x.status === accepted
                ? act("move", "Ko‘chirishni so‘rash", x, {}, "soft")
                : null}
              {x.status !== closed && open("cancel", "Arizani qaytarish", x)}
            </div>
            <details>
              <summary>
                Ariza tarixi <Plus />
              </summary>
              {x.history.map(([t, h], i) => (
                <p key={i}>
                  {stamp(t)} · {h}
                </p>
              ))}
            </details>
          </>
        )}
        {coord && (
          <>
            {missed && (
              <p>Oilaga bog‘laning · ketma-ket ikki dars qoldirilgan.</p>
            )}
            {[wait, "Yuborildi", "Hudud kutilmoqda"].includes(x.status) && (
              <>
                <b>Mos guruhlar</b>
                <div className="row">
                  {groups
                    .filter(
                      (z) =>
                        enabled(s, z) &&
                        z.r === x.r &&
                        z.town === x.town &&
                        z.d === x.d &&
                        z.min <= age(x.birth) &&
                        z.max >= age(x.birth) &&
                        x.days.some((v) => z.days.includes(v)) &&
                        x.slots.includes(slots[z.slot]),
                    )
                    .map((z) => (
                      <button
                        className="blue"
                        key={z.id}
                        disabled={!free(s, z) || busy}
                        onClick={() => run("offer", x.id, { group: z.id })}
                      >
                        {z.name} · {free(s, z)} o‘rin · Taklif
                      </button>
                    ))}
                </div>
              </>
            )}
            {["Yakunlash so‘raldi", "Ko‘chirish so‘raldi"].includes(x.status) &&
              act("finish", "Hisobni yakunlash", x)}
            {x.ref && open("pdf", "Yo‘llanma", x)}
          </>
        )}
        {coach &&
          x.roll.map((l) => (
            <div key={l.date} className="line">
              {date(l.date)}
              <b>{l.mark}</b>
            </div>
          ))}
        {coach && (
          <div className="row">
            {open("roll", "Davomat belgilash", x)}
            {role === "markaz" &&
              billable(x) &&
              settled(bill) &&
              open("bill", "Hisobvaraq yaratish", x)}
          </div>
        )}
        {role !== "ustoz" && x.invoices?.length > 0 && (
          <details>
            <summary>
              Oldingi hisoblar <Plus />
            </summary>
            {x.invoices.map((b) => (
              <p key={b.number + b.month}>
                № {b.number} · {(b.month || "").split("-").reverse().join(".")}{" "}
                · {money(b.paid)}
              </p>
            ))}
          </details>
        )}
        {bill && role !== "ustoz" && (
          <>
            <p>
              Hisob № {bill.number}
              {bill.month && " · " + bill.month.split("-").reverse().join(".")}
              {" · " + money(bill.total)}
              <br />
              Qoldiq · {money(bill.total - bill.paid)} ·{" "}
              {bill.dispute
                ? "E’tiroz " + date(bill.dispute)
                : bill.ok
                  ? "Tasdiqlandi"
                  : "Oila tasdig‘i kutilmoqda"}{" "}
              {bill.reason}
            </p>
            {own && !bill.ok && !bill.dispute && (
              <div className="row">
                {act("confirm", "Tasdiqlayman", x)}
                {open("dispute", "E’tirozim bor", x)}
              </div>
            )}
            {coord && bill.dispute && open("resolve", "Qayta hisoblash", x)}
            {role === "moliya" &&
              bill.ok &&
              bill.paid < bill.total &&
              open("pay", "Bank to‘lovini qayd etish", x)}
          </>
        )}
      </article>
    );
  }
  function account() {
    const arr = s.apps.filter(
      (x) =>
        role === "oila" ||
        role === "ish" ||
        (["markaz", "ustoz"].includes(role) && active(x)) ||
        (role === "moliya" && x.invoice),
    );
    return (
      <>
        <div className="head">
          <h2>{role === "oila" ? "Ota-ona" : roles[role]} kabineti</h2>
          <button className="soft" onClick={() => run("logout")}>
            Chiqish <LogOut />
          </button>
        </div>
        {role === "oila" && <Family s={s} busy={busy} run={run} />}
        {role === "ustoz" && <Coach s={s} run={run} busy={busy} />}
        {(role === "homiy" || (role === "oila" && s.pledges.length > 0)) && (
          <Reports s={s} sponsor />
        )}
        {role === "panel" && <Reports s={s} xlsx={xlsx} />}
        {["oila", "ish"].includes(role) && (
          <div className="row">
            <button className="blue" onClick={() => apply()}>
              <Plus />
              {role === "ish" ? "Qog‘oz ariza" : "Yangi ariza"}
            </button>
            {a.first && link("ariza", "Qoralamani ochish", "soft")}
            {role === "oila" && open("ticket", "Murojaat yuborish")}
          </div>
        )}
        {["oila", "ish", "markaz", "moliya"].includes(role) && (
          <>
            <h3>
              {role === "moliya"
                ? "Hisobvaraqlar"
                : role === "ish" || role === "oila"
                  ? "Arizalar"
                  : "Davomat jurnali"}
            </h3>
            {arr.length ? (
              arr.map(record)
            ) : (
              <p className="box">Hozircha yozuvlar yo‘q.</p>
            )}
          </>
        )}
        {["oila", "ish", "panel"].includes(role) &&
          s.tickets.map((x) => (
            <div className="card" key={x.id}>
              <b>
                {x.id} · {x.kind}
              </b>
              <p translate="no">{x.body}</p>
              {x.reply ? (
                <p translate="no">{x.reply}</p>
              ) : ["ish", "panel"].includes(role) ? (
                open("reply", "Javob yozish", x)
              ) : (
                "Javob kutilmoqda"
              )}
            </div>
          ))}
        {["homiy", "moliya", "oila"].includes(role) && (
          <>
            {role === "homiy" &&
              link("hamkorlik", "Ehtiyojlarni ko‘rish", "blue")}
            {s.pledges.map((x) => (
              <div className="card" key={x.id}>
                {x.id} · {get(x.group)?.name} · {money(x.amount)} × {x.months}{" "}
                oy{" "}
                <p>
                  {x.contract ? "Shartnoma № " + x.contract : "Kelishilmoqda"}
                </p>
                {!x.contract &&
                  (role === "moliya"
                    ? open("contract", "Shartnoma tuzish", x)
                    : act("revoke", "Taklifni qaytarish", x))}
              </div>
            ))}
          </>
        )}
        {role === "hudud" && (
          <>
            <h3>Markazlar tekshiruvi</h3>
            {!s.centers.length && <p>Yangi markazlar yo‘q.</p>}
            {s.centers.map((x) => (
              <div className="card" key={x.id}>
                {x.name} · {x.address} · {x.tax}{" "}
                {x.checked ? "Tekshirildi" : open("approve", "Tekshirish", x)}
              </div>
            ))}
          </>
        )}
        {role === "panel" && (
          <>
            {results()}
            <div className="card">
              <h3>{towns[region]}</h3>
              <p>
                Arizalar · {s.apps.filter((x) => x.r === region).length}
                <br />
                Joy kutilmoqda ·{" "}
                {
                  s.apps.filter((x) => x.r === region && x.status === wait)
                    .length
                }
                <br />
                Bank tasdig‘i ·{" "}
                {money(
                  s.payments
                    .filter((x) => get(x.group).r === region)
                    .reduce((v, x) => v + x.amount, 0),
                )}
              </p>
              <button
                className="blue"
                onClick={async () => {
                  const rows = [
                    ["Hudud", "Sana", "Arizalar", "Joy kutmoqda", "To‘landi"],
                    [
                      regions[region],
                      date(today()),
                      s.apps.filter((x) => x.r === region).length,
                      s.apps.filter((x) => x.r === region && x.status === wait)
                        .length,
                      s.payments
                        .filter((x) => get(x.group).r === region)
                        .reduce((v, x) => v + x.amount, 0),
                    ],
                  ];
                  const Excel = (await import("exceljs/dist/exceljs.min.js")).default;
                  let book = new Excel.Workbook();
                  let sheet = book.addWorksheet("Hisobot");
                  sheet.addRows(rows);
                  sheet.columns.forEach((c) => (c.width = 26));
                  const el = document.createElement("a");
                  el.href = URL.createObjectURL(
                    new Blob([await book.xlsx.writeBuffer()]),
                  );
                  el.download = "Hisobot.xlsx";
                  el.click();
                }}
              >
                <Download /> XLSX
              </button>
            </div>
          </>
        )}
        {role === "admin" && admin()}
      </>
    );
  }
  async function xlsx(name, rows) {
    const Excel = (await import("exceljs/dist/exceljs.min.js")).default;
    const book = new Excel.Workbook();
    const sheet = book.addWorksheet(name);
    sheet.addRows(rows);
    sheet.columns.forEach((c) => (c.width = 24));
    const el = document.createElement("a");
    el.href = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));
    el.download = name + ".xlsx";
    el.click();
  }
  function admin() {
    const tabs = [
      ["umumiy", "Umumiy ko‘rinish", LayoutDashboard],
      ["tahlil", "Tahlil va statistika", Layers],
      ["arizalar", "Arizalar", FileText],
      ["togaraklar", "To‘garaklar", GraduationCap],
      ["hududlar", "Hududlar", MapIcon],
      ["hamkorlar", "Hamkorlar", HandHeart],
      ["murojaatlar", "Murojaatlar", MessageSquare],
      ["sozlamalar", "Sozlamalar", Settings],
      ["xodimlar", "Xodimlar", Users],
      ["kashfiyotlar", "Bizning kashfiyotlarimiz", Trophy],
      ["tarix", "Amallar tarixi", History],
    ];
    const count = (st) => s.apps.filter((x) => x.status === st).length;
    const paid = s.payments.reduce((v, x) => v + x.amount, 0);
    const pledged = s.pledges.reduce((v, x) => v + x.amount * x.months, 0);
    const kpi = [
      [FileText, "Jami arizalar", s.apps.length],
      [Clock, "Joy kutmoqda", count(wait)],
      [BadgeCheck, "Yo‘llanma berilgan", s.apps.filter(active).length],
      [MapIcon, "Faol hududlar", s.active.length + " / " + regions.length],
      [HandHeart, "Homiylik takliflari", money(pledged)],
      [Wallet, "Tasdiqlangan to‘lovlar", money(paid)],
    ];
    const statuses = [...new Set(s.apps.map((x) => x.status))];
    const q = f.query.toLowerCase();
    const apps = s.apps.filter((x) =>
      (x.id + " " + x.first + " " + x.last + " " + x.club)
        .toLowerCase()
        .includes(q),
    );
    const audit = [...s.audit].reverse();
    const pane = {
      tahlil: <Reports s={s} xlsx={xlsx} />,
      kashfiyotlar: (
        <DiscoveryEditor
          groups={groups}
          items={s.discoveries}
          run={run}
          busy={busy}
        />
      ),
      xodimlar: <Staff s={s} run={run} busy={busy} />,
      umumiy: (
        <>
          <div className="kpis">
            {kpi.map(([Icon, k, v]) => (
              <div key={k} className="kpi">
                <Icon />
                <span>{k}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className="split top">
            <div className="box">
              <h3>Arizalar holati</h3>
              {!statuses.length && <p>Hozircha arizalar yo‘q.</p>}
              {statuses.map((st) => (
                <div key={st} className="bar-row">
                  <span>{st}</span>
                  <i
                    style={{
                      width: (count(st) / s.apps.length) * 100 + "%",
                    }}
                  />
                  <b>{count(st)}</b>
                </div>
              ))}
            </div>
            <div className="box">
              <h3>So‘nggi amallar</h3>
              {!audit.length && <p>Hozircha amallar yo‘q.</p>}
              {audit.slice(0, 6).map((x, i) => (
                <div key={i} className="line">
                  <span>
                    {roles[x.role]} · {x.op}
                  </span>
                  <small>{stamp(x.at)}</small>
                </div>
              ))}
            </div>
          </div>
        </>
      ),
      arizalar: (
        <>
          <div className="row">
            <Input
              label="Qidirish"
              value={f.query}
              set={setF("query")}
              placeholder="Raqam, ism yoki to‘garak"
            />
            <button
              className="soft"
              onClick={() =>
                xlsx("Arizalar", [
                  ["Raqam", "Ism", "Familiya", "To‘garak", "Hudud", "Holat"],
                  ...s.apps.map((x) => [
                    x.id,
                    x.first,
                    x.last,
                    x.club,
                    regions[x.r],
                    x.status,
                  ]),
                ])
              }
            >
              <Download /> XLSX
            </button>
          </div>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Raqam</th>
                  <th>Ishtirokchi</th>
                  <th>To‘garak</th>
                  <th>Hudud</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((x) => (
                  <tr key={x.id}>
                    <td translate="no">{x.id}</td>
                    <td translate="no">
                      {x.first} {x.last}
                    </td>
                    <td>{x.club}</td>
                    <td>{regions[x.r]}</td>
                    <td>
                      <span className="tag">{x.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!apps.length && <p className="empty">Hozircha yozuvlar yo‘q.</p>}
          </div>
        </>
      ),
      togaraklar: (
        <>
          <CatalogEditor groups={groups} run={run} busy={busy} />
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>To‘garak</th>
                  <th>Markaz</th>
                  <th>Hudud</th>
                  <th>Yosh</th>
                  <th>Bo‘sh o‘rin</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr key={g.id}>
                    <td>
                      <b>{g.name}</b>
                      <br />
                      <small translate="no">{g.id}</small>
                    </td>
                    <td>{g.center}</td>
                    <td>{g.town}</td>
                    <td>
                      {g.min}–{g.max}
                    </td>
                    <td>{free(s, g)}</td>
                    <td>
                      {act(
                        "group",
                        s.disabled.includes(g.id) ? "Yopiq" : "Faol",
                        g,
                        {},
                        s.disabled.includes(g.id) ? "soft" : "lime",
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ),
      hududlar: (
        <div className="areas">
          {regions.map((r, i) => (
            <div className="card" key={r}>
              <b>{r}</b>
              {towns[i] !== r && <span>{towns[i]}</span>}
              {act(
                "area",
                s.active.includes(i) ? "Faol" : "Yopiq",
                { id: String(i) },
                { r: i },
                s.active.includes(i) ? "lime" : "soft",
              )}
            </div>
          ))}
        </div>
      ),
      hamkorlar: (
        <div className="split top">
          <div className="box">
            <h3>Homiylik takliflari</h3>
            {!s.pledges.length && <p>Hozircha takliflar yo‘q.</p>}
            {s.pledges.map((x) => (
              <div className="line" key={x.id}>
                <span>
                  {x.id} · {get(x.group)?.name}
                </span>
                <b>
                  {money(x.amount)} × {x.months} oy
                </b>
              </div>
            ))}
          </div>
          <div className="box">
            <h3>Markaz arizalari</h3>
            {!s.centers.length && <p>Yangi markazlar yo‘q.</p>}
            {s.centers.map((x) => (
              <div className="line" key={x.id}>
                <span translate="no">{x.name}</span>
                <span className="tag">
                  {x.checked ? "Tekshirildi" : "Tekshiruvda"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
      murojaatlar: (
        <div className="box">
          {!s.tickets.length && <p>Hozircha murojaatlar yo‘q.</p>}
          {s.tickets.map((x) => (
            <div className="line" key={x.id}>
              <span>
                {x.id} · {x.kind}
              </span>
              <span className="tag">
                {x.reply ? "Javob berildi" : "Javob kutilmoqda"}
              </span>
            </div>
          ))}
        </div>
      ),
      sozlamalar: (
        <div className="box">
          <div className="line">
            Taklif muddati
            <b>{s.hours} soat</b>
          </div>
          <div className="line">
            Eslatma
            <b>{s.remind} kun</b>
          </div>
          <div className="row">{open("settings", "O‘zgartirish", s)}</div>
        </div>
      ),
      tarix: (
        <div className="box">
          {!audit.length && <p>Hozircha amallar yo‘q.</p>}
          {audit.map((x, i) => (
            <div key={i} className="line">
              <span>
                {roles[x.role]} · {x.op}
              </span>
              <small>{stamp(x.at)}</small>
            </div>
          ))}
        </div>
      ),
    };
    return (
      <div className="admin">
        <aside>
          <p className="side-title">
            <Lock size={16} /> Admin panel
          </p>
          {tabs.map(([k, label, Icon]) => (
            <button
              key={k}
              className={tab === k ? "on" : ""}
              aria-current={tab === k ? "page" : undefined}
              onClick={() => Tab(k)}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </aside>
        <section className="pane" key={tab}>
          <h3 className="pane-title">{tabs.find((x) => x[0] === tab)[1]}</h3>
          {pane[tab]}
        </section>
      </div>
    );
  }
  const config = {
    center: [
      "Markazni qo‘shish",
      "name|Markaz nomi",
      "tax|STIR",
      "phone|Xizmat telefoni",
      "address|Manzil",
      "leader|Mas’ul",
      "category|Yo‘nalish",
      "cap|Sig‘im|number",
      "price|Narx|number",
      "conditions|Sharoitlar",
    ],
    pledge: [
      "Homiy bo‘lish",
      "name|Tashkilot yoki shaxs",
      "phone|Xizmat telefoni",
      "seats|O‘rinlar|number",
      "months|Oylar|number",
      "amount|Oylik summa|number",
    ],
    roll: ["Davomat", "date|Dars sanasi|date", "mark|Davomat|select"],
    bill: ["Hisobvaraq", "number|Hisobvaraq raqami"],
    dispute: ["E’tiroz", "date|Dars sanasi|select"],
    resolve: ["Qayta hisoblash", "total|Yangi summa|number", "reason|Sabab"],
    pay: [
      "To‘lovni tasdiqlash",
      "payer|To‘lovchi",
      "bank|Bank tranzaksiyasi",
      "amount|To‘lov|number",
    ],
    contract: ["Shartnoma", "number|Shartnoma raqami"],
    ticket: ["Murojaat", "kind|Mavzu|select", "body|Xabar"],
    reply: ["Javob", "reply|Javob matni"],
    settings: [
      "Muddatlar",
      "hours|Taklif muddati (soat)|number",
      "remind|Eslatma (kun)|number",
    ],
    cancel: ["Ariza qaytarilsinmi?"],
    approve: ["Hujjatlar, ustoz malakasi va xavfsizlik tekshirildimi?"],
  };
  function dialogBody() {
    if (!modal) return null;
    if (modal === "pdf") {
      let g = get(view.group);
      return (
        <>
          <h2>Yo‘llanma</h2>
          <b>{view.ref} · Yo‘llanma</b>
          <h3 translate="no">
            {view.first} {view.last}
          </h3>
          <p>
            {g.name} · {g.center}
            <br />
            {g.town} · {g.street}, {g.address}
            <br />
            {g.days.join(", ")} · {g.time}
            <br />
            {date(view.start)} dan 1 oy
            <br />
            Qoplangan summa · {money(fee(g))}
            <br />
            Oila to‘lovi · 0 so‘m
            <br />
            Aloqa · Oila kabineti
          </p>
          <button className="blue" onClick={() => window.print()}>
            Chop etish / PDF
          </button>
        </>
      );
    }
    const [title, ...fields] = config[modal];
    return (
      <form
        onChange={(e) => {
          if (modal === "pledge") {
            const el = e.currentTarget;
            el.querySelector("output").textContent = money(
              Number(el.elements.amount.value) *
                Number(el.elements.months.value),
            );
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          for (let el of e.currentTarget.elements)
            if (el.type === "number") data[el.name] = Number(el.value);
          if (modal === "pledge") data.group = view.id;
          if (modal === "center") data.r = Number(data.r);
          if (modal === "approve") data.checked = true;
          run(
            modal,
            ["pledge", "ticket", "center"].includes(modal)
              ? "IQ-" + code()
              : view?.id,
            data,
            modal === "pledge" ? "homiy" : modal === "center" ? "markaz" : role,
          );
        }}
      >
        <h3>{title}</h3>
        {modal === "center" && (
          <select name="r">
            {regions.map((r, i) => (
              <option key={r} value={i}>
                {r}
              </option>
            ))}
          </select>
        )}
        {modal === "pay" && (
          <label className="field">
            Mablag‘ manbasi
            <select name="pledge">
              <option value="">Boshqa manba</option>
              {s.pledges
                .filter((x) => x.contract && x.group === view.group)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name} · {x.contract}
                  </option>
                ))}
            </select>
          </label>
        )}
        {fields.map((x) => {
          const [k, l, t] = x.split("|");
          return (
            <label key={k} className="field">
              {l}
              {t === "select" ? (
                <select name={k}>
                  {(k === "mark"
                    ? [
                        "Qatnashdi",
                        "Kelmadi",
                        "Sababli kelmadi",
                        "Bekor qilindi",
                      ]
                    : k === "date"
                      ? view.roll.map((x) => x.date)
                      : ["Savol", "Tuzatish", "Rozilikni qaytarish", "Shikoyat"]
                  ).map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={k}
                  required
                  type={t || "text"}
                  maxLength={500}
                  min={t === "number" ? (k === "total" ? 0 : 1) : undefined}
                  max={t === "date" ? today() : k === "months" ? 12 : undefined}
                  defaultValue={
                    modal === "settings"
                      ? s[k]
                      : t === "date"
                        ? today()
                        : undefined
                  }
                />
              )}
            </label>
          );
        })}
        {modal === "pledge" && (
          <p>
            Jami majburiyat · <output>0 so‘m</output>
          </p>
        )}
        <button className="blue" disabled={busy}>
          Tasdiqlash <Check />
        </button>
      </form>
    );
  }
  const logo = (
    <>
      <span className="logo" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        Iqtidorga
        <br />
        imkoniyat
      </span>
      <span className="brand-divider" aria-hidden="true" />
      <img
        className="party-emblem"
        src="/emblem.png"
        alt="Yangi O‘zbekiston partiyasi"
        width="46"
        height="46"
        decoding="async"
      />
    </>
  );
  const body = () => {
    switch (page) {
      case "":
        return home();
      case "togaraklar":
        return catalog();
      case "mavzu":
        return subject(topics.find((t) => t.slug === id));
      case "guruh":
        return detail(get(id));
      case "kirish":
        return login();
      case "loyiha":
        return (
          <>
            <h2>Iqtidorga imkoniyat</h2>
            <p>
              5–18 yoshdagi ishtirokchilar uchun kasb-hunar, fan va sport
              mashg‘ulotlari xarajatini qoplash loyihasi. Saralash va imtihon
              yo‘q. Oila uchun to‘lov 0 so‘m.
            </p>
            {link("togaraklar", "To‘garak tanlash", "blue")}
            {steps()}
            {faq()}
          </>
        );
      case "kashfiyotlar":
        return (
          <Discoveries
            items={s.discoveries?.filter((x) => x.published)}
            link={link}
          />
        );
      case "natijalar":
        return results();
      case "hamkorlik":
        return partners();
      case "yordam":
        return (
          <>
            {faq()}
            {phone && role === "oila"
              ? open("ticket", "Murojaat yuborish")
              : link(phone ? role : "kirish", "Kabinetga kirish", "blue")}
          </>
        );
      case "maxfiylik":
        return (
          <>
            <h2>Maxfiylik</h2>
            {privacy}
          </>
        );
      case "ariza":
        return phone && ["oila", "ish"].includes(role) ? (
          wizard()
        ) : (
          <p>Arizani oila yoki koordinator kabinetidan yuboring.</p>
        );
      default:
        return roles[page] ? (
          phone && role === page ? (
            account()
          ) : (
            <p>
              Ruxsat yo‘q. {link(phone ? role : "kirish", "Kabinetga qaytish")}
            </p>
          )
        ) : (
          <>
            <h2>Sahifa topilmadi</h2>
            {link("yordam", "Yordam")}
          </>
        );
    }
  };
  return (
    <>
      {!ready && <Splash leaving={!busy} />}
      <header className="site">
        <div className="wrap bar">
          {link("", logo, "brand")}
          <nav className={menu ? "show" : ""}>
            {Object.entries(nav).map(([k, v]) => (
              <React.Fragment key={k}>
                {link(k, v, page === k ? "selected" : "")}
              </React.Fragment>
            ))}
          </nav>
          <div className="tools">
            <div className="langs" translate="no">
              <button
                className="text"
                aria-haspopup="true"
                aria-expanded={langOpen}
                aria-label="Til / Language"
                onClick={() => LO(!langOpen)}
              >
                <Globe size={20} />
                {langs.find((x) => x.id === lang)?.short}
                <ChevronDown size={16} />
              </button>
              {langOpen && (
                <div className="menu" role="menu">
                  {langs.map((x) => (
                    <button
                      key={x.id}
                      role="menuitemradio"
                      aria-checked={x.id === lang}
                      className={x.id === lang ? "on" : ""}
                      onClick={() => {
                        L(x.id);
                        LO(false);
                      }}
                    >
                      <b>{x.short}</b> {x.label}
                      {x.id === lang && <Check size={16} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {link(
              phone ? role : "kirish",
              <>
                <UserRound size={19} />
                {phone ? "Kabinet" : "Kirish"}
              </>,
              "blue",
            )}
            <button
              aria-label="Menyu"
              className="mobile"
              onClick={() => U(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {busy && (
        <div className="loader" role="status">
          Yuklanmoqda…
        </div>
      )}
      {!online && (
        <div className="notice">
          Aloqa uzildi.{" "}
          <button onClick={() => run("read")}>Qayta urinish</button>
        </div>
      )}
      <main key={route} className={"wrap " + (page ? "inside" : "")}>
        {page && (
          <button
            className="text back"
            onClick={() =>
              go(["guruh", "mavzu"].includes(page) ? "togaraklar" : "")
            }
          >
            <ArrowLeft size={18} />
            {["guruh", "mavzu"].includes(page) ? "Katalog" : "Bosh sahifa"}
          </button>
        )}
        {body()}
      </main>
      <footer>
        <div className="wrap foot">
          <div>
            <img
              className="lockup"
              src="/lockup.png"
              alt="Yangi O‘zbekiston partiyasi"
              width="150"
              height="110"
            />
            <strong className="foot-name">Iqtidorga imkoniyat</strong>
            <p>
              5–18 yoshli ishtirokchilar uchun kasb-hunar, fan va sport
              to‘garaklari. Oila uchun to‘lov 0 so‘m.
            </p>
          </div>
          <div>
            <h4>Loyiha</h4>
            {link("loyiha", "Loyiha haqida")}
            {link("togaraklar", "To‘garaklar")}
            {link("natijalar", "Natijalar")}
            {link("kashfiyotlar", "Bizning kashfiyotlarimiz")}
          </div>
          <div>
            <h4>Hamkorlar</h4>
            {link("hamkorlik", "Homiy bo‘lish")}
            {link("hamkorlik", "Markazni qo‘shish")}
            {link("admin", "Admin panel")}
          </div>
          <div>
            <h4>Yordam</h4>
            {link("yordam", "Ko‘p beriladigan savollar")}
            {link("maxfiylik", "Maxfiylik")}
            <a className="contact" href="tel:+998900012007" translate="no">
              <PhoneIcon size={17} /> +998 90 001 2007
            </a>
            <a
              className="contact"
              href="mailto:rafiqovi7@gmail.com"
              translate="no"
            >
              <Mail size={17} /> rafiqovi7@gmail.com
            </a>
          </div>
        </div>
        <div className="wrap legal">
          <small>
            {s.open ? "Ariza qabuli ochiq" : "Ariza qabuli hali ochilmagan"}
          </small>
          <small>
            © 2026 Iqtidorga imkoniyat · Sayt yaratuvchisi:{" "}
            <a
              href="https://ibrohimjonrafiqov.uz"
              target="_blank"
              rel="noopener"
              translate="no"
            >
              ibrohimjonrafiqov.uz
            </a>
          </small>
        </div>
      </footer>
      {(msg || err) && !modal && (
        <button
          role="status"
          className="toast"
          onClick={() => {
            N("");
            E("");
          }}
        >
          {err || msg} <X size={18} />
        </button>
      )}
      <dialog ref={dialog} onCancel={() => M("")}>
        <button
          aria-label="Yopish"
          className="close"
          onClick={() => {
            M("");
            E("");
          }}
        >
          <X />
        </button>
        {dialogBody()}
        {err && <p role="alert">{err}</p>}
      </dialog>
    </>
  );
}
