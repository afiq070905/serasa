// CONTOH: tabel kecil kode pos → koordinat. Ganti dengan API / data kode pos asli.
const postcodes = {
  "29467": { name: "Kabil", lat: 1.12, lng: 104.12 },
};

export function lookupPostcode(code) {
  const hit = postcodes[code];
  return {
    code,
    name: hit ? hit.name : code,
    label: hit ? hit.name + " " + code : "Kode pos " + code,
    lat: hit ? hit.lat : null,
    lng: hit ? hit.lng : null,
  };
}

// Jarak garis lurus (Haversine), dalam km. null jika koordinat belum ada.
export function distanceKm(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function formatKm(km) {
  return km < 10 ? km.toFixed(1) : String(Math.round(km));
}