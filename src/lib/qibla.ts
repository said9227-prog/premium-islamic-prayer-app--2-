export const KAABA = { lat: 21.422487, lng: 39.826206 };
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export function qiblaBearing(lat: number, lng: number): number {
  const dLng = (KAABA.lng - lng) * D2R;
  const la1 = lat * D2R, la2 = KAABA.lat * D2R;
  const y = Math.sin(dLng);
  const x = Math.cos(la1) * Math.tan(la2) - Math.sin(la1) * Math.cos(dLng);
  return (Math.atan2(y, x) * R2D + 360) % 360;
}

export function distanceKm(lat: number, lng: number): number {
  const R = 6371;
  const dLa = (KAABA.lat - lat) * D2R;
  const dLn = (KAABA.lng - lng) * D2R;
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(lat * D2R) * Math.cos(KAABA.lat * D2R) * Math.sin(dLn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function compassPoint(deg: number, ar: boolean): string {
  const ptsAr = ["الشمال","شمال شرق","الشرق","جنوب شرق","الجنوب","جنوب غرب","الغرب","شمال غرب"];
  const ptsEn = ["N","NE","E","SE","S","SW","W","NW"];
  const i = Math.round(deg / 45) % 8;
  return ar ? ptsAr[i] : ptsEn[i];
}
