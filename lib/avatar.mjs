// Profile pictures: small JPEGs made in the browser, readable only by their owner.
import { check } from "./engine.mjs";
export const LIMIT = 60000;
export async function saveAvatar(tx, login, image) {
  if (image === null) return tx`delete from iq_avatars where login=${login}`;
  const data = typeof image === "string" && image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/)?.[1];
  const bytes = data && image.length <= LIMIT ? Buffer.from(data, "base64") : null;
  check(bytes?.[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff, "Rasm formati mos emas");
  await tx`insert into iq_avatars(login,image) values(${login},${image}) on conflict(login) do update set image=excluded.image`;
}
export const readAvatar = async (tx, login) =>
  (await tx`select image from iq_avatars where login=${login}`)[0]?.image;
