"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Hourglass, ImageUp, Trash2 } from "lucide-react";
import { fixable } from "../lib/engine.mjs";
import { marks } from "../lib/reports.mjs";
const cache = new Map();
export function LessonPhoto({ x, request }) {
  const [src, set] = useState(x.src || cache.get(x.id)),
    [failed, fail] = useState(false);
  useEffect(() => {
    if (src) return;
    let live = true;
    request({ op: "seePhoto", id: x.id }).then(
      (r) => {
        cache.set(x.id, r.image);
        if (live) set(r.image);
      },
      () => live && fail(true),
    );
    return () => { live = false; };
  }, [x.id]);
  if (failed) return <p className="photo-off">Rasm o‘chirilgan yoki ochilmadi.</p>;
  if (!src) return <p className="photo-off">Rasm ochilmoqda…</p>;
  return <img className="lesson-photo" src={src} alt="Dars yakunidagi guruh rasmi" />;
}
async function shrink(file) {
  const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (const [side, quality] of [[1400, 0.78], [1200, 0.7], [1000, 0.6], [800, 0.55]]) {
    const k = Math.min(1, side / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(photo.width * k);
    canvas.height = Math.round(photo.height * k);
    canvas.getContext("2d").drawImage(photo, 0, 0, canvas.width, canvas.height);
    const out = canvas.toDataURL("image/jpeg", quality);
    if (out.length < 650000) return out;
  }
  throw Error();
}
// Coach, second step: a picture of everyone, then parents confirm.
export function PhotoStep({ s, g, list, date, run, busy, request }) {
  const camera = useRef(),
    gallery = useRef(),
    [sure, agree] = useState(false),
    [error, fail] = useState("");
  const rows = list.map((a) => a.roll.find((x) => x.date === date)).filter(Boolean);
  const came = rows.filter((x) => x.mark === marks[0]);
  if (!rows.length || !fixable(date))
    return (
      <div className="box photo-step off">
        <h3><Camera /> Guruh rasmi</h3>
        <p>Avval davomatni saqlang, keyin hammani bitta rasmga oling.</p>
      </div>
    );
  const photo = (s.photos || []).find((x) => x.group === g.id && x.date === date);
  const hidden = list.filter((a) => !a.photoOk);
  const need = hidden.length > 0 && !sure;
  const send = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    fail("");
    let image;
    try {
      image = await shrink(file);
    } catch {
      return fail("Bu rasm ochilmadi. JPG yoki PNG tanlang.");
    }
    await run("photo", g.id, { group: g.id, date, image, sure });
  };
  const yes = came.filter((x) => x.proof === "yes" || x.proof === "checked").length;
  return (
    <div className="box photo-step">
      <div className="head">
        <h3><Camera /> Guruh rasmi</h3>
        <span className={"proof " + (yes === came.length ? "yes" : "wait")}>
          {yes === came.length ? "Hamma tasdiqlangan" : <><Hourglass size={15} /> <span>Ota-ona tasdig‘i:</span> {yes} / {came.length}</>}
        </span>
      </div>
      {photo ? (
        <LessonPhoto key={photo.id} x={photo} request={request} />
      ) : (
        <p>Dars oxirida kelganlarni bitta rasmga oling. Ota-ona farzandini rasmda ko‘rib, davomatni tasdiqlaydi.</p>
      )}
      {hidden.length > 0 && (
        <div className="iq-note">
          <b>Rasmga tushishiga ruxsat yo‘q:</b>{" "}
          <span translate="no">{hidden.map((a) => a.first + " " + a.last).join(", ")}</span>
          <label className="iq-check">
            <input type="checkbox" checked={sure} onChange={(e) => agree(e.target.checked)} />
            Bu bolalar rasmda yo‘q
          </label>
        </div>
      )}
      {error && <p className="iq-warn" role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="blue" disabled={busy || need} onClick={() => camera.current.click()}>
          <Camera size={18} /> {photo ? "Qayta olish" : "Rasmga olish"}
        </button>
        <button type="button" className="soft" disabled={busy || need} onClick={() => gallery.current.click()}>
          <ImageUp size={18} /> Galereyadan
        </button>
        {photo && (
          <button type="button" className="soft" aria-label="Rasmni o‘chirish" disabled={busy} onClick={() => confirm("Rasm o‘chirilsinmi?") && run("dropPhoto", photo.id, {})}>
            <Trash2 size={17} />
          </button>
        )}
      </div>
      <small>Rasmni faqat shu guruh ota-onalari, siz va super admin ko‘radi. 14 kundan keyin o‘zi o‘chadi.</small>
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={send} />
      <input ref={gallery} type="file" accept="image/*" hidden onChange={send} />
    </div>
  );
}
