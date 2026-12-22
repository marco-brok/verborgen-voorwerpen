// Scene registry — the order here is the level order in the menu.
// Adding a scene changes no past daily puzzle: a scene's own `since` decides its first daily (see js/daily.js).
export const SCENES = ['keuken', 'zolder', 'strand', 'studeerkamer', 'kas', 'kerstkamer', 'markt', 'werkplaats', 'speelgoedwinkel', 'station',
  'camping', 'piratenschip', 'bakkerij', 'koraalrif', 'slaapkamer', 'kermis', 'boerderij', 'museum', 'ridderzaal', 'ruimteschip'];
// The menu shows these first, under "Nieuw". Emptying the list puts them back in line.
export const FRESH = ['camping', 'piratenschip', 'bakkerij', 'koraalrif', 'slaapkamer', 'kermis', 'boerderij', 'museum', 'ridderzaal', 'ruimteschip'];
// What the menu and the daily puzzle need to know before a room itself is loaded (each file draws thousands of
// shapes; twenty at once would hold up a cheap tablet for seconds). Written by `node tools/check-scenes.mjs --write`.
export const ROOMS = {
  keuken: { title: 'De Keuken', color: '#f4c27a' },
  zolder: { title: 'De Zolder', color: '#c8963e' },
  strand: { title: 'Het Strand', color: '#7fd6cb' },
  studeerkamer: { title: 'De Studeerkamer', color: '#2f5a46' },
  kas: { title: 'De Kas', color: '#7fb069', since: '2026-12-23' },
  kerstkamer: { title: 'De Kerstkamer', color: '#a8232e', since: '2026-12-23' },
  markt: { title: 'De Markt', color: '#f2b632', since: '2026-12-23' },
  werkplaats: { title: 'De Werkplaats', color: '#e0702b', since: '2026-12-23' },
  speelgoedwinkel: { title: 'De Speelgoedwinkel', color: '#cf4a36', since: '2026-12-26' },
  station: { title: 'Het Station', color: '#3c7359', since: '2026-12-26' },
  camping: { title: 'De Camping', color: '#e8843a', since: '2027-01-02' },
  piratenschip: { title: 'Het Piratenschip', color: '#2f8f90', since: '2027-01-02' },
  bakkerij: { title: 'De Bakkerij', color: '#d99a52', since: '2027-01-02' },
  koraalrif: { title: 'Het Koraalrif', color: '#2fc0c4', since: '2027-01-02' },
  slaapkamer: { title: 'De Kinderkamer', color: '#7ec3e6', since: '2027-01-02' },
  kermis: { title: 'De Kermis', color: '#c4473c', since: '2027-01-02' },
  boerderij: { title: 'De Boerderij', color: '#b4553c', since: '2027-01-02' },
  museum: { title: 'Het Museum', color: '#4f7a6a', since: '2027-01-02' },
  ridderzaal: { title: 'Het Kasteel', color: '#8c2f3f', since: '2027-01-02' },
  ruimteschip: { title: 'Het Ruimteschip', color: '#3f8494', since: '2027-01-02' },
};
