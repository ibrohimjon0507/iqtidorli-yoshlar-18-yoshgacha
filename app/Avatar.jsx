"use client";
import { useRef, useState } from "react";
import { Camera, Trash2, UserRound } from "lucide-react";
const initials = (name) =>
  (name || "").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join("");
export function Avatar({ user, size = 34 }) {
  return (
    <span className="iq-avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} translate="no">
      {user?.avatar ? (
        <img src={user.avatar} alt="" />
      ) : initials(user?.name) ? (
        <span aria-hidden="true">{initials(user.name)}</span>
      ) : (
        <UserRound size={size * 0.55} />
      )}
    </span>
  );
}
// Crops the middle square and redraws it, which also drops location data.
async function shrink(file) {
  const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(photo.width, photo.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 256, 256);
  c.imageSmoothingQuality = "high";
  // Portrait photos keep a little more of the top, where the face usually is.
  const top = photo.height > photo.width ? (photo.height - side) * 0.3 : 0;
  c.drawImage(photo, (photo.width - side) / 2, top, side, side, 0, 0, 256, 256);
  photo.close();
  for (const quality of [0.86, 0.7, 0.5]) {
    const out = canvas.toDataURL("image/jpeg", quality);
    if (out.length < 55000) return out;
  }
  throw Error();
}
export function AvatarEditor({ s, run, busy, title }) {
  const input = useRef(),
    [error, set] = useState("");
  return (
    <div className="iq-me">
      <button
        type="button"
        className="iq-pic"
        disabled={busy}
        aria-label="Profil rasmini tanlash"
        onClick={() => input.current.click()}
      >
        <Avatar user={s.user} size={s.user?.role === "admin" ? 60 : 84} />
        <i><Camera size={17} /></i>
      </button>
      <div>
        {title}
        {s.user?.name && <p className="iq-name" translate="no">{s.user.name}</p>}
        <div className="row">
          <button type="button" className="text" disabled={busy} onClick={() => input.current.click()}>
            {s.user?.avatar ? "Rasmni almashtirish" : "Rasm qo‘yish"}
          </button>
          {s.user?.avatar && (
            <button type="button" className="text" disabled={busy} onClick={() => run("avatar", "avatar", { image: null })}>
              <Trash2 size={16} /> O‘chirish
            </button>
          )}
        </div>
        <small>{error ||
          (s.demo
            ? "Namuna: rasmni shu loginni bilganlar ko‘radi."
            : "Rasmingizni faqat o‘zingiz ko‘rasiz.")}</small>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files[0];
          e.target.value = "";
          if (!file) return;
          set("");
          let image;
          try {
            image = await shrink(file);
          } catch {
            return set("Bu rasm ochilmadi. JPG yoki PNG tanlang.");
          }
          await run("avatar", "avatar", { image });
        }}
      />
    </div>
  );
}
