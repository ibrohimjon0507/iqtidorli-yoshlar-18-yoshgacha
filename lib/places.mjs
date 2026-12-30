// Where a club stands on the map. The administrator marks the exact spot;
// until then the centre of its district or region is shown as approximate.
const centers = [
  [41.044, 69.36], [41.311, 69.28], [40.783, 72.344], [39.768, 64.456], [40.386, 71.787],
  [40.116, 67.842], [41.001, 71.668], [40.084, 65.379], [38.861, 65.785], [42.461, 59.617],
  [39.654, 66.96], [40.489, 68.784], [37.224, 67.278], [41.55, 60.633],
];
const districts = {
  qibray: [41.39, 69.465], yunusobod: [41.365, 69.29], chilonzor: [41.274, 69.204], "mirzo ulugbek": [41.325, 69.335],
  yakkasaroy: [41.283, 69.25], shayxontohur: [41.326, 69.235], olmazor: [41.35, 69.217], sergeli: [41.222, 69.22],
  uchtepa: [41.29, 69.17], yashnobod: [41.3, 69.33], mirobod: [41.285, 69.28], bektemir: [41.21, 69.335],
  asaka: [40.6415, 72.2387], gijduvon: [40.1, 64.683], quva: [40.522, 72.073], zomin: [39.96, 68.396],
  chust: [41.003, 71.237], karmana: [40.133, 65.362], kitob: [39.12, 66.88], nukus: [42.461, 59.617],
  urgut: [39.402, 67.243], guliston: [40.489, 68.784], denov: [38.267, 67.899], xiva: [41.378, 60.364],
};
export const inside = (lat, lng) =>
  Number.isFinite(lat) && Number.isFinite(lng) && lat >= 37 && lat <= 45.7 && lng >= 55.9 && lng <= 73.2;
const key = (town) => String(town || "").toLowerCase().replace(/[‘’ʻʼ'`]/g, "").replace(/ (tumani|shahri)$/, "").trim();
export const center = (r, town) => districts[key(town)] || centers[r] || [41.3, 64.6];
export function place(g) {
  if (inside(g.lat, g.lng)) return { lat: g.lat, lng: g.lng, exact: true };
  const [lat, lng] = center(g.r, g.town);
  return { lat, lng, exact: false };
}
export function km(a, b) {
  const q = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * q) / 2) ** 2 +
    Math.cos(a.lat * q) * Math.cos(b.lat * q) * Math.sin(((b.lng - a.lng) * q) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
