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
import { Avatar, AvatarEditor } from "./Avatar";
import { Guide, DemoBar } from "./Guide";
import { Login, OwnPassword, kinds } from "./Access";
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
import { Reports } from "./Dashboards";
import { Admin } from "./Admin";
import { Vault } from "./Vault";
import { Showcase, VisitBar } from "./Visit";
import { CoachPanel, KidPanel, ParentPanel, SponsorPanel } from "./Panels";
import { Register } from "./Register";
import { Control } from "./Control";
import { ClubMap } from "./Map";
import { RegionMap } from "./Regions";
import { CareerTest } from "./Career";
import { outcome } from "../lib/career.mjs";
import Splash from "./Splash";
const nav = {
  togaraklar: "To‘garaklar",
  xarita: "Xarita",
  test: "Kasb testi",
  natijalar: "Natijalar",
  kashfiyotlar: "Bizning kashfiyotlarimiz",
  hamkorlik: "Hamkorlik",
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
    [pin, Pin] = useState(""),
    [target, T] = useState(""),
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
    [given, Given] = useState(null),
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
    else if (["kirish", "royxat"].includes(path.split("/")[0])) {
      if (target === "admin" || path === "kirish") T("");
      Otp(false);
    }
    if (["kirish", "royxat"].includes(path.split("/")[0]) && phone) path = role;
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
      if (op === "logout" && s.acting) op = "leaveAs";
      const visit = ["enterAs", "leaveAs"].includes(op);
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
      const signin = ["verify", "enter", "register"].includes(op);
      if (signin) {
        const result = await request({ op, p });
        if (result.pending) {
          Otp(false);
          Pin("");
          return "pending";
        }
        Otp(false);
        Pin("");
      }
      const next = await request(
        signin ? { op: "read" } : { op, id, p, rev: s.rev },
      );
      authenticated.current = !!next.user;
      S(next);
      O(true);
      Phone(next.user?.phone || "");
      Role(next.user?.role || "oila");
      if (visit) {
        Tab("umumiy");
        go(op === "leaveAs" ? "riz" : next.user.role, false, true);
      } else if (
        next.user &&
        (signin ||
          location.pathname.startsWith("/kirish") ||
          location.pathname.startsWith("/royxat") ||
          location.pathname === "/admin" ||
          location.pathname === "/ariza" ||
          (Object.hasOwn(roles, location.pathname.slice(1)) &&
            (!phone || location.pathname !== "/" + next.user.role)))
      ) {
        const want = signin ? target : location.pathname.slice(1);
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
      if (!["read", "verify", "enter", "register", "enterAs", "leaveAs"].includes(op)) {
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
    Given(read("test", null));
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
        ["natijalar", "kashfiyotlar", "panel", "oila", "bola", "ustoz", "ish", "homiy"].includes(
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
  // A young person collects wishes; the parent turns one into an application.
  const chooses = role === "bola" && s.me && !s.apps.length;
  const wished = chooses ? s.me.wishes : [];
  const wish = chooses
    ? (k) => run("wish", "wish", { test: s.me.test, wishes: wished.includes(k) ? wished.filter((x) => x !== k) : [...wished, k] })
    : undefined;
  function applyFor(y, k) {
    const g = get(k), t = topics.find((v) => v.slug === k);
    apply(g);
    A((a) => ({
      ...a, youth: true, first: y.first, last: y.last, birth: y.birth,
      ...(t ? { d: t.d, club: t.name } : {}),
    }));
  }
  // The last thing before the footer: the visitor has seen everything and joins.
  function join() {
    if (phone) return null;
    const open = s.open || s.register;
    return (
      <section className="block join-home" id="royxat">
        <div>
          <h2>Ro‘yxatdan o‘tish</h2>
          <p>
            {open
              ? "Kim ekaningizni tanlang. Bir necha daqiqa vaqt oladi, oila uchun bepul."
              : "Qabul hali ochilmagan. Ungacha test ishlab, to‘garak tanlab qo‘ying."}
          </p>
          <p>Hisobingiz bormi? {link("kirish", "Kirish", "text")}</p>
          {s.register && (
            <p className="join-more">
              {link("royxat/ustoz", "Trener-murabbiy", "text")}
              {link("royxat/homiy", "Homiy", "text")}
            </p>
          )}
        </div>
        {[
          ["oila", Users, "Ota-ona", "Farzandim uchun to‘garak tanlayman"],
          ["yosh", GraduationCap, "18 yoshgacha", "O‘zim to‘garak tanlayman, ota-onam tasdiqlaydi"],
        ].map(([k, Icon, name, text]) => (
          <button key={k} className={"join-" + k} onClick={() => go("royxat/" + k)}>
            <Icon size={40} />
            <b>{name}</b>
            <small>{text}</small>
            <span>{open ? "Ro‘yxatdan o‘tish" : "Batafsil"} <ArrowRight size={19} /></span>
          </button>
        ))}
      </section>
    );
  }
  function ways() {
    return (
      <section className="block ways">
        <h2>To‘garakni qanday tanlaymiz?</h2>
        <div>
          <button className="way-test" onClick={() => go("test")}>
            <span>
              <b>Kasb testi</b>
              <small>13 ta oson savol. Bolaga yaqin kasb va to‘garaklarni ko‘rsatadi.</small>
              <i>Boshlash <ArrowRight size={18} /></i>
            </span>
            <img src="/topics/robotics.jpg" alt="" loading="lazy" />
          </button>
          <button className="way-map" onClick={() => go("xarita")}>
            <MapPin size={30} />
            <b>Xarita</b>
            <small>Uyingizga yaqin to‘garakni toping.</small>
          </button>
          <button className="way-list" onClick={() => go("togaraklar")}>
            <Layers size={30} />
            <b>Ro‘yxat</b>
            <small>Yosh, kun va vaqt bo‘yicha saralang.</small>
          </button>
        </div>
      </section>
    );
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
              onClick={() => (!s.open || role === "bola" ? go("togaraklar") : phone ? apply() : go("royxat"))}
            >
              {!s.open || role === "bola" ? "To‘garaklarni ko‘rish" : phone ? "Ariza berish" : "Ro‘yxatdan o‘tish"}{" "}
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
        {ways()}
        <section className="block">
          <div className="head">
            <h2>Interaktiv xarita</h2>
            {link("xarita", <>Kattaroq ko‘rish <ArrowRight /></>, "text")}
          </div>
          <RegionMap s={s} groups={groups.filter((g) => enabled(s, g))} go={go} />
        </section>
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
        {join()}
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
        {!groups.some((g) => enabled(s, g) && g.photo === t.slug) && (
          <span className="iq-soon">Guruh hali ochilmagan</span>
        )}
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
        {wish && (
          <button className={wished.includes(t.slug) ? "soft" : "blue"} disabled={busy} onClick={() => wish(t.slug)}>
            {wished.includes(t.slug) ? "Tanlandi ✓" : "Shu yo‘nalishni tanlash"}
          </button>
        )}
        {s.open && role !== "bola" && (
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
        <div className="head">
          <h2>To‘garaklar</h2>
          {link("xarita", <><MapPin size={18} /> Xaritada ko‘rish</>, "soft")}
          {s.open && role !== "bola" && <button className="blue" onClick={() => apply()}>Ariza berish <ArrowRight /></button>}
        </div>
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
        {s.open && role !== "bola" && (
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
          {link("xarita/" + g.id, "Xaritada ko‘rish", "text")}{" "}
          <a
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(
                Number.isFinite(g.lat)
                  ? g.lat + "," + g.lng
                  : g.town + " " + g.street + " " + g.address + " Uzbekistan",
              )
            }
          >
            Yo‘l ko‘rsatish ↗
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
            {g.equipment && <>Jihozlar · {g.equipment}</>}
            <br />
            {g.access ? "Pandus mavjud" : "Kirish zinali"}
          </p>
          <b>Oila to‘lovi 0 so‘m · {free(s, g)} ta bo‘sh o‘rin</b>
          <div className="row">
            {wish ? (
              <button className={wished.includes(g.id) ? "soft" : "blue"} disabled={busy} onClick={() => wish(g.id)}>
                {wished.includes(g.id) ? "Tanlandi ✓" : "Tanlash"}
              </button>
            ) : role !== "bola" && (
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
            )}
            {link("togaraklar", "Katalogga qaytish")}
          </div>
        </div>
      </div>
    );
  }
  function login() {
    return (
      <Login
        key={target === "admin" ? "admin" : id || "doors"}
        {...{ s, busy, run, go, link, tel, Tel, otp, Otp, pin, Pin }}
        admin={target === "admin"}
        kind={id || (target === "ariza" ? "oila" : kinds[target] ? target : "")}
      />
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
        readOnly={!!a.youth && ["first", "last", "birth"].includes(k)}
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
              <summary>Rozilik matnini o‘qish</summary>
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
            {role !== "ish" && (
              <>
                <label>
                  <input type="checkbox" checked={!!a.photoOk} onChange={() => setA("photoOk")(!a.photoOk)} />
                  Farzandim dars oxiridagi guruh rasmiga tushishi mumkin (ixtiyoriy)
                </label>
                <label>
                  <input type="checkbox" checked={!!a.share} onChange={() => setA("share")(!a.share)} />
                  Homiy farzandimning ismi va natijasini ko‘rishi mumkin (ixtiyoriy)
                </label>
              </>
            )}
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
    <p className="consent" translate="no">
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
    const applications = (
      <>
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
      </>
    );
    const pledges = (
      <>
        {["homiy", "moliya", "oila"].includes(role) && (
          <>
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
      </>
    );
    const extra = (
      <>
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
        {pledges}
      </>
    );
    const frame = { s, run, busy, tab, Tab, request, go };
    const panels = {
      admin: () => <Admin {...frame} {...{ open, xlsx, stamp, link }} />,
      sayt: () => <Admin {...frame} {...{ open, xlsx, stamp }} site />,
      ustoz: () => <CoachPanel {...frame} />,
      homiy: () => <SponsorPanel {...frame} link={link} pledges={pledges} />,
      bola: () => <KidPanel {...frame} />,
      oila: () => <ParentPanel {...frame} applications={applications} extra={extra} applyFor={applyFor} />,
    };
    const titles = {
      admin: "Super admin paneli",
      sayt: "Sayt admini paneli",
      ustoz: "Trener paneli",
      homiy: "Homiy paneli",
      bola: "O‘quvchi paneli",
      oila: "Ota-ona paneli",
    };
    return (
      <>
        <DemoBar s={s} busy={busy} run={run} />
        <section className={panels[role] ? "cab-top slim" : "cab-top"}>
          <AvatarEditor s={s} busy={busy} run={run} title={<h2>{titles[role] || roles[role] + " kabineti"}</h2>} />
          <button className="soft" onClick={() => run("logout")}>
            Chiqish <LogOut />
          </button>
        </section>
        {panels[role] ? panels[role]() : (
        <>
        <Guide role={role} />
        {role === "panel" && <Reports s={s} xlsx={xlsx} />}
        {role === "panel" && <Control s={s} run={run} busy={busy} />}
        {applications}
        {extra}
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
        <OwnPassword s={s} busy={busy} run={run} />
        </>
        )}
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
      <span className="party-name" translate="no" aria-hidden="true">
        Yangi
        <br />
        Özbekiston
        <br />
        partiyasi
      </span>
    </>
  );
  const open_ = groups.filter((g) => enabled(s, g));
  const body = () => {
    switch (page) {
      case "":
        return home();
      case "togaraklar":
        return catalog();
      case "mavzu":
        return subject(topics.find((t) => t.slug === id));
      case "xarita":
        return (
          <>
            <h2>To‘garaklar xaritasi</h2>
            <ClubMap s={s} groups={open_} go={go} wish={wish} wished={wished} focus={id} />
          </>
        );
      case "test":
        return (
          <CareerTest
            s={s} given={given} go={go} wish={wish} wished={wished}
            keep={(v) => { Given(v); save("test", v); }}
            done={(r) => chooses && run("wish", "wish", { test: r.top, wishes: wished })}
          />
        );
      case "guruh":
        return detail(get(id));
      case "riz":
        return (
          <>
            <Showcase s={s} run={run} busy={busy} request={request} />
            <Vault s={s} request={request} link={link} run={run} />
          </>
        );
      case "royxat":
        return (
          <Register {...{ s, run, busy, go, link, otp, Otp, pin, Pin }} extra={{ test: given ? outcome(given).top : [], wishes: [] }} kind={id || ""} key={id || "who"} />
        );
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
                {phone ? <Avatar user={s.user} size={32} /> : <UserRound size={19} />}
                {phone ? <span className="cab-word">Kabinet</span> : "Kirish"}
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
      <VisitBar s={s} run={run} busy={busy} />
      <main key={route} className={"wrap " + (page ? "inside" : "")}>
        {page && (
          <button
            className="text back"
            onClick={() =>
              go(["guruh", "mavzu"].includes(page) ? "togaraklar" : page === "xarita" && id ? "guruh/" + id : "")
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
