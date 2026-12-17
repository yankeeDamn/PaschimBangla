import geo from "@/data/west-bengal.geo.json";
import { districtSeed } from "@/data/districts";
type Point = [number, number];
type Ring = number[][];
export const project = ([lon, lat]: number[]): Point => [(lon - 85.15) * 90, (27.65 - lat) * 100];
export function unproject(x: number, y: number) {
  return { longitude: x / 90 + 85.15, latitude: 27.65 - y / 100 };
}
export function districtContains(key: string, longitude: number, latitude: number) {
  const feature = geo.features.find((f) => f.properties.district === key);
  if (!feature) return false;
  const { type, coordinates } = feature.geometry;
  const polygons = (type === "Polygon" ? [coordinates] : coordinates) as Ring[][];
  return polygons.some(
    ([outer, ...holes]) =>
      inside(longitude, latitude, outer) &&
      !holes.some((hole) => inside(longitude, latitude, hole)),
  );
}
function inside(x: number, y: number, ring: Ring) {
  let yes = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) yes = !yes;
  }
  return yes;
}
function labelPoint(ring: Point[]): Point {
  const xs = ring.map((p) => p[0]),
    ys = ring.map((p) => p[1]);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys);
  let best = ring[0],
    bestDistance = -1;
  for (let i = 1; i < 12; i++)
    for (let j = 1; j < 12; j++) {
      const x = left + ((right - left) * i) / 12,
        y = top + ((bottom - top) * j) / 12;
      if (!inside(x, y, ring)) continue;
      let nearest = Infinity;
      for (let k = 1; k < ring.length; k++) {
        const [a, b] = ring[k - 1],
          [c, d] = ring[k];
        const dx = c - a,
          dy = d - b;
        const t = Math.max(
          0,
          Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)),
        );
        nearest = Math.min(nearest, (x - a - t * dx) ** 2 + (y - b - t * dy) ** 2);
      }
      if (nearest > bestDistance) {
        best = [x, y];
        bestDistance = nearest;
      }
    }
  return best;
}
export const mapShapes = geo.features.map((f) => {
  const key = f.properties.district;
  const polygons = (
    f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates
  ) as Ring[][];
  const projected = polygons.map((poly) => poly.map((ring) => ring.map(project)));
  const all = projected.flat(2);
  const primary = projected.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];
  const xs = all.map((p) => p[0]),
    ys = all.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  const path = projected
    .map((poly) =>
      poly
        .map(
          (ring) => "M" + ring.map((p) => p[0].toFixed(2) + "," + p[1].toFixed(2)).join("L") + "Z",
        )
        .join(""),
    )
    .join("");
  return {
    key,
    name: districtSeed.find((d) => d.geojson_key === key)!.name,
    path,
    label: labelPoint(primary),
    x,
    y,
    w,
    h,
  };
});
