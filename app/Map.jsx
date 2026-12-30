"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, LocateFixed, Map as MapIcon, MapPin } from "lucide-react";
import { days, dirs, free, regions } from "../lib/engine.mjs";
import { RegionMap } from "./Regions";
import { center, km, place } from "../lib/places.mjs";
const country = [[37.6, 57], [44.6, 72.6]];
async function start(box, options) {
  const L = (await import("leaflet")).default;
  if (!box.isConnected || box._leaflet_id) return null;
  const map = L.map(box, { maxBounds: [[33, 48], [49, 81]], minZoom: 5, zoomSnap: 0.5, scrollWheelZoom: false, ...options });
  // The wheel scrolls the page until the map is clicked.
  map.on("click focus", () => map.scrollWheelZoom.enable());
  map.on("mouseout", () => map.scrollWheelZoom.disable());
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
  }).addTo(map);
  map.attributionControl.setPrefix("");
  return { L, map };
}
export function ClubMap({ s, groups, go, wish, wished, focus }) {
  const [street, turn] = useState(!!focus);
  const [d, setD] = useState(""),
    [years, setYears] = useState(""),
    [me, locate] = useState(null),
    [note, say] = useState(""),
    [now, pick] = useState(focus || ""),
    [ready, mark] = useState(0);
  const box = useRef(), live = useRef(null), layer = useRef(null), dot = useRef(null), rows = useRef({});
  const list = useMemo(() => {
    const x = groups
      .filter((g) => (d === "" || g.d === +d) && (!years || (g.min <= +years && g.max >= +years)))
      .map((g) => ({ g, at: place(g) }))
      .map((v) => ({ ...v, far: me ? km(me, v.at) : null }));
    return me ? x.sort((a, b) => a.far - b.far) : x;
  }, [groups, d, years, me]);
  const signature = list.map((x) => x.g.id + x.at.lat + x.at.lng).sort().join();
  useEffect(() => {
    if (!street) return;
    let gone = false, map;
    start(box.current, {}).then((x) => {
      if (!x) return;
      map = x.map;
      if (gone) return map.remove();
      live.current = x;
      map.fitBounds(country);
      mark((n) => n + 1);
    });
    return () => {
      gone = true;
      live.current = layer.current = dot.current = null;
      map?.remove();
    };
  }, [street]);
  // One pin per place; clubs under the same roof share it.
  useEffect(() => {
    const x = live.current;
    if (!x) return;
    layer.current?.remove();
    const spots = {};
    for (const v of list) (spots[v.at.lat.toFixed(4) + "," + v.at.lng.toFixed(4)] ??= []).push(v);
    layer.current = x.L.featureGroup(
      Object.values(spots).map((v) => {
        const node = document.createElement("div");
        node.className = "pin d" + v[0].g.d;
        const img = document.createElement("img");
        img.src = "/topics/" + v[0].g.photo + ".jpg";
        img.alt = "";
        node.append(img);
        if (v.length > 1) {
          const b = document.createElement("b");
          b.textContent = v.length;
          node.append(b);
        }
        return x.L.marker([v[0].at.lat, v[0].at.lng], {
          icon: x.L.divIcon({ className: "", html: node, iconSize: [52, 60], iconAnchor: [26, 60] }),
          title: v.map((y) => y.g.name).join(", "),
          alt: v.map((y) => y.g.name).join(", "),
        }).on("click", () => {
          pick(v[0].g.id);
          rows.current[v[0].g.id]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
      }),
    ).addTo(x.map);
    const target = list.find((v) => v.g.id === focus);
    if (target) x.map.setView([target.at.lat, target.at.lng], 14);
    else if (me && list.length) x.map.fitBounds(x.L.latLngBounds([[me.lat, me.lng], ...list.slice(0, 3).map((v) => [v.at.lat, v.at.lng])]), { padding: [60, 60], maxZoom: 14 });
    else if (list.length) x.map.fitBounds(layer.current.getBounds(), { padding: [60, 60], maxZoom: 12 });
    else x.map.fitBounds(country);
  }, [ready, signature, me]);
  useEffect(() => {
    const x = live.current;
    if (!x || !me) return;
    dot.current?.remove();
    dot.current = x.L.circleMarker([me.lat, me.lng], { radius: 9, weight: 4, color: "#fff", fillColor: "#ff6a2b", fillOpacity: 1 }).addTo(x.map);
  }, [me, ready]);
  const show = (v) => {
    pick(v.g.id);
    live.current?.map.flyTo([v.at.lat, v.at.lng], Math.max(13, live.current.map.getZoom()), { duration: 0.7 });
    if (window.innerWidth < 900) box.current.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const near = () => {
    turn(true);
    if (!navigator.geolocation) return say("Brauzeringiz joylashuvni aniqlay olmaydi.");
    say("Joylashuv aniqlanmoqda…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        say("");
        locate({ lat: p.coords.latitude, lng: p.coords.longitude });
      },
      () => say("Joylashuvga ruxsat berilmadi. Ro‘yxatdan tanlang."),
      { timeout: 10000, maximumAge: 300000 },
    );
  };
  return (
    <section className="club-map">
      <div className="map-kind" role="group" aria-label="Xarita turi">
        <button type="button" aria-pressed={!street} onClick={() => turn(false)}><MapIcon size={19} /> Viloyatlar</button>
        <button type="button" aria-pressed={street} onClick={() => turn(true)}><MapPin size={19} /> Aniq manzil</button>
      </div>
      <div className="map-tools">
        <div className="map-dirs" role="group" aria-label="Yo‘nalish">
          {[["", "Hammasi"], ...dirs.map((x, i) => [String(i), x])].map(([k, x]) => (
            <button key={k} type="button" className={k && "d" + k} aria-pressed={d === k} onClick={() => setD(k)}>{x}</button>
          ))}
        </div>
        <label>
          Bolaning yoshi
          <select value={years} onChange={(e) => setYears(e.target.value)}>
            <option value="">Farqi yo‘q</option>
            {Array.from({ length: 14 }, (_, i) => <option key={i} value={i + 5}>{i + 5}</option>)}
          </select>
        </label>
        <button type="button" className="blue" onClick={near}><LocateFixed size={19} /> Menga yaqinlari</button>
      </div>
      {note && <p className="map-note" role="status">{note}</p>}
      {!street && <RegionMap s={s} groups={list.map((v) => v.g)} go={go} />}
      {street && <div className="map-split">
        <div className="map-box" ref={box} translate="no" aria-label="To‘garaklar xaritasi" />
        <ul className="map-list">
          {list.map((v) => {
            const { g } = v;
            const on = now === g.id;
            return (
              <li key={g.id} ref={(e) => { rows.current[g.id] = e; }} className={on ? "on" : ""}>
                <button type="button" aria-expanded={on} onClick={() => show(v)}>
                  <img src={"/topics/" + g.photo + ".jpg"} alt="" loading="lazy" />
                  <span>
                    <b>{g.name}</b>
                    <small>{g.town}, {regions[g.r]}</small>
                    <small>{g.min}–{g.max} yosh, {free(s, g) ? free(s, g) + " bo‘sh joy" : "joy kutiladi"}</small>
                  </span>
                  {v.far !== null && <em>{v.at.exact ? "" : "~"}{v.far < 10 ? v.far.toFixed(1) : Math.round(v.far)} km</em>}
                </button>
                {on && (
                  <div>
                    <p>{g.center}, {g.street}, {g.address}<br />{days.filter((x) => g.days.includes(x)).join(", ")}, {g.time}</p>
                    {!v.at.exact && <small>Xaritadagi joy taxminiy, tuman markazi ko‘rsatilgan.</small>}
                    <div className="row">
                      {wish && (
                        <button type="button" className={wished.includes(g.id) ? "soft" : "blue"} onClick={() => wish(g.id)}>
                          {wished.includes(g.id) ? "Tanlandi ✓" : "Tanlash"}
                        </button>
                      )}
                      <button type="button" className={wish ? "soft" : "blue"} onClick={() => go("guruh/" + g.id)}>Batafsil <ArrowRight size={17} /></button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
          {!list.length && (
            <li className="map-empty">
              <MapPin size={30} />
              <b>{groups.length ? "Bunday to‘garak topilmadi" : "Hozircha ochiq guruh yo‘q"}</b>
              <p>{groups.length ? "Yo‘nalish yoki yoshni o‘zgartirib ko‘ring." : "Guruh ochilishi bilan shu xaritada ko‘rinadi. Ungacha testdan o‘tib, mos yo‘nalishni bilib oling."}</p>
              {!groups.length && <button type="button" className="blue" onClick={() => go("test")}>Kasb testidan o‘tish</button>}
            </li>
          )}
        </ul>
      </div>}
    </section>
  );
}
// Administrator: click the map to put the club on its exact spot.
export function PlacePick({ g, r, town }) {
  const [at, set] = useState(Number.isFinite(g.lat) ? { lat: g.lat, lng: g.lng } : null);
  const box = useRef(), live = useRef(null), pin = useRef(null);
  const [ready, mark] = useState(0);
  useEffect(() => {
    let gone = false, map;
    start(box.current, {}).then((x) => {
      if (!x) return;
      map = x.map;
      if (gone) return map.remove();
      live.current = x;
      if (at) map.setView([at.lat, at.lng], 15);
      else map.fitBounds(country);
      map.on("click", (e) => set({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }));
      mark(1);
    });
    return () => {
      gone = true;
      live.current = null;
      map?.remove();
    };
  }, []);
  useEffect(() => {
    if (live.current && !at && r !== "") live.current.map.setView(center(+r, town), 12);
  }, [r, town, ready]);
  useEffect(() => {
    const x = live.current;
    if (!x) return;
    pin.current?.remove();
    if (at) pin.current = x.L.circleMarker([at.lat, at.lng], { radius: 11, weight: 5, color: "#fff", fillColor: "#185abd", fillOpacity: 1 }).addTo(x.map);
  }, [at, ready]);
  return (
    <fieldset className="place-pick">
      <legend>Xaritadagi joyi</legend>
      <p>
        {at ? "Joy belgilandi. O‘zgartirish uchun boshqa nuqtani bosing." : "Xaritani kattalashtirib, bino ustiga bosing. Belgilamasangiz, tuman markazi ko‘rsatiladi."}{" "}
        {at && <button type="button" className="text" onClick={() => set(null)}>Belgini olib tashlash</button>}
      </p>
      <div className="map-box" ref={box} translate="no" aria-label="Joyni belgilash xaritasi" />
      <input type="hidden" name="lat" value={at?.lat ?? ""} />
      <input type="hidden" name="lng" value={at?.lng ?? ""} />
    </fieldset>
  );
}
