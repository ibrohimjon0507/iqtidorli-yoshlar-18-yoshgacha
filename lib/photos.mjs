// One picture per lesson. Parents of that group look at it to confirm attendance.
// Pictures are never public, are deleted after 14 days and carry no location data.
import { randomUUID } from "node:crypto";
import { active, check, fixable, today } from "./engine.mjs";
export const PHOTO_LIMIT = 700000;
export const recent = (x) => x.at > Date.now() - 14 * 86400000;
export async function savePhoto(tx, s, u, { group, date, image, sure }) {
  check(u.role === "ustoz" && u.groups?.includes(group), "Ruxsat yo‘q");
  check(typeof date === "string" && fixable(date) && date <= today(), "Rasm so‘nggi 7 kundagi dars uchun qo‘yiladi");
  const kids = s.apps.filter((a) => a.group === group && active(a));
  check(kids.some((a) => a.roll.some((x) => x.date === date)), "Avval davomatni saqlang");
  check(kids.every((a) => a.photoOk) || sure === true, "Ruxsati yo‘q bolalar rasmda yo‘qligini tasdiqlang");
  const data = typeof image === "string" && image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/)?.[1];
  const bytes = data && image.length < PHOTO_LIMIT ? Buffer.from(data, "base64") : null;
  check(bytes?.[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff, "Rasm formati mos emas");
  const old = (s.photos || []).filter((x) => x.group === group && x.date === date).map((x) => x.id);
  if (old.length) await tx`delete from iq_photos where id in ${tx(old)}`;
  await tx`delete from iq_photos where at<now()-interval '14 days'`;
  const id = randomUUID();
  await tx`insert into iq_photos(id,demo,image) values(${id},${!!u.demo},${image})`;
  s.photos = [{ id, group, date, at: Date.now() }, ...(s.photos || []).filter((x) => recent(x) && !old.includes(x.id))];
  s.audit.push({ op: "photo", id, role: u.role, actor: u.actor, at: Date.now() });
}
export async function dropPhoto(tx, s, u, id) {
  const x = (s.photos || []).find((y) => y.id === id);
  check(x && (u.role === "admin" || (u.role === "ustoz" && u.groups?.includes(x.group))), "Ruxsat yo‘q");
  await tx`delete from iq_photos where id=${id}`;
  s.photos = s.photos.filter((y) => y !== x);
  s.audit.push({ op: "dropPhoto", id, role: u.role, actor: u.actor, at: Date.now() });
}
// "photos" is the list already filtered for this person.
export async function readPhoto(tx, photos, u, id) {
  check((photos || []).some((x) => x.id === id), "Rasm topilmadi");
  const [row] = await tx`select image from iq_photos where id=${id} and demo=${!!u.demo}`;
  check(row, "Rasm topilmadi");
  return row.image;
}
