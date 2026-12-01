/* PSP Awareness – prototyp 1:1 z kanwy. Czysty JS, bez zależności, działa offline. */
'use strict';

// ---------- narzędzia ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const START = Date.now();
const BASE = 15 * 3600 + 12 * 60; // zegar symulacji startuje 15:12
const simS = () => BASE + Math.floor((Date.now() - START) / 1000);
const hhmm = (t) => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
const mmss = (t) => { const a = Math.max(0, Math.round(t)); return Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); };
const mm2 = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
const store = {
  get(k, d) { try { const v = localStorage.getItem('psp-proto:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('psp-proto:' + k, JSON.stringify(v)); } catch (e) { /* tryb prywatny */ } }
};

// ---------- ikony (Lucide, stroke) ----------
const ic = (p, s = 22, extra = '') => `<svg class="ico" viewBox="0 0 24 24" style="width:${s}px;height:${s}px${extra}" aria-hidden="true">${p}</svg>`;
const P = {
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  locate: '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  north: '<polygon points="12 2 19 21 12 17 5 21 12 2"/>',
  map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  wifioff: '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  heli: '<path d="M3 5h18"/><path d="M12 5v3"/><path d="M5 12a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M8 16l-1 3h10l-1-3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  pkg: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  cam: '<path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  flip: '<path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M9 13a3 3 0 0 1 5-2.2"/><path d="M15 13a3 3 0 0 1-5 2.2"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  doc: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M10 2h4"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68 1.65 1.65 0 0 0 10 3.17V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};
const LOGO = '<svg viewBox="98 90 35 46" style="width:24px;height:31px" fill="none" aria-hidden="true"><path d="m 107.29689,127.81214 4.54214,-2.62241 m 16.80259,-10.878 2.73117,3.74296 m -11.65894,1.34317 -2.92304,2.14468 2.57948,3.78902 m -4.868,-20.09655 5.15171,7.302 m -19.863845,-14.871528 14.864615,7.628828 11.52112,-5.836928 m -19.10891,15.465388 4.78317,-2.62916 m -4.71982,-3.8012 v 6.52538 l 3.46544,2.00078 1.43214,-0.82685 v -3.77141 l -1.32927,-2.30237 z m 23.93475,-1.91579 -11.42246,5.90705 v 7.00054 l 11.43526,-5.79682 -0.0317,-7.12724 -4.81485,-7.127238 -14.98304,-7.50736 -11.530287,5.73347 -0.04208,26.164888 7.264347,3.54778 v -7.06389 l 3.07896,1.77764 2.38178,4.12536 v 3.98011 l 6.96473,4.02109 11.89199,-6.86584 v -8.55884 l -11.8857,6.5073 -0.0448,8.82419" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>';

// ---------- dane z kanwy ----------
const PAL = {
  osm: { bg: '#f2efe9', farm: '#eef0d5', forest: '#add19e', tree: '#8dbf7a', water: '#aad3df', bound: '#ac46ac', casing2: '#a8ac6a', road2: '#f7fabf', casing3: '#b5b5b5', road3: '#ffffff', road4: '#ffffff', bld: '#d9d0c9', res: '#e0dfdf', track: '#a0782d', label: '#555555', wlabel: '#4d80b3', ink: '#1c2427', zone: 'rgba(28,36,39,.08)', shield: '#f7fabf', me: '#1a73e8', mkBg: '#1c2427', mkFg: '#ffffff', mkRing: 'rgba(28,36,39,.18)' },
  dark: { bg: '#14181b', farm: '#171c1f', forest: '#1a2125', tree: '#283137', water: '#22323b', bound: '#56616a', casing2: '#0e1113', road2: '#3d464c', casing3: '#14181b', road3: '#323a40', road4: '#2a3237', bld: '#2a3237', res: '#181d20', track: '#2c353a', label: '#7f8a90', wlabel: '#5c7280', ink: '#e6ecee', zone: 'rgba(230,236,238,.06)', shield: '#14181b', me: '#e6ecee', mkBg: '#e6ecee', mkFg: '#121518', mkRing: 'rgba(230,236,238,.18)' }
};
const CATS = {
  poj: ['Pojazdy gaśnicze', P.truck, '', ['GBA', 'GCBA', 'GCBA ciężki', 'SCD (drabina)', 'SCW (cysterna)'], []],
  med: ['SLRMed', P.heart, '', ['SLRMed', 'Sekcja KPP'], []],
  lot: ['Operacje lotnicze', P.heli, '', ['Śmigłowiec', 'Samolot gaśniczy', 'Dron rozpoznawczy'], ['Zrzut wody', 'Ewakuacja', 'Transport sprzętu', 'Rozpoznanie', 'Bambi Bucket']],
  grp: ['Grupy specjalistyczne', P.users, '', ['SGRT', 'SGRW-N', 'SGRChem-Eko', 'SGPR', 'SGW'], []],
  coo: ['Moduły COO', P.shield, 'centralny odwód operacyjny', ['Kompania gaśnicza', 'Moduł HCP', 'Moduł GFFF-V'], []],
  spr: ['Sprzęt i środki', P.pkg, '', ['Środek pianotwórczy (m³)', 'Sorbent (worki)', 'Agregat prądotwórczy', 'Maszt oświetleniowy', 'Łódź', 'Pompa szlamowa'], []],
  log: ['Logistyka', P.food, 'woda pitna, wyżywienie, paliwo, zmiana ratowników', ['Woda pitna (palety)', 'Wyżywienie (porcje)', 'Paliwo (zbiorniki)', 'Zmiana ratowników (sekcje)'], []]
};
const GOALS = ['Obrona zabudowy', 'Linia obrony', 'Zasilanie wodą', 'Dogaszanie', 'Zmiana ratowników'];
const HAZ = ['Ratownik w niebezpieczeństwie', 'Odcięta droga odwrotu', 'Ryzyko zawalenia', 'Wybuch, butle gazowe', 'Nagła zmiana ognia lub wiatru', 'Materiały niebezpieczne', 'Linia energetyczna pod napięciem', 'Inne'];
const RAD = { 'Punkt': 0, '50 m': 30, '100 m': 55, '200 m': 95 };
const PEOPLE = [
  ['Kierowanie', 'Kierujący działaniem ratowniczym · KP PSP Płońsk', 'mł. kpt. Adam Nowak', 'MF 570-11', 'KDW', '101', 'Na miejscu'],
  ['Kierowanie', 'Dowódca odcinka bojowego I', 'asp. Piotr Zieliński', 'DARIA 1', 'KRG1', '102', 'Na miejscu'],
  ['Kierowanie', 'Dowódca odcinka bojowego II · OSP KSRG Sochocin', 'dh Marek Wójcik', 'DARIA 2', 'KRG2', '103', 'Na miejscu'],
  ['Kierowanie', 'Koordynator działań lotniczych · KW PSP', 'bryg. Tomasz Lis', 'MF 201-15', 'KSWL', '104', 'Na miejscu'],
  ['Zastępy', 'Dowódca zastępu · GCBA 5/32 JRG Płońsk · 6 os.', 'st. ogn. Jan Kubiak', 'MF 571-21', 'KRG1', '121', 'Na miejscu'],
  ['Zastępy', 'Dowódca zastępu · GBA 3/16 OSP KSRG Kołoząb · 6 os.', 'dh Karol Nowicki', 'MF 579-31', 'KRG1', '122', 'Na miejscu'],
  ['Zastępy', 'Dowódca zastępu · GBA 2,5/16 OSP KSRG Sochocin · 5 os.', 'dh Tomasz Wrona', 'MF 579-41', 'KRG2', '123', 'Na miejscu'],
  ['Zastępy', 'Dowódca zastępu · GCBA 5/32 JRG Raciąż · 6 os.', 'mł. ogn. Ewa Górska', 'MF 572-21', 'KSW', '124', 'W drodze · 6 min'],
  ['Współdziałanie', 'Policja · KPP Płońsk', 'asp. sztab. Robert Kalinowski', 'MP …', 'B112', '131', 'Na miejscu'],
  ['Współdziałanie', 'Zespół Ratownictwa Medycznego', 'ratownik Anna Zając', 'MR …', 'PRM', '132', 'Na miejscu'],
  ['Współdziałanie', 'Nadleśnictwo Płońsk · leśniczy', 'Jan Kowalczyk', 'RDLP', 'L02', '105', 'Na miejscu'],
  ['Współdziałanie', 'Wójt Gminy Sochocin', 'Krzysztof Dąbrowski', '—', '—', '133', 'W drodze · 15 min']
];
const NODES = [
  [0, 'Stanowisko kierowania KP PSP', 'PŁOŃSK 998', 'SK KP Płońsk', 'PR', 'sieć powiatowa', [], false],
  [1, 'Kierujący działaniem ratowniczym', 'MF 570-11', 'mł. kpt. Adam Nowak', 'KDW', 'z SK: KO', [], false],
  [2, 'Odcinek bojowy I · północ', 'DARIA 1', 'asp. Piotr Zieliński', 'KRG1', 'ratowniczo-gaśnicza', [['MF 571-21', 'GCBA JRG Płońsk'], ['MF 579-31', 'GBA OSP Kołoząb']], false],
  [2, 'Odcinek bojowy II · zabudowa', 'DARIA 2', 'dh Marek Wójcik', 'KRG2', 'ratowniczo-gaśnicza', [['MF 579-41', 'GBA OSP Sochocin'], ['MF 572-21', 'GCBA JRG Raciąż'], ['roty 1–3', 'strefa']], true],
  [2, 'Działania lotnicze', 'MF 201-15', 'koordynator KW PSP', 'KSWL', 'ze statkami powietrznymi', [['śmigłowiec', 'zrzut wody']], false],
  [2, 'Współdziałanie', 'MF 570-11', 'KDR', 'B112', 'MSWiA: Policja', [['PRM', 'ratownictwo medyczne'], ['L02', 'Nadleśnictwo']], false]
];
const FORCES = [
  ['Na miejscu', [['GBA 3/16', 'OSP KSRG Kołoząb · 579[M]31', '13:38'], ['GCBA 5/32', 'JRG Płońsk · 571[M]21', '13:41'], ['SLRt', 'JRG Płońsk · 571[M]73', '13:41'], ['GBA 2,5/16', 'OSP KSRG Sochocin · 579[M]41', '13:44'], ['GCBA 6/32', 'OSP KSRG Joniec · 579[M]51', '13:52'], ['SCKw', 'JRG Płońsk · 571[M]85', '14:05']], false],
  ['W drodze', [['GCBA 5/32', 'JRG Raciąż · 572[M]21', '6 min'], ['GCBA 4/36', 'KP Nowy Dwór Maz. · zgłasza się na KSW', '11 min'], ['SCW 10/10', 'OSP KSRG Naruszewo · 579[M]61', '19 min']], true],
  ['Statki powietrzne', [['Śmigłowiec', 'zrzut wody · Bambi Bucket · KSWL', '14 min']], true]
];
const UNITS = [['GBA 3/16', 'OSP KSRG Kołoząb', 6, '13:38'], ['GCBA 5/32', 'JRG Płońsk', 6, '13:41'], ['SLRt', 'JRG Płońsk', 2, '13:41'], ['GBA 2,5/16', 'OSP KSRG Sochocin', 5, '13:44'], ['GCBA 6/32', 'OSP KSRG Joniec', 6, '13:52'], ['SCKw', 'JRG Płońsk', 2, '14:05']];

// ---------- stan ----------
const saved = store.get('settings', {});
const S = {
  screen: 'map', overlay: null, toast: null,
  role: saved.role || 'KDR', online: saved.online !== false, basemap: saved.basemap || 'osm', platform: saved.platform || 'iOS',
  layers: { poz: true, jed: true, zap: true, lot: true },
  alarmIn: false, alarmAcked: false, dojazd: false, dojazdHidden: false,
  requests: store.get('requests', null) || [
    { id: 1, title: '2× GCBA, 1× SCW', sub: 'Śmigłowiec – zrzut wody · PPSiS DW 632', stage: 3, t: ['14:58', '15:01 · SK KP', '15:09'], note: 'Zadysponowano: JRG Raciąż, JRG Nowy Dwór Mazowiecki, OSP KSRG Naruszewo', auto: false },
    { id: 2, title: 'Zmiana ratowników · 2 sekcje', sub: 'Logistyka · PPSiS DW 632', stage: 1, t: ['15:12', '—', '—'], note: '', auto: false, from: 'KDR mł. kpt. Adam Nowak · MF 570-11', ppsis: 'DW 632, Kołoząb', time: 'Niezwłocznie', goal: 'Zmiana ratowników' }
  ],
  events: [],
  media: [],
  zap: { step: 0, sel: { poj: true, lot: true }, n: { 'GCBA': 2, 'SCW (cysterna)': 1, 'Śmigłowiec': 1 }, chips: { 'Zrzut wody': true, 'Bambi Bucket': true }, goals: { 'Obrona zabudowy': true, 'Linia obrony': true }, now: true, at: '16:00', note: 'Linia obrony od wschodu, wiatr NE', sent: null },
  dang: { step: 0, type: 'Odcięta droga odwrotu', rad: '100 m', sector: 'Odcinek II', sent: null, kdrAck: false, skAck: false },
  cam: { mode: 'photo', rec: false, recS: 0, live: false, liveS: 0, flash: false, preview: null, tg: { 'Karta zdarzenia': true, 'SK KP Płońsk': true, 'KDR': false }, desc: 'Ogień przeskoczył DW 632 od wschodu' },
  zd: 'Siły', osoby: { q: '', scope: 'Wszyscy' },
  mon: { tab: 'W działaniach', limit: 90, roty: [
    { id: 1, name: 'Rota 1 · DARIA 2', people: 'st. ogn. Jan Kubiak, ogn. Paweł Lis', inAt: BASE - 10 * 60, bar0: 300, bar: 190, readS: BASE, lastContact: BASE, alarm: false },
    { id: 2, name: 'Rota 2 · DARIA 2', people: 'sekc. Ewa Górska, str. Adam Mazur', inAt: BASE - 4 * 60, bar0: 300, bar: 250, readS: BASE, lastContact: BASE, alarm: false },
    { id: 3, name: 'Rota 3 · OSP Sochocin', people: 'dh Tomasz Wrona, dh Karol Nowicki', inAt: BASE - 21 * 60, bar0: 300, bar: 120, readS: BASE - 9 * 60, lastContact: BASE - 9 * 60, alarm: true }
  ] },
  maps: { preset: 'Zdarzenie 5 km', zoom: 0, dl: false, pct: 0, auto: true, saved: store.get('maps', [['Powiat płoński', '96 MB · aktualizacja 28.11'], ['Powiat ciechanowski', '84 MB · aktualizacja 21.11']]) },
  vb: {}
};
const persist = () => {
  store.set('settings', { role: S.role, online: S.online, basemap: S.basemap, platform: S.platform });
  store.set('requests', S.requests.filter((r) => !r.media));
  store.set('maps', S.maps.saved);
};
const C = () => PAL[S.basemap];
const isSK = () => S.role === 'SK KP/KM';
const pendingSK = () => S.requests.filter((r) => r.stage === 1);
const toast = (msg, red) => { S.toast = { msg, red, id: Date.now() }; render(); const id = S.toast.id; setTimeout(() => { if (S.toast && S.toast.id === id) { S.toast = null; render(); } }, 3200); };
const addEvent = (what, who) => S.events.push({ t: hhmm(simS()), what, who });

// ---------- mapa (wektor OSM) ----------
function mapBase(c, ext) {
  const E = ext ? 600 : 0;
  return `
<defs>
<pattern id="les" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${c.tree}"/><circle cx="6.5" cy="6.5" r="1.1" fill="${c.tree}"/></pattern>
<pattern id="pozar" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${c.ink}" stroke-opacity=".28" stroke-width="2"/></pattern>
</defs>
<rect x="${-600}" y="${-600}" width="${412 + 1200}" height="${915 + 1200}" fill="${c.bg}"/>
<path d="M-600 520 L150 500 L170 640 L-600 660Z" fill="${c.farm}"/>
<path d="M300 700 L1012 680 L1012 1515 L280 1515Z" fill="${c.farm}"/>
<path d="M-600 760 L180 730 L200 1515 L-600 1515Z" fill="${c.farm}"/>
<path d="M40 90 C120 60 260 70 340 110 C380 160 370 260 330 320 C290 350 200 345 140 330 C80 310 30 250 25 180 Z" fill="${c.forest}"/>
<path d="M40 90 C120 60 260 70 340 110 C380 160 370 260 330 320 C290 350 200 345 140 330 C80 310 30 250 25 180 Z" fill="url(#les)"/>
<path d="M320 770 C360 740 412 750 480 760 L520 900 C420 900 330 860 320 770Z" fill="${c.forest}"/>
<path d="M-300 -200 C-200 -260 -60 -220 0 -120 C-40 -40 -180 -20 -300 -80Z" fill="${c.forest}"/>
<path d="M330 -600 C340 80 375 200 360 300 C345 400 300 470 292 600 C300 690 335 780 312 1515" fill="none" stroke="${c.water}" stroke-width="7"/>
<ellipse cx="292" cy="618" rx="36" ry="19" fill="${c.water}"/>
<path d="M0 300 C100 290 140 250 180 -600" fill="none" stroke="${c.bound}" stroke-width="1" stroke-dasharray="6 5"/>
<path d="M-600 410 C80 390 150 380 220 372 C300 362 360 350 1012 330" fill="none" stroke="${c.casing2}" stroke-width="10"/>
<path d="M-600 410 C80 390 150 380 220 372 C300 362 360 350 1012 330" fill="none" stroke="${c.road2}" stroke-width="6"/>
<path d="M220 372 C230 450 250 520 262 560 C276 610 280 700 300 1515" fill="none" stroke="${c.casing3}" stroke-width="6"/>
<path d="M220 372 C230 450 250 520 262 560 C276 610 280 700 300 1515" fill="none" stroke="${c.road3}" stroke-width="4"/>
<path d="M-200 -600 C-150 0 -120 300 -100 1515" fill="none" stroke="${c.casing3}" stroke-width="6"/>
<path d="M-200 -600 C-150 0 -120 300 -100 1515" fill="none" stroke="${c.road3}" stroke-width="4"/>
<path d="M0 470 C60 465 90 450 110 400" fill="none" stroke="${c.road4}" stroke-width="2.5"/>
<path d="M150 330 C170 260 190 200 232 150" fill="none" stroke="${c.track}" stroke-width="2" stroke-dasharray="4 4"/>
<path d="M106 394 L176 396 L178 434 L110 436Z" fill="${c.res}"/><path d="M226 530 L286 534 L290 590 L224 594Z" fill="${c.res}"/><path d="M-180 600 L-90 596 L-86 680 L-176 690Z" fill="${c.res}"/>
<g fill="${c.bld}"><rect x="118" y="404" width="9" height="7"/><rect x="132" y="408" width="7" height="9"/><rect x="146" y="402" width="10" height="7"/><rect x="160" y="407" width="8" height="8"/><rect x="125" y="420" width="8" height="7"/><rect x="242" y="540" width="10" height="8"/><rect x="256" y="548" width="8" height="10"/><rect x="236" y="556" width="9" height="8"/><rect x="270" y="566" width="9" height="7"/><rect x="250" y="572" width="7" height="8"/><rect x="232" y="575" width="9" height="9"/></g>
<path d="M150 175 C175 150 220 150 250 165 C275 185 280 220 265 250 C245 280 205 290 175 275 C150 260 135 215 150 175Z" fill="url(#pozar)" stroke="${c.ink}" stroke-opacity=".75" stroke-width="1.5"/>
<path d="M272 210 L304 196 M296 192 L304 196 L298 203" fill="none" stroke="${c.ink}" stroke-opacity=".6" stroke-width="1.5"/>
<g font-family="Instrument Sans, sans-serif" font-size="10" letter-spacing="1.6" fill="${c.label}"><text x="112" y="452">KOŁOZĄB</text><text x="206" y="610">SOCHOCIN</text><text x="58" y="122">LAS KOŁOZĄB</text><text x="-190" y="720">PŁOŃSK</text></g>
<text x="366" y="250" font-family="Instrument Sans, sans-serif" font-size="10" font-style="italic" fill="${c.wlabel}">Wkra</text>
<rect x="168" y="366" width="26" height="15" fill="${c.shield}" stroke="${c.casing2}"/><text x="181" y="377" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-size="10" font-weight="600" fill="${c.label}">632</text>`;
}
const tag = (x, y, t, red) => { const w = t.length * 6.6 + 16; return `<g transform="translate(${x - w / 2} ${y - 11})"><rect width="${w}" height="22" fill="${red ? 'hsl(0,80%,48%)' : 'rgba(18,21,24,.85)'}" stroke="${red ? 'hsl(0,80%,48%)' : '#363d43'}"/><text x="${w / 2}" y="15" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-size="12" font-weight="600" fill="#e6ecee">${esc(t)}</text></g>`; };
function mapMarkers(c) {
  const L = S.layers; let s = '';
  if (L.lot) s += `<rect x="262" y="168" width="54" height="66" transform="rotate(14 289 201)" fill="${c.zone}" stroke="${c.ink}" stroke-dasharray="5 4" stroke-width="1.2"/><path d="M292 600 C300 470 320 300 345 120" fill="none" stroke="${c.ink}" stroke-opacity=".35" stroke-dasharray="2 5" stroke-width="1.5"/>`;
  if (S.dojazd && !S.dojazdHidden) s += `<path d="M300 925 C280 700 276 610 262 560 C250 520 230 450 220 372 C210 320 205 280 205 230" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M300 925 C280 700 276 610 262 560 C250 520 230 450 220 372 C210 320 205 280 205 230" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="285" cy="760" r="9" fill="${c.me}" stroke="#fff" stroke-width="3"/>`;
  if (L.poz) {
    s += `<circle cx="205" cy="220" r="26" fill="${c.mkRing}"/><circle cx="205" cy="220" r="20" fill="${c.mkBg}"/><g transform="translate(194 209) scale(.92)" fill="none" stroke="${c.mkFg}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${P.flame}</g>`;
    if (!S.dojazd) s += `<circle cx="232" cy="352" r="18" fill="${c.mkRing}"/><circle cx="232" cy="352" r="8" fill="${c.me}" stroke="#fff" stroke-width="3"/>`;
    s += `<rect x="95" y="375" width="34" height="34" fill="#14181b" stroke="#e6ecee" stroke-width="2"/><text x="112" y="395" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-size="9" font-weight="700" fill="#e6ecee">PPSiS</text>`;
    s += `<circle cx="60" cy="560" r="32" fill="${c.zone}" stroke="${c.ink}" stroke-width="2" stroke-dasharray="5 4"/><text x="60" y="564" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-size="12" font-weight="700" fill="${c.ink}">RK</text>`;
  }
  if (L.jed) s += tag(165, 305, 'GCBA 5/32') + tag(272, 280, 'GBA 2,5/16') + tag(206, 124, '+4 na miejscu') + tag(39, 370, '→ 6 min') + tag(288, 564, '↑ 11 min');
  if (L.lot) s += `<circle cx="338" cy="110" r="18" fill="#14181b" stroke="#e6ecee" stroke-width="1.5"/><g transform="translate(328 100) scale(.85)" fill="none" stroke="#e6ecee" stroke-width="1.75" stroke-linecap="round">${P.heli}</g>${tag(395, 110, 'W-3 · 14 min')}<circle cx="292" cy="618" r="15" fill="${c.water}" stroke="${c.ink}" stroke-width="1.5"/>${tag(292, 646, 'Czerpanie')}<circle cx="360" cy="430" r="16" fill="#14181b" stroke="#e6ecee" stroke-width="1.5"/><text x="360" y="436" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-size="15" font-weight="700" fill="#e6ecee">H</text>${tag(313, 252, 'Strefa zrzutu')}`;
  if (L.zap) {
    if (isSK() && pendingSK().length) s += `<circle class="puls" cx="112" cy="392" r="15" fill="hsla(0,80%,48%,.55)"/>${tag(112, 470, 'Zgłoszenie z terenu', true)}`;
    else if (!isSK()) s += tag(112, 470, '2× GCBA · przyjęte');
  }
  if (S.alarmIn) s += `<circle class="puls" cx="120" cy="200" r="15" fill="hsla(0,80%,48%,.55)"/><circle cx="120" cy="200" r="48" fill="hsla(0,80%,48%,.22)" stroke="hsl(0,80%,55%)" stroke-width="2" stroke-dasharray="6 4"/>${tag(120, 260, 'Odcięta droga odwrotu', true)}`;
  return s;
}
const mapSvg = (key, def, extra = '', markers = true) => {
  const v = S.vb[key] || (S.vb[key] = { ...def });
  const c = C();
  return `<svg class="map" data-pz="${key}" viewBox="${v.x} ${v.y} ${v.w} ${v.h}" preserveAspectRatio="xMidYMid slice" aria-label="Mapa">${mapBase(c, true)}${markers ? mapMarkers(c) : ''}${extra}</svg>`;
};

// pan i pinch-zoom (dotyk + mysz + kółko)
function attachPanZoom(svg) {
  const key = svg.dataset.pz; const v = S.vb[key]; const pts = new Map(); let last = null;
  const scale = () => { const r = svg.getBoundingClientRect(); return Math.max(v.w / r.width, v.h / r.height); };
  const apply = () => svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  const zoomAt = (f, cx, cy) => {
    const nw = Math.min(1600, Math.max(140, v.w * f)); const k = nw / v.w; const r = svg.getBoundingClientRect(); const s = scale();
    const px = v.x + (cx - r.left - r.width / 2) * s + v.w / 2 - (cx - r.left - r.width / 2) * s * k - v.w * k / 2;
    const py = v.y + (cy - r.top - r.height / 2) * s + v.h / 2 - (cy - r.top - r.height / 2) * s * k - v.h * k / 2;
    v.x = px; v.y = py; v.w = nw; v.h = v.h * k; apply(); svg.dispatchEvent(new CustomEvent('pz'));
  };
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = null; });
  svg.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { const s = scale(); v.x -= (e.clientX - prev.x) * s; v.y -= (e.clientY - prev.y) * s; apply(); svg.dispatchEvent(new CustomEvent('pz')); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (last) zoomAt(last / d, (a.x + b.x) / 2, (a.y + b.y) / 2); last = d; }
  });
  const up = (e) => { pts.delete(e.pointerId); last = null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.12 : 0.89, e.clientX, e.clientY); }, { passive: false });
  svg.addEventListener('dblclick', (e) => zoomAt(0.6, e.clientX, e.clientY));
}

// ---------- wspólne elementy ----------
const pill = (cur) => `<div class="navwrap"><nav class="pill glass" aria-label="Nawigacja">
<button class="${cur === 'map' ? 'on' : ''}" data-a="go" data-v="map" aria-label="Mapa">${ic(P.map)}</button>
<button class="rbtn ${S.overlay === 'menu' ? 'on' : ''}" data-a="menu" data-hold-long="ctl" aria-label="Menu Reports" aria-expanded="${S.overlay === 'menu'}">${LOGO}${isSK() && pendingSK().length ? '<span class="badge"></span>' : ''}</button>
<button class="${cur === 'zd' ? 'on' : ''}" data-a="go" data-v="zd" aria-label="Zdarzenie">${ic(P.flame)}</button>
</nav></div>`;
const hdr = (title, backTo, red) => `<div class="hdr"><button class="ibtn" data-a="${backTo === 'x' ? 'go' : 'back'}" data-v="map" aria-label="${backTo === 'x' ? 'Zamknij' : 'Wstecz'}">${ic(backTo === 'x' ? P.x : P.back)}</button><h2>${title}</h2></div>`;
const prog = (n, red) => `<div class="prog ${red ? 'red' : ''}">${[0, 1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}"></span>`).join('')}</div>`;
const holdBtn = (action, label, red) => `<button class="hold ${red ? 'red' : ''}" data-hold="${action}"><i style="width:0%"></i><span>${label}</span></button>`;

// ---------- ekrany ----------
const SCR = {};

SCR.map = () => {
  const pend = pendingSK();
  const top = `<div class="mtop">
${!S.online ? `<div class="chipg glass">${ic(P.wifioff, 16)}<span>Offline · dane sprzed 6 min · ${S.requests.filter((r) => r.stage === 0).length} w kolejce</span></div>` : ''}
${S.dojazd && !S.dojazdHidden ? `<div class="glass" style="padding:12px 14px;display:flex;align-items:center;justify-content:space-between"><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--mut)">DOJAZD · POŻAR LASU</span><span style="font-size:18px;font-weight:600">Kołoząb, gm. Sochocin</span></span><span style="font-size:26px;font-weight:600">14 min</span></div>` : ''}
${S.alarmIn ? `<div class="alarm" role="alert"><span style="font-size:12px;font-weight:700;letter-spacing:.1em">NIEBEZPIECZEŃSTWO · 15:16</span><span style="font-size:20px;font-weight:700">Odcięta droga odwrotu</span><span style="font-size:14px">Odcinek II · dh Marek Wójcik · DARIA 2</span>${S.alarmAcked ? '<span style="font-size:14px;font-weight:600;padding-top:4px">Odebrano · zgłaszający widzi potwierdzenie</span>' : '<button class="ack" data-a="ack">Potwierdź odbiór</button>'}</div>` : ''}
</div>`;
  const ctrl = `<div class="ctrl glass"><button class="ibtn" data-a="layers" aria-label="Warstwy">${ic(P.layers)}</button><button class="ibtn" data-a="locate" aria-label="Moja pozycja">${ic(P.locate)}</button><button class="ibtn" data-a="north" aria-label="Północ">${ic(P.north)}</button></div>`;
  let bottom = '';
  if (S.overlay === 'layers') {
    const defs = [['poz', 'Moja pozycja i zdarzenie'], ['jed', 'Jednostki i pojazdy'], ['zap', 'Zapotrzebowania i dyspozycje'], ['lot', 'Lotnictwo i woda']];
    bottom = `<div class="glass" style="padding:8px 16px 16px;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:20px;font-weight:600">Warstwy</span><button class="ibtn" data-a="layers" aria-label="Zamknij warstwy">${ic(P.x)}</button></div>
${defs.map(([k, l]) => `<div class="row60"><span style="font-size:16px;font-weight:500">${l}</span><button class="sw ${S.layers[k] ? 'on' : 'off'}" role="switch" aria-checked="${S.layers[k]}" aria-label="${l}" data-a="layer" data-v="${k}"><i></i></button></div>`).join('')}
<div style="border-top:1px solid rgba(255,255,255,.08);padding-top:12px;font-size:13px;color:var(--mut)">Mapa offline: powiat płoński · 28.11.2026</div></div>`;
  } else if (S.dojazd && !S.dojazdHidden) {
    bottom = `<div class="glass" style="padding:16px;display:flex;flex-direction:column;gap:12px"><span style="font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--mut)">SŁABY ZASIĘG W REJONIE ZDARZENIA</span><span style="font-size:22px;font-weight:600;line-height:1.2">Pobrać mapę offline obszaru zdarzenia?</span><span style="font-size:15px;color:var(--mut)">5 km wokół zdarzenia · ok. 38 MB</span><button class="pri" data-a="dlStart" data-v="Obszar zdarzenia">Pobierz</button><div style="display:flex;gap:8px"><button class="pri out" data-a="go" data-v="area" style="flex:1">Wybierz obszar</button><button class="pri out" data-a="dojazdHide" style="flex:1">Nie teraz</button></div></div>`;
  } else if (S.overlay !== 'menu') {
    bottom = `<div class="glass card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)">Pożar lasu</span><span style="font-size:20px;font-weight:600">Kołoząb, gm. Sochocin</span></div><span style="font-size:14px;color:var(--mut);padding-top:2px" data-t="since">1 h 42 min</span></div>
${isSK() && pend.length ? `<button class="redrow" data-a="go" data-v="sk"><span style="width:8px;height:8px;border-radius:999px;background:#fff"></span>Zgłoszenie z terenu czeka · ${pend.length}</button>` : ''}
<div class="stats"><div><b>6</b><span>na miejscu</span></div><div><b>3</b><span>w drodze</span></div><div><b>1</b><span>statek powietrzny</span></div></div></div>`;
  }
  return `<div class="scr" style="background:${C().bg};padding:0">${mapSvg('main', { x: 0, y: 0, w: 412, h: 915 })}</div>${top}${ctrl}<div class="mbot" style="bottom:calc(var(--sab) + 92px)">${bottom}</div>${S.overlay === 'menu' ? menu() : ''}${pill('map')}`;
};

function menu() {
  const roleChip = isSK() ? 'SK KP Płońsk' : (S.role === 'KDR' ? 'KDR · JRG Płońsk' : 'SK KW Warszawa');
  const tl = (go, icon, b, sm, cls = '') => `<button class="tl ${cls}" data-a="go" data-v="${go}">${ic(icon, 28, ';stroke-width:1.5')}${sm !== null ? `<span><b>${b}</b>${sm ? `<small>${sm}</small>` : ''}</span>` : `<b>${b}</b>`}</button>`;
  const anyOver = monUnits().some((u) => u.over) || S.mon.roty.some((r) => r.alarm);
  return `<button class="dim" data-a="menu" aria-label="Zamknij menu"></button>
<div class="launch" role="dialog" aria-label="Menu Reports">
<div style="display:flex;justify-content:space-between;align-items:center;padding-left:4px"><span class="lbl">${roleChip}</span><button class="ibtn" data-a="menu" aria-label="Zamknij menu">${ic(P.x)}</button></div>
<div class="tiles">
${isSK() ? `<button class="tl wide" data-a="go" data-v="sk">${ic(P.inbox, 28, ';stroke-width:1.5')}<b>Zgłoszenia z terenu</b>${pendingSK().length ? `<span class="cnt">${pendingSK().length}</span>` : ''}</button>` : ''}
${tl('zap', P.plus, 'Zapotrzebuj', null, 'pri')}
${tl('dang', P.warn, 'Zgłoś niebezpieczeństwo', null, 'red')}
<button class="tl wide" data-a="go" data-v="cam">${ic(P.cam, 28, ';stroke-width:1.5')}<span><b>Kamera</b><small>zdjęcie, film, na żywo</small></span></button>
<button class="tl" data-a="zdtab" data-v="Zapotrzebowania">${ic(P.truck, 28, ';stroke-width:1.5')}<span><b>Zapotrzebowania</b><small>${S.requests.filter((r) => r.stage < 3).length} aktywne</small></span></button>
${tl('osoby', P.radio, 'Osoby w zdarzeniu', 'kierowanie, zastępy, współdziałanie')}
${tl('karta', P.doc, 'Karta manipulacyjna', 'kanały i kryptonimy')}
<button class="tl" data-a="layersFromMenu">${ic(P.layers, 28, ';stroke-width:1.5')}<span><b>Warstwy mapy</b><small>4 grupy</small></span></button>
<button class="tl" data-a="go" data-v="mon">${ic(P.clock, 28, ';stroke-width:1.5')}<span><b>Czas pracy</b><small>w działaniach i w strefie</small></span>${anyOver ? '<span class="dot"></span>' : ''}</button>
${tl('maps', P.dl, 'Mapy offline', 'powiat płoński')}
</div></div>`;
}

// --- Zapotrzebuj ---
function zapSummary() {
  const z = S.zap; const out = [];
  Object.keys(CATS).filter((k) => z.sel[k]).forEach((k) => {
    CATS[k][3].forEach((l) => { if (z.n[l]) out.push(z.n[l] + '× ' + l); });
    const ch = CATS[k][4].filter((c) => z.chips[c]); if (ch.length) out.push(ch.join(', '));
  });
  return out.length ? out : ['—'];
}
SCR.zap = () => {
  const z = S.zap;
  if (z.step === 0) return `<div class="scr">${hdr('Zapotrzebuj', 'x')}${prog(0)}<div class="body" style="padding:20px 16px;display:flex;flex-direction:column;gap:16px"><p class="h1">Czego potrzebujesz?</p>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
${Object.entries(CATS).map(([k, c]) => `<button class="tile ${z.sel[k] ? 'on' : ''}" aria-pressed="${!!z.sel[k]}" data-a="zcat" data-v="${k}" ${k === 'log' ? 'style="grid-column:1/-1;min-height:76px;flex-direction:row;align-items:center;justify-content:flex-start;gap:14px"' : ''}>${ic(c[1], 28, ';stroke-width:1.5')}<span style="display:flex;flex-direction:column;gap:2px"><b>${c[0]}</b><small style="font-size:13px;opacity:.72;line-height:1.3">${c[2] || '<br>'}</small></span></button>`).join('')}
</div></div><div class="ftr"><button class="pri" data-a="znext" ${Object.values(z.sel).some(Boolean) ? '' : 'disabled'}>Dalej</button></div></div>`;
  if (z.step === 1) return `<div class="scr">${hdr('Zapotrzebuj')}${prog(1)}<div class="body" style="padding:20px 16px;display:flex;flex-direction:column;gap:16px"><p class="h1">Ile i czego?</p>
${Object.keys(CATS).filter((k) => z.sel[k]).map((k) => `<div style="display:flex;flex-direction:column"><div class="lbl" style="padding:4px 0 6px">${CATS[k][0]}</div>
${CATS[k][3].map((l) => `<div class="it"><span>${l}</span><div class="st"><button data-a="zn" data-v="${esc(l)}" data-d="-1" aria-label="Mniej: ${esc(l)}">${ic(P.minus)}</button><output>${z.n[l] || 0}</output><button data-a="zn" data-v="${esc(l)}" data-d="1" aria-label="Więcej: ${esc(l)}">${ic(P.plus)}</button></div></div>`).join('')}
${CATS[k][4].length ? `<div class="chips" style="padding-top:12px;border-top:1px solid var(--line)">${CATS[k][4].map((c) => `<button class="chip ${z.chips[c] ? 'on' : ''}" aria-pressed="${!!z.chips[c]}" data-a="zchip" data-v="${c}">${c}</button>`).join('')}</div>` : ''}</div>`).join('')}
</div><div class="ftr"><button class="pri" data-a="znext">Dalej</button></div></div>`;
  if (z.step === 2) {
    const v = S.vb.ppsis || (S.vb.ppsis = { x: 40, y: 250, w: 330, h: 240 });
    const lat = (52.6312 - (v.y + v.h / 2 - 370) * 0.00012).toFixed(4), lon = (20.5284 + (v.x + v.w / 2 - 205) * 0.00018).toFixed(4);
    return `<div class="scr">${hdr('Zapotrzebuj')}${prog(2)}<div class="body" style="padding:12px 16px 20px;display:flex;flex-direction:column;gap:16px">
<div style="position:relative;height:250px;flex:none;margin:0 -16px;overflow:hidden">${mapSvg('ppsis', { x: 40, y: 250, w: 330, h: 240 }, '', false)}
<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;pointer-events:none"><span style="background:#121518;color:#fff;font-size:15px;font-weight:700;letter-spacing:.04em;padding:8px 14px;border:2px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.45)">PPSiS</span><span style="width:4px;height:20px;background:#121518;border-left:1px solid #fff;border-right:1px solid #fff"></span><span style="width:16px;height:16px;border-radius:999px;background:#121518;border:3px solid #fff;margin-top:-2px;box-shadow:0 0 0 8px rgba(18,21,24,.25)"></span></div>
<button class="ibtn" data-a="ppsisMe" aria-label="Moja pozycja" style="position:absolute;right:12px;bottom:12px;background:rgba(34,41,48,.7);backdrop-filter:blur(20px)">${ic(P.locate)}</button></div>
<div style="display:flex;flex-direction:column;gap:2px"><span class="lbl">Punkt Przyjęcia Sił i Środków</span><span style="font-size:19px;font-weight:600">DW 632, Kołoząb</span><span style="font-size:14px;color:var(--mut)" data-t="ppsis">${lat}, ${lon}</span></div>
${z.sel.lot ? `<div><button class="kv" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:var(--fg);cursor:pointer" data-a="go" data-v="map"><span>Strefa zrzutu</span><span style="display:flex;align-items:center;gap:6px">Narysowana · 1,2 ha${ic(P.next, 18)}</span></button><button class="kv" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:var(--fg);cursor:pointer" data-a="go" data-v="map"><span>Punkt czerpania</span><span style="display:flex;align-items:center;gap:6px">Zalew Sochocin${ic(P.next, 18)}</span></button></div>` : ''}
<div style="display:flex;flex-direction:column;gap:8px"><span class="lbl">Oczekiwany czas w PPSiS</span><div class="seg" style="grid-template-columns:1fr 1fr"><button class="${z.now ? 'on' : ''}" data-a="znow" data-v="1">Niezwłocznie</button><button class="${z.now ? '' : 'on'}" data-a="znow" data-v="0">Wskazany czas</button></div>
${z.now ? '' : `<div class="chips">${['16:00', '16:30', '17:00'].map((t) => `<button class="chip ${z.at === t ? 'on' : ''}" data-a="zat" data-v="${t}">${t}</button>`).join('')}</div>`}</div>
<div style="display:flex;flex-direction:column;gap:8px"><span class="lbl">Cel</span><div class="chips">${GOALS.map((g) => `<button class="chip ${z.goals[g] ? 'on' : ''}" aria-pressed="${!!z.goals[g]}" data-a="zgoal" data-v="${g}">${g}</button>`).join('')}</div>
<label style="display:flex;flex-direction:column;gap:6px;padding-top:6px"><span class="lbl">Uwagi</span><input class="txt" data-in="znote" value="${esc(z.note)}"></label></div>
</div><div class="ftr"><button class="pri" data-a="znext">Dalej</button></div></div>`;
  }
  if (z.sent) {
    const q = z.sent.stage === 0;
    return `<div class="scr"><div class="body" style="padding:20px 16px;display:flex;flex-direction:column;justify-content:center;gap:20px">
<span style="width:72px;height:72px;border-radius:999px;border:2px solid var(--fg);display:flex;align-items:center;justify-content:center">${ic(q ? '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>' : P.check, 36)}</span>
<p class="h1">${q ? 'W kolejce' : 'Doręczono'}</p><span style="font-size:17px;color:var(--mut)">${q ? 'Wyśle się po odzyskaniu sieci · SK KP Płońsk' : 'SK KP Płońsk · ' + z.sent.t[0]}</span>
<div>${zapSummary().map((x) => `<div class="kv"><span>${esc(x)}</span><span></span></div>`).join('')}</div></div>
<div class="ftr"><button class="pri" data-a="zdone">Wróć do mapy</button>${q ? '<button class="pri out" data-a="zwithdraw">Wycofaj z kolejki</button>' : ''}</div></div>`;
  }
  const goalOn = GOALS.filter((g) => z.goals[g]);
  return `<div class="scr">${hdr('Zapotrzebuj')}${prog(3)}<div class="body" style="padding:20px 16px;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;flex-direction:column;gap:4px"><span class="lbl">Do</span><span class="h1">SK KP Płońsk</span></div>
<div><div class="kv" style="align-items:flex-start;padding:14px 0"><span>Rodzaj i wielkość sił</span><span style="display:flex;flex-direction:column;gap:4px">${zapSummary().map((x) => `<span>${esc(x)}</span>`).join('')}</span></div>
<div class="kv"><span>PPSiS</span><span>DW 632, Kołoząb</span></div><div class="kv"><span>Czas</span><span>${z.now ? 'Niezwłocznie' : z.at}</span></div>
<div class="kv" style="align-items:flex-start;padding:14px 0"><span>Cel</span><span>${goalOn.length ? goalOn.join(', ') : '—'}</span></div><div class="kv"><span>Zdarzenie</span><span>Pożar lasu, Kołoząb</span></div></div></div>
<div class="ftr">${S.online ? '' : '<span style="font-size:14px;color:var(--mut);text-align:center">Offline · zgłoszenie trafi do kolejki</span>'}${holdBtn('zsend', 'Przytrzymaj, aby wysłać')}</div></div>`;
};

// --- Zgłoś niebezpieczeństwo ---
SCR.dang = () => {
  const d = S.dang;
  if (d.sent) return `<div class="scr" style="background:hsl(0,70%,18%)"><div class="body" style="padding:20px 16px;display:flex;flex-direction:column;justify-content:center;gap:18px">
<span style="font-size:13px;font-weight:700;letter-spacing:.1em">ALARM WYSŁANY · ${d.sent}</span><p class="h1" style="font-size:34px">${esc(d.type)}</p>
<div><div class="kv" style="border-color:rgba(255,255,255,.18)"><span style="color:#ffd9d6">KDR · MF 570-11</span><span>${d.kdrAck ? 'Odebrał ' + d.kdrAck : 'Czeka na odbiór'}</span></div>
<div class="kv" style="border-color:rgba(255,255,255,.18)"><span style="color:#ffd9d6">SK KP Płońsk</span><span>${d.skAck ? 'Odebrało ' + d.skAck : 'Czeka na odbiór'}</span></div>
<div class="kv" style="border-color:rgba(255,255,255,.18)"><span style="color:#ffd9d6">Przez radio · KRG2</span><span>„RATUNEK, TU DARIA 2”</span></div></div></div>
<div class="ftr"><a class="pri" href="tel:+48600000101">${ic(P.phone)}Zadzwoń do KDR</a><button class="pri out" data-a="dangDone" style="border-color:rgba(255,255,255,.35)">Wróć do mapy</button></div></div>`;
  if (d.step === 0) return `<div class="scr">${hdr('Zgłoś niebezpieczeństwo', 'x')}${prog(0, true)}<div class="body" style="padding:20px 16px;display:flex;flex-direction:column;gap:16px"><p class="h1">Co się dzieje?</p><div style="display:flex;flex-direction:column;gap:8px">${HAZ.map((h) => `<button class="opt ${d.type === h ? 'on' : ''}" aria-pressed="${d.type === h}" data-a="dtype" data-v="${h}">${h}</button>`).join('')}</div></div><div class="ftr"><button class="pri" data-a="dnext">Dalej</button></div></div>`;
  if (d.step === 1) return `<div class="scr">${hdr('Zgłoś niebezpieczeństwo')}${prog(1, true)}
<div style="position:relative;flex:1;min-height:0;margin-top:12px;overflow:hidden">${mapSvg('dang', { x: 20, y: 90, w: 300, h: 330 }, '', false)}
<span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:${RAD[d.rad] * 2}px;height:${RAD[d.rad] * 2}px;border-radius:999px;border:2px dashed hsl(0,80%,50%);background:hsla(0,80%,48%,.18);pointer-events:none"></span>
<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;pointer-events:none"><span style="background:hsl(0,80%,46%);color:#fff;font-size:12px;font-weight:700;padding:6px 10px;display:flex;align-items:center;gap:6px">${ic(P.warn, 14)}Tutaj</span><span style="width:2px;height:16px;background:hsl(0,80%,46%)"></span><span style="width:10px;height:10px;border-radius:999px;background:hsl(0,80%,46%);margin-top:-4px;box-shadow:0 0 0 3px #fff"></span></div>
<button class="ibtn glass" data-a="dangMe" aria-label="Moja pozycja" style="position:absolute;right:12px;top:12px">${ic(P.locate)}</button></div>
<div style="padding:14px 16px 0;display:flex;flex-direction:column;gap:10px;flex:none"><span class="lbl">Zasięg</span><div class="chips">${Object.keys(RAD).map((r) => `<button class="chip ${d.rad === r ? 'on' : ''}" data-a="drad" data-v="${r}">${r}</button>`).join('')}</div>
<span class="lbl" style="padding-top:4px">Odcinek</span><div class="chips">${['Odcinek I', 'Odcinek II', 'Nie wiem'].map((r) => `<button class="chip ${d.sector === r ? 'on' : ''}" data-a="dsec" data-v="${r}">${r}</button>`).join('')}</div></div>
<div class="ftr"><button class="pri" data-a="dnext">Dalej</button></div></div>`;
  const summary = `<div class="scr" ${d.step === 3 ? 'style="opacity:.45"' : ''}>${hdr('Zgłoś niebezpieczeństwo')}${prog(2, true)}<div class="body" style="padding:20px 16px;display:flex;flex-direction:column;gap:16px"><p class="h1">${esc(d.type)}</p>
<div><div class="kv"><span>Miejsce</span><span>52.6341, 20.5219 · ${d.rad === 'Punkt' ? 'punkt' : 'promień ' + d.rad}</span></div><div class="kv"><span>Odcinek</span><span>${d.sector}</span></div><div class="kv"><span>Zgłasza</span><span>dh Marek Wójcik · DARIA 2</span></div><div class="kv" style="align-items:flex-start;padding:14px 0"><span>Do</span><span>KDR mł. kpt. Adam Nowak · MF 570-11<br>SK KP Płońsk</span></div></div></div>
<div class="ftr"><button class="pri red" data-a="darm">${ic(P.warn)}Zgłoś niebezpieczeństwo</button></div></div>`;
  if (d.step === 2) return summary;
  return summary + `<div class="sheet"><span style="font-size:13px;font-weight:700;letter-spacing:.1em;color:var(--redt)">POTWIERDŹ PONOWNIE</span><span class="h1">Wysłać alarm?</span><span style="font-size:16px;color:var(--mut)">${esc(d.type)} · ${d.sector}<br>Do: KDR · SK KP Płońsk</span>${holdBtn('dsend', 'Przytrzymaj, aby potwierdzić', true)}<button class="pri out" data-a="dcancel">Anuluj</button></div>`;
};

// --- Kamera ---
let stream = null, recorder = null, chunks = [];
SCR.cam = () => {
  const k = S.cam;
  const scene = `<div class="scene"><svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L18 90 L30 112 L44 70 L60 108 L74 84 L90 116 L104 60 L120 104 L136 80 L150 110 L168 66 L184 106 L200 88 L214 114 L232 72 L248 108 L262 92 L280 118 L296 64 L312 104 L330 86 L346 112 L362 76 L380 108 L400 90 L400 300 L0 300Z" fill="#14181a"/><path d="M0 210 L400 190 L400 300 L0 300Z" fill="#0c0f11"/></svg></div>`;
  if (k.preview) return `<div class="scr" style="padding:0">${k.preview.type === 'video' && k.preview.url ? `<video class="camv" src="${k.preview.url}" autoplay loop muted playsinline></video>` : k.preview.url ? `<img class="camv" src="${k.preview.url}" alt="">` : scene}
<div class="ctop"><button class="ibtn glass round" data-a="camBack" aria-label="Wróć do aparatu">${ic(P.back)}</button><span class="chipg glass">${k.preview.type === 'video' ? 'Film' : 'Zdjęcie'} · ${k.preview.t}</span><span style="width:52px"></span></div>
<div class="cbot" style="gap:12px;padding:16px 16px calc(var(--sab) + 16px)"><label style="display:flex;flex-direction:column;gap:6px"><span class="lbl">Opis</span><input class="txt" data-in="camDesc" value="${esc(k.desc)}"></label>
<span class="lbl">Wyślij do</span><div class="chips">${Object.keys(k.tg).map((t) => `<button class="chip ${k.tg[t] ? 'on' : ''}" data-a="camTg" data-v="${t}">${t}</button>`).join('')}</div>
<button class="kv" data-a="go" data-v="map" style="background:none;border-left:0;border-right:0;border-bottom:0;color:var(--fg);cursor:pointer;width:100%"><span>Na mapie</span><span style="display:flex;align-items:center;gap:6px">52.6341, 20.5219${ic(P.next, 18)}</span></button>
${S.online ? '' : '<span style="font-size:14px;text-align:center">Offline · wyśle się po odzyskaniu sieci</span>'}<button class="pri" data-a="camSend">${S.online ? 'Wyślij' : 'Dodaj do kolejki'}</button></div></div>`;
  const live = k.mode === 'live', vid = k.mode === 'video';
  const streaming = live && k.live && S.online;
  const last = S.media.find((m) => m.url);
  return `<div class="scr" style="padding:0">${scene}<video class="camv" id="camv" autoplay muted playsinline style="${stream ? '' : 'display:none'}"></video>${k.flash ? '<span class="flash"></span>' : ''}
<div class="ctop"><button class="ibtn glass round" data-a="go" data-v="map" aria-label="Zamknij kamerę">${ic(P.x)}</button>
${vid ? `<span class="chipg glass ${k.rec ? 'live' : ''}">${k.rec ? '<span class="ldot"></span>' : ''}<span data-t="rec">${mm2(k.recS)}</span></span><span class="chipg glass">1080p</span>` : ''}
${live ? (streaming ? `<span class="chipg glass live"><span class="ldot"></span>NA ŻYWO · <span data-t="live">${mm2(k.liveS)}</span></span>` : `<span class="chipg glass">${S.online ? 'Transmisja zatrzymana' : 'Brak sieci'}</span>`) + `<span class="chipg glass">${S.online ? 'Auto · 720p' : 'Brak sieci'}</span>` : ''}
${!vid && !live ? `<span class="chipg glass">Odcinek II · 52.6341, 20.5219</span><button class="ibtn glass round" aria-label="Lampa błyskowa">${ic(P.bolt)}</button>` : ''}</div>
${streaming ? `<div class="glass" style="position:absolute;left:12px;top:calc(max(var(--sat),12px) + 64px);padding:10px 14px;display:flex;flex-direction:column;gap:4px;z-index:3"><span style="font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--mut)">OGLĄDAJĄ</span><span style="font-size:15px;font-weight:600">SK KP Płońsk</span><span style="font-size:15px;font-weight:600">SK KW Warszawa</span><span style="font-size:15px;font-weight:600">KDR · MF 570-11</span></div>` : ''}
<div class="cbot"><div class="modes">${[['photo', 'ZDJĘCIE'], ['video', 'FILM'], ['live', 'NA ŻYWO']].map(([m, l]) => `<button class="${k.mode === m ? (m === 'photo' ? 'on' : 'onr') : ''}" data-a="camMode" data-v="${m}">${l}</button>`).join('')}</div>
${live && !S.online ? '<span style="text-align:center;font-size:15px;font-weight:600">Brak sieci · nagraj film, wyśle się później</span>' : ''}
<div class="crow">
<button class="thumb" data-a="zdtab" data-v="Media" aria-label="Ostatnie">${last ? `<img src="${last.url}" alt="">` : ''}<b>${S.media.length}</b></button>
${!vid && !live ? `<button class="shut" data-a="shoot" aria-label="Zrób zdjęcie"><i></i></button>` : ''}
${vid ? `<button class="shut" data-a="rec" aria-label="${k.rec ? 'Zatrzymaj nagrywanie' : 'Nagrywaj'}"><i class="${k.rec ? 'rec' : 'go'}"></i></button>` : ''}
${live ? `<button class="shut" data-a="live" aria-label="${streaming ? 'Zakończ transmisję' : 'Rozpocznij transmisję'}" ${S.online ? '' : 'disabled'}><i class="${streaming ? 'rec' : 'go'}"></i></button>` : ''}
<button class="ibtn glass round" data-a="${live ? 'mute' : 'flipCam'}" aria-label="${live ? 'Wycisz mikrofon' : 'Przełącz kamerę'}">${ic(live ? P.mic : P.flip)}</button></div></div></div>`;
};
async function camStart() {
  if (stream || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); render(); }
  catch (e) { stream = null; }
}
function camStop() { if (recorder && recorder.state !== 'inactive') recorder.stop(); if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } }

// --- Karta zdarzenia ---
SCR.zd = () => {
  const tab = S.zd;
  const step = (l, t, done, lit) => `<div class="step ${lit ? 'lit' : ''}"><i class="${done ? 'done' : ''}"></i><span>${l}</span><small>${t}</small></div>`;
  let body = '';
  if (tab === 'Siły') body = FORCES.map(([g, rows, eta]) => `<div class="sec">${g}</div>${rows.map((r) => `<div class="v"><span><b>${r[0]}</b><small>${r[1]}</small></span>${eta ? `<strong>${r[2]}</strong>` : `<em>${r[2]}</em>`}</div>`).join('')}`).join('');
  if (tab === 'Zapotrzebowania') body = S.requests.slice().reverse().map((q) => `<div class="req"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:18px;font-weight:600">${esc(q.title)}</span><span style="font-size:14px;color:var(--mut)">${esc(q.sub)}</span></div>
<div class="steps">${q.stage === 0 ? step('W kolejce', q.t[0], false, false) + step('Przyjęte', '—', false, false) + step('Zadysponowano', '—', false, false) : step('Wysłane', q.t[0], q.stage >= 1, q.stage >= 2) + step('Przyjęte', q.t[1], q.stage >= 2, q.stage >= 3) + step('Zadysponowano', q.t[2], q.stage >= 3, false)}</div>
${q.note ? `<span style="font-size:15px;border-top:1px solid var(--line);padding-top:12px">${esc(q.note)}</span>` : ''}</div>`).join('');
  if (tab === 'Media') body = `${S.cam.live && S.online ? `<button class="livebar" data-a="go" data-v="cam" style="width:100%;cursor:pointer"><span style="display:flex;flex-direction:column;gap:2px;text-align:left"><span style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.08em"><span class="ldot" style="background:hsl(0,85%,60%)"></span>NA ŻYWO · ${mm2(S.cam.liveS)}</span><span style="font-size:16px;font-weight:600">DARIA 2 · odcinek II</span></span><span style="font-size:16px;font-weight:600">Oglądaj</span></button>` : `<button class="livebar" data-a="go" data-v="cam" style="width:100%;cursor:pointer"><span style="display:flex;flex-direction:column;gap:2px;text-align:left"><span style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.08em"><span class="ldot" style="background:hsl(0,85%,60%)"></span>NA ŻYWO · 03:12</span><span style="font-size:16px;font-weight:600">DARIA 2 · odcinek II</span></span><span style="font-size:16px;font-weight:600">Oglądaj</span></button>`}
<div class="sec">Zdjęcia i filmy</div><div class="mgrid">${S.media.map((m) => `<div>${m.type === 'video' && m.url ? `<video src="${m.url}" muted playsinline></video>` : m.url ? `<img src="${m.url}" alt="">` : ''}<span>${m.t}</span>${m.type === 'video' ? `<em>${m.len}</em>` : ''}</div>`).join('')}
${[['15:18', 62], ['15:17', 40, '0:42'], ['15:05', 30], ['14:51', 70], ['14:33', 50, '1:15'], ['14:02', 45]].map(([t, x, len]) => `<div style="background:radial-gradient(70% 60% at ${x}% 38%,#8f928f,#3c4245 70%,#23292c)"><span>${t}</span>${len ? `<em>${len}</em>` : ''}</div>`).join('')}</div>`;
  if (tab === 'Oś czasu') {
    const tl = [['13:30', 'Zgłoszenie zdarzenia', 'SK KP Płońsk · SWD'], ['13:38', 'Pierwsze siły na miejscu', 'OSP KSRG Kołoząb'], ['13:41', 'KDR przejmuje dowodzenie', 'mł. kpt. Adam Nowak · JRG Płońsk'], ['14:20', 'Podział na odcinki I i II', 'KDR'], ['14:58', 'Zapotrzebowanie: 2× GCBA, 1× SCW, śmigłowiec', 'KDR · z aplikacji'], ['15:01', 'Zapotrzebowanie przyjęte', 'SK KP Płońsk'], ['15:09', 'Zadysponowano siły', 'SK KW Warszawa'], ['15:12', 'Zapotrzebowanie: zmiana ratowników', 'KDR · z aplikacji']].concat(S.events.map((e) => [e.t, e.what, e.who]));
    body = `<div class="tln" style="padding-top:8px">${tl.map(([t, w, who]) => `<time>${t}</time><div>${esc(w)}<small>${esc(who)}</small></div>`).join('')}</div>`;
  }
  return `<div class="scr"><div style="padding:12px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:none"><span class="lbl">Pożar lasu · SWD 1428/2026</span><span style="font-size:30px;font-weight:600;line-height:1.15">Kołoząb, gm. Sochocin</span><span style="font-size:15px;color:var(--mut)">Od 13:30 · KDR mł. kpt. Adam Nowak · MF 570-11</span></div>
<div class="tabs" role="tablist">${['Siły', 'Zapotrzebowania', 'Media', 'Oś czasu'].map((t) => `<button role="tab" aria-selected="${tab === t}" class="${tab === t ? 'on' : ''}" data-a="zdtab" data-v="${t}">${t}</button>`).join('')}</div>
<div class="body" style="padding:4px 16px 120px">${body}</div></div>${pill('zd')}`;
};

// --- Osoby w zdarzeniu ---
SCR.osoby = () => {
  const o = S.osoby; const q = o.q.toLowerCase();
  const list = PEOPLE.filter((p) => (o.scope === 'Wszyscy' || p[0] === o.scope) && (!q || [p[1], p[2], p[3], p[4]].join(' ').toLowerCase().includes(q)));
  const groups = [...new Set(list.map((p) => p[0]))];
  return `<div class="scr"><div style="padding:12px 16px;display:flex;flex-direction:column;gap:12px;flex:none">
<span style="display:flex;flex-direction:column;gap:4px"><span class="lbl">Pożar lasu · Kołoząb</span><span style="font-size:30px;font-weight:600;line-height:1.15">Osoby w zdarzeniu</span></span>
<label style="position:relative;display:block"><span style="position:absolute;left:14px;top:15px;color:var(--mut)">${ic(P.search)}</span><input class="txt" type="search" data-in="osq" aria-label="Szukaj osoby w zdarzeniu" placeholder="Nazwisko, funkcja, jednostka, kryptonim" value="${esc(o.q)}" style="padding-left:46px"></label>
<div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr))">${['Kierowanie', 'Zastępy', 'Współdziałanie', 'Wszyscy'].map((s) => `<button class="${o.scope === s ? 'on' : ''}" style="font-size:14px" data-a="osScope" data-v="${s}">${s}</button>`).join('')}</div></div>
<div class="body" style="padding:0 16px 120px" id="oslist">${groups.map((g) => `<div class="sec">${g}</div>${list.filter((p) => p[0] === g).map((p) => `<div class="p"><a class="who" href="tel:+48600000${p[5]}"><span class="fn">${p[1]}</span><span class="nm">${p[2]}</span><span class="meta"><span class="${p[6] === 'Na miejscu' ? 'on' : 'go'}">${p[6]}</span><span>${p[3]}</span><span>${p[4]}</span></span><span class="tel">+48 600 000 ${p[5]}</span></a><a class="call" href="tel:+48600000${p[5]}" aria-label="Zadzwoń: ${esc(p[1])}">${ic(P.phone)}</a></div>`).join('')}`).join('') || '<div class="empty">Brak osób</div>'}
<div style="padding-top:16px;font-size:13px;color:var(--mut)">${S.online ? 'Zsynchronizowano ' + hhmm(simS()) : 'Offline · lista z 15:06'}</div></div></div>${pill('')}`;
};

// --- Karta manipulacyjna ---
SCR.karta = () => `<div class="scr"><div style="padding:12px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:none"><span class="lbl">Pożar lasu · Kołoząb · od 14:20</span><span style="font-size:30px;font-weight:600;line-height:1.15">Karta manipulacyjna</span><span style="font-size:15px;color:var(--mut)">Podział działań wg łączności · Ty: DARIA 2</span></div>
<div class="body" style="padding:0 16px 120px">${NODES.map(([lvl, role, name, who, ch, use, signs, mine]) => `<div class="lvl" style="padding-left:${lvl * 18}px">${lvl ? `<span class="ln" style="left:${lvl * 18 - 10}px"></span>` : ''}<div class="node ${mine ? 'mine' : ''}"><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="k">${role}</span><span class="t">${name}</span><span class="w">${who}</span>${signs.length ? `<span class="cs">${signs.map(([a, b]) => `<span>${a} <em>${b}</em></span>`).join('')}</span>` : ''}</span><span class="ch"><b>${ch}</b><small>${use}</small></span></div></div>`).join('')}
<div class="sec" style="padding-top:20px">Sygnały</div><div class="node" style="align-items:center"><span class="t">RATUNEK</span><span class="w" style="text-align:right">kryptonim alarmowy · każdy kanał</span></div><div class="node" style="align-items:center"><span class="t">PŁOŃSK 998</span><span class="w" style="text-align:right">siły spoza powiatu · zgłoszenie na KSW</span></div>
<div style="padding-top:16px;font-size:13px;color:var(--mut)">${S.online ? 'Zsynchronizowano 15:12' : 'Offline · karta z 14:20'}</div></div></div>${pill('')}`;

// --- Czas pracy ---
function monUnits() {
  const now = simS();
  return UNITS.map(([code, unit, crew, from]) => { const [h, m] = from.split(':').map(Number); const min = (now - (h * 3600 + m * 60)) / 60; const over = min >= S.mon.limit; return { code, unit, crew, from, over, dur: Math.floor(min / 60) + ' h ' + String(Math.floor(min % 60)).padStart(2, '0') + ' min', pct: Math.min(100, Math.round(min / S.mon.limit * 100)) }; });
}
SCR.mon = () => {
  const M = S.mon, now = simS(), RATE = 8; const units = monUnits();
  const anyOver = units.some((u) => u.over), anyAl = M.roty.some((r) => r.alarm);
  let body = '';
  if (M.tab === 'W działaniach') body = `<span class="lbl" style="padding-top:4px">Zmiana po</span><div class="chips" style="padding-top:8px">${[[60, '1 h'], [90, '1 h 30'], [120, '2 h'], [240, '4 h']].map(([v, l]) => `<button class="chip ${M.limit === v ? 'on' : ''}" data-a="monLimit" data-v="${v}">${l}</button>`).join('')}</div>
<div class="sec">Zastępy w działaniach · ${units.reduce((a, u) => a + u.crew, 0)} ratowników</div>${units.map((u) => `<div class="u ${u.over ? 'over' : ''}"><div class="top"><span><b>${u.code}</b><small>${u.unit} · ${u.crew} os. · od ${u.from}</small></span><span style="text-align:right"><strong>${u.dur}</strong>${u.over ? '<span class="lb" style="display:block">DO ZMIANY</span>' : ''}</span></div><div class="bar"><i style="width:${u.pct}%"></i></div></div>`).join('')}`;
  else body = `<span class="lbl" style="padding-top:4px">Strefa zagrożenia · odcinek II · zabudowa Kołoząb</span>${M.roty.map((o) => {
    const left = Math.max(0, (o.bar - 50) / RATE * 60 - (now - o.readS)); const total = (o.bar0 - 50) / RATE * 60;
    if (!o.alarm && left <= 0) o.alarm = true;
    return `<div class="rota ${o.alarm ? 'alarm' : ''}"><div class="top"><span><b>${o.name}</b><small>${o.people}</small><small>${o.alarm ? 'Brak kontaktu · ostatni odczyt ' + o.bar + ' bar o ' + hhmm(o.readS) : 'Wejście ' + hhmm(o.inAt) + ' · ' + o.bar0 + ' → ' + o.bar + ' bar (' + hhmm(o.readS) + ')'}</small></span><span class="clock">${o.alarm ? mmss(now - o.lastContact) : mmss(left)}<em>${o.alarm ? 'BEZ KONTAKTU' : 'DO WYJŚCIA'}</em></span></div>
<div class="bar"><i style="width:${o.alarm ? 100 : Math.max(0, Math.min(100, Math.round(left / total * 100)))}%"></i></div>
${o.alarm ? `<div class="acts"><button class="act r" data-a="rotaCall" data-v="${o.id}">Wywołaj rotę</button><button class="act" style="border-color:rgba(255,255,255,.5)" data-a="go" data-v="dang">Rota RIT</button></div>` : `<div class="acts"><button class="act" data-a="rotaRead" data-v="${o.id}">Odczyt ciśnienia</button><button class="act w" data-a="rotaExit" data-v="${o.id}">Wyjście</button></div>`}</div>`;
  }).join('') || '<div class="empty">Brak rot w strefie</div>'}`;
  return `<div class="scr"><div style="padding:12px 16px;display:flex;flex-direction:column;gap:6px;flex:none"><span class="lbl">Pożar lasu · Kołoząb</span><span style="font-size:30px;font-weight:600;line-height:1.15">Czas pracy</span></div>
<div class="tabs" role="tablist">${[['W działaniach', anyOver], ['W strefie', anyAl]].map(([t, a]) => `<button role="tab" aria-selected="${M.tab === t}" class="${M.tab === t ? 'on' : ''}" data-a="monTab" data-v="${t}">${t}${a ? '<i></i>' : ''}</button>`).join('')}</div>
<div class="body" style="padding:12px 16px 200px;display:flex;flex-direction:column">${body}</div></div>
<div class="fab">${M.tab === 'W działaniach' ? '<button class="pri" data-a="zapLog">Zapotrzebuj zmianę ratowników</button>' : `<button class="pri" data-a="rotaIn">${ic(P.plus)}Wejście roty</button>`}</div>${pill('')}`;
};

// --- Mapy offline ---
const PRESETS = { 'Zdarzenie 5 km': [190, 230, 38, 'Obszar zdarzenia'], 'Gmina Sochocin': [260, 330, 64, 'Gmina Sochocin'], 'Powiat płoński': [330, 440, 96, 'Powiat płoński'] };
SCR.area = () => {
  const m = S.maps; const [w, h, mb0, label] = PRESETS[m.preset];
  const v = S.vb.area || (S.vb.area = { x: 0, y: 0, w: 412, h: 915 });
  const k = 412 / v.w; const mb = Math.max(4, Math.round(mb0 / (k * k)));
  return `<div class="scr" style="padding:0">${mapSvg('area', { x: 0, y: 0, w: 412, h: 915 }, '', false)}
<div class="frame" style="width:${w}px;height:${h}px"><i style="left:-4px;top:-4px;border-width:4px 0 0 4px"></i><i style="right:-4px;top:-4px;border-width:4px 4px 0 0"></i><i style="left:-4px;bottom:-4px;border-width:0 0 4px 4px"></i><i style="right:-4px;bottom:-4px;border-width:0 4px 4px 0"></i></div></div>
<div style="position:absolute;left:12px;top:calc(max(var(--sat),12px) + 4px);z-index:3"><button class="ibtn glass round" data-a="go" data-v="maps" aria-label="Zamknij">${ic(P.x)}</button></div>
<div class="glass" style="position:absolute;right:12px;top:40%;display:flex;flex-direction:column;z-index:3"><button class="ibtn" data-a="areaZoom" data-v="0.8" aria-label="Przybliż">${ic(P.plus)}</button><button class="ibtn" data-a="areaZoom" data-v="1.25" aria-label="Oddal" style="border-top:1px solid var(--line)">${ic(P.minus)}</button></div>
<div class="glass" style="position:absolute;left:12px;right:12px;bottom:calc(var(--sab) + 16px);padding:16px;display:flex;flex-direction:column;gap:12px;z-index:3"><span style="font-size:22px;font-weight:600">Pobrać ten obszar?</span><span style="font-size:15px;color:var(--mut)" data-t="areaInfo">${Math.abs(k - 1) < 0.01 ? label : 'Wybrany obszar'} · ok. ${mb} MB · wolne 11,2 GB</span>
<div class="chips">${Object.keys(PRESETS).map((p) => `<button class="chip ${m.preset === p ? 'on' : ''}" data-a="areaPreset" data-v="${p}">${p}</button>`).join('')}</div><button class="pri" data-a="dlStart" data-v="${Math.abs(k - 1) < 0.01 ? label : 'Wybrany obszar'}">Pobierz</button></div>`;
};
SCR.maps = () => {
  const m = S.maps;
  return `<div class="scr"><div style="padding:0 16px;display:flex;flex-direction:column;gap:6px;flex:none"><div style="margin-left:-8px"><button class="ibtn" data-a="go" data-v="map" aria-label="Wstecz">${ic(P.back)}</button></div><span style="font-size:30px;font-weight:600;line-height:1.15">Mapy offline</span><span style="font-size:15px;color:var(--mut)">${m.saved.length} obszary · wolne 11,2 GB</span></div>
<div class="body" style="padding:0 16px 40px">
${m.dl ? `<div style="display:flex;flex-direction:column;gap:8px;padding:14px 0 6px"><div style="display:flex;justify-content:space-between;font-size:16px"><b style="font-weight:600">${esc(m.dl)}</b><span data-t="dlpct">${m.pct}%</span></div><div class="bar"><i data-t="dlbar" style="width:${m.pct}%"></i></div><span style="font-size:14px;color:var(--mut)">${S.online ? 'LTE' : 'Wstrzymane · brak sieci'}</span></div>` : ''}
<div class="lbl" style="padding-top:14px">Pobrane</div>${m.saved.map(([n, i], idx) => `<div class="mrow"><span><b>${esc(n)}</b><small>${esc(i)}</small></span><button class="sbtn" data-a="mapDel" data-v="${idx}">Usuń</button></div>`).join('')}
<div class="mrow" style="border-bottom:1px solid var(--line)"><span><b>Pobieraj automatycznie przy dysponowaniu</b><small>obszar 5 km wokół zdarzenia</small></span><button class="sw ${m.auto ? 'on' : 'off'}" role="switch" aria-checked="${m.auto}" data-a="mapAuto"><i></i></button></div>
<button class="pri out" data-a="go" data-v="area" style="margin-top:14px">Wybierz obszar na mapie</button></div></div>`;
};

// --- Widok SK KP/KM ---
SCR.sk = () => {
  const pend = pendingSK(); const r = pend[0];
  const sheet = r ? `<div class="sheet sk"><span style="align-self:center;width:40px;height:5px;border-radius:3px;background:#5a656b"></span>
<div style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600"><span style="width:10px;height:10px;border-radius:999px;background:var(--red)"></span>Czeka na przyjęcie${pend.length > 1 ? ' · ' + pend.length + ' zgłoszenia' : ''}</div>
<div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:26px;font-weight:600;line-height:1.15">Zgłoszenie z terenu</span><span style="font-size:15px;color:var(--mut)">${esc(r.from || 'KDR mł. kpt. Adam Nowak · MF 570-11')} · Pożar lasu, Kołoząb</span></div>
<div><div class="row"><span>Rodzaj i wielkość sił</span><span>${esc(r.title)}</span></div><div class="row"><span>PPSiS</span><span>${esc(r.ppsis || 'DW 632, Kołoząb')}</span></div><div class="row"><span>Czas</span><span>${esc(r.time || 'Niezwłocznie')}</span></div><div class="row"><span>Cel</span><span>${esc(r.goal || '—')}</span></div></div>
<div style="display:flex;gap:10px"><button class="pri" data-a="skAccept" data-v="${r.id}" style="flex:1">Przyjmij</button><a class="pri out" href="tel:+48600000101" aria-label="Zadzwoń do KDR" style="width:60px;flex:none;padding:0">${ic(P.phone)}</a></div></div>`
    : `<div class="sheet sk"><span style="font-size:22px;font-weight:600">Brak zgłoszeń z terenu</span>${S.skLast ? `<button class="pri" data-a="skReports">Wystaw zapotrzebowanie w Reports</button>` : ''}<button class="pri out" data-a="go" data-v="map">Wróć do mapy</button></div>`;
  return `<div class="scr" style="background:${C().bg};padding:0">${mapSvg('main', { x: 0, y: 0, w: 412, h: 915 })}</div>
<div style="position:absolute;left:12px;top:calc(max(var(--sat),12px) + 4px);z-index:5"><button class="ibtn glass round" data-a="go" data-v="map" aria-label="Wstecz">${ic(P.back)}</button></div>${sheet}`;
};

// ---------- panel sterowania prototypem ----------
function ctlHtml(inApp) {
  const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${S[k] === v ? 'on' : ''}" data-a="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  return `${inApp ? `<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:22px;font-weight:600">Sterowanie prototypem</span><button class="ibtn" data-a="ctlClose" aria-label="Zamknij">${ic(P.x)}</button></div>` : '<a href="../index.html" style="color:#a9b3b8;font-size:13px">← Koncepcje Reports</a><h3>Sterowanie prototypem</h3>'}
<span>Rola</span>${seg('role', [['KDR', 'KDR'], ['SK KP/KM', 'SK KP/KM'], ['SK KW', 'SK KW']])}
<span>Sieć</span>${seg('online', [[true, 'Online'], [false, 'Offline']])}
<span>Podkład mapy</span>${seg('basemap', [['osm', 'OSM kolor'], ['dark', 'Ciemny']])}
${inApp ? '' : `<span>Ramka</span>${seg('platform', [['iOS', 'iPhone'], ['Android', 'Android']])}`}
<span>Symulacje</span>
<button class="pri out" data-a="simAlarm">Alarm przychodzący</button>
<button class="pri out" data-a="simDojazd">Dysponowanie · dojazd</button>
<button class="pri out" data-a="simReset">Wyczyść dane prototypu</button>
<span style="font-size:12px;line-height:1.4">Zegar symulacji: <b data-t="clock" style="color:#e6ecee">${hhmm(simS())}</b>. Na telefonie panel otwiera przytrzymanie przycisku (R).</span>`;
}

// ---------- render ----------
const app = $('#app'), ctl = $('#ctl');
let lastScreen = null;
function render() {
  app.classList.toggle('and', S.platform === 'Android');
  const scr = (SCR[S.screen] || SCR.map)();
  app.innerHTML = `<div class="sbar"><span data-t="clock">${hhmm(simS())}</span><span class="cut"></span><span>${S.online ? 'LTE' : 'Offline'}</span></div>${scr}${S.toast ? `<div class="toast glass" role="status" style="${S.toast.red ? 'background:hsl(0,80%,44%);border-color:hsl(0,80%,44%)' : ''}">${ic(S.toast.red ? P.warn : P.check, 18)}<span>${esc(S.toast.msg)}</span></div>` : ''}${S.overlay === 'ctl' ? `<div class="ctlov">${ctlHtml(true)}</div>` : ''}<span class="homebar"></span>`;
  ctl.innerHTML = ctlHtml(false);
  app.querySelectorAll('svg[data-pz]').forEach(attachPanZoom);
  const ps = app.querySelector('svg[data-pz="ppsis"]'); if (ps) ps.addEventListener('pz', () => { const v = S.vb.ppsis; const el = app.querySelector('[data-t="ppsis"]'); if (el) el.textContent = (52.6312 - (v.y + v.h / 2 - 370) * 0.00012).toFixed(4) + ', ' + (20.5284 + (v.x + v.w / 2 - 205) * 0.00018).toFixed(4); });
  const ar = app.querySelector('svg[data-pz="area"]'); if (ar) ar.addEventListener('pz', () => { const el = app.querySelector('[data-t="areaInfo"]'); const [, , mb0] = PRESETS[S.maps.preset]; const k = 412 / S.vb.area.w; if (el) el.textContent = (Math.abs(k - 1) < 0.01 ? PRESETS[S.maps.preset][3] : 'Wybrany obszar') + ' · ok. ' + Math.max(4, Math.round(mb0 / (k * k))) + ' MB · wolne 11,2 GB'; });
  const v = $('#camv'); if (v && stream) { v.srcObject = stream; v.style.display = ''; }
  if (S.screen === 'cam' && lastScreen !== 'cam') camStart();
  if (S.screen !== 'cam' && lastScreen === 'cam') camStop();
  lastScreen = S.screen;
}

// ---------- akcje ----------
const prevStack = [];
const go = (to) => { if (to !== S.screen) prevStack.push(S.screen); S.screen = to; S.overlay = null; S.toast = S.toast && S.toast.keep ? S.toast : S.toast; if (to === 'zap' && S.zap.sent) Object.assign(S.zap, { step: 0, sent: null }); if (to === 'dang' && S.dang.sent) Object.assign(S.dang, { step: 0, sent: null, kdrAck: false, skAck: false }); window.scrollTo(0, 0); render(); };
const A = {
  go: (v) => go(v),
  back: () => {
    if (S.screen === 'zap' && S.zap.step > 0) { S.zap.step--; return render(); }
    if (S.screen === 'dang' && S.dang.step > 0) { S.dang.step--; return render(); }
    go('map');
  },
  menu: () => { S.overlay = S.overlay === 'menu' ? null : 'menu'; if (S.screen !== 'map') { S.screen = 'map'; } render(); },
  layers: () => { S.overlay = S.overlay === 'layers' ? null : 'layers'; render(); },
  layersFromMenu: () => { S.screen = 'map'; S.overlay = 'layers'; render(); },
  layer: (v) => { S.layers[v] = !S.layers[v]; render(); },
  locate: () => { S.vb.main = { x: 232 - 206, y: 352 - 457, w: 412, h: 915 }; render(); },
  north: () => { S.vb.main = { x: 0, y: 0, w: 412, h: 915 }; render(); },
  ack: () => { S.alarmAcked = true; addEvent('Potwierdzono odbiór alarmu', S.role); render(); },
  zdtab: (v) => { S.zd = v; S.screen = 'zd'; S.overlay = null; render(); },
  // zapotrzebuj
  zcat: (v) => { S.zap.sel[v] = !S.zap.sel[v]; render(); },
  znext: () => { S.zap.step++; render(); },
  zn: (v, el) => { const d = +el.dataset.d; S.zap.n[v] = Math.max(0, (S.zap.n[v] || 0) + d); render(); },
  zchip: (v) => { S.zap.chips[v] = !S.zap.chips[v]; render(); },
  zgoal: (v) => { S.zap.goals[v] = !S.zap.goals[v]; render(); },
  znow: (v) => { S.zap.now = v === '1'; render(); },
  zat: (v) => { S.zap.at = v; render(); },
  ppsisMe: () => { S.vb.ppsis = { x: 40, y: 250, w: 330, h: 240 }; render(); },
  zsend: () => {
    const z = S.zap; const sum = zapSummary(); const t = hhmm(simS()); const goals = GOALS.filter((g) => z.goals[g]);
    const r = { id: Date.now(), title: sum.filter((x) => /×/.test(x)).join(', ') || sum.join(', '), sub: (sum.filter((x) => !/×/.test(x)).join(', ') || 'Zapotrzebowanie') + ' · PPSiS DW 632', stage: S.online ? 1 : 0, t: [t, '—', '—'], note: '', auto: true, sentAt: Date.now(), from: 'KDR mł. kpt. Adam Nowak · MF 570-11', ppsis: 'DW 632, Kołoząb', time: z.now ? 'Niezwłocznie' : z.at, goal: goals.join(', ') || '—' };
    S.requests.push(r); z.sent = r; addEvent('Zapotrzebowanie: ' + r.title, 'KDR · z aplikacji'); persist(); render();
  },
  zdone: () => { Object.assign(S.zap, { step: 0, sent: null }); go('map'); },
  zwithdraw: () => { S.requests = S.requests.filter((r) => r !== S.zap.sent); Object.assign(S.zap, { step: 0, sent: null }); persist(); toast('Wycofano z kolejki'); go('map'); },
  zapLog: () => { Object.assign(S.zap, { step: 1, sent: null, sel: { log: true }, n: { 'Zmiana ratowników (sekcje)': 2 } }); go('zap'); S.zap.step = 1; render(); },
  // niebezpieczeństwo
  dtype: (v) => { S.dang.type = v; render(); },
  dnext: () => { S.dang.step++; render(); },
  drad: (v) => { S.dang.rad = v; render(); },
  dsec: (v) => { S.dang.sector = v; render(); },
  dangMe: () => { S.vb.dang = { x: 20, y: 90, w: 300, h: 330 }; render(); },
  darm: () => { S.dang.step = 3; render(); },
  dcancel: () => { S.dang.step = 2; render(); },
  dsend: () => {
    const d = S.dang; d.sent = hhmm(simS()); addEvent('NIEBEZPIECZEŃSTWO: ' + d.type, 'DARIA 2 · ' + d.sector); render();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    setTimeout(() => { if (d.sent) { d.kdrAck = hhmm(simS()); render(); } }, 3000);
    setTimeout(() => { if (d.sent) { d.skAck = hhmm(simS()); render(); } }, 7000);
  },
  dangDone: () => { Object.assign(S.dang, { step: 0, sent: null, kdrAck: false, skAck: false }); go('map'); },
  // kamera
  camMode: (v) => { if (S.cam.rec) A.rec(); S.cam.mode = v; render(); },
  shoot: () => {
    const k = S.cam; let url = null; const v = $('#camv');
    if (stream && v && v.videoWidth) { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); url = c.toDataURL('image/jpeg', 0.8); }
    k.flash = true; render(); setTimeout(() => { k.flash = false; k.preview = { type: 'photo', url, t: hhmm(simS()) }; render(); }, 120);
  },
  rec: () => {
    const k = S.cam;
    if (!k.rec) {
      k.rec = true; k.recS = 0; chunks = [];
      if (stream && window.MediaRecorder) { try { recorder = new MediaRecorder(stream); recorder.ondataavailable = (e) => chunks.push(e.data); recorder.start(); } catch (e) { recorder = null; } }
      render();
    } else {
      k.rec = false; const len = mmss(k.recS); const t = hhmm(simS());
      const done = (url) => { k.preview = { type: 'video', url, t, len }; render(); };
      if (recorder && recorder.state !== 'inactive') { recorder.onstop = () => done(URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'video/webm' }))); recorder.stop(); } else done(null);
    }
  },
  live: () => { const k = S.cam; k.live = !k.live; if (k.live) { k.liveS = 0; addEvent('Transmisja na żywo', 'DARIA 2 · odcinek II'); } render(); },
  mute: () => toast('Mikrofon wyciszony'),
  flipCam: () => toast('Przełączono kamerę'),
  camBack: () => { S.cam.preview = null; render(); },
  camTg: (v) => { S.cam.tg[v] = !S.cam.tg[v]; render(); },
  camSend: () => { const p = S.cam.preview; S.media.unshift({ type: p.type, url: p.url, t: p.t, len: p.len || '' }); addEvent((p.type === 'video' ? 'Film' : 'Zdjęcie') + ': ' + S.cam.desc, 'DARIA 2'); S.cam.preview = null; toast(S.online ? 'Wysłano do karty zdarzenia' : 'Dodano do kolejki'); },
  // osoby
  osScope: (v) => { S.osoby.scope = v; render(); },
  // czas pracy
  monTab: (v) => { S.mon.tab = v; render(); },
  monLimit: (v) => { S.mon.limit = +v; render(); },
  rotaRead: (v) => { const o = S.mon.roty.find((r) => r.id == v); o.bar = Math.max(50, o.bar - 20); o.readS = simS(); o.lastContact = simS(); render(); },
  rotaExit: (v) => { S.mon.roty = S.mon.roty.filter((r) => r.id != v); render(); },
  rotaCall: (v) => { const o = S.mon.roty.find((r) => r.id == v); o.alarm = false; o.lastContact = simS(); o.readS = simS(); o.bar = Math.max(o.bar, 120); toast('Rota odpowiedziała'); },
  rotaIn: () => { S.mon.roty.push({ id: Date.now(), name: 'Rota ' + (S.mon.roty.length + 1) + ' · DARIA 2', people: 'skład do uzupełnienia', inAt: simS(), bar0: 300, bar: 300, readS: simS(), lastContact: simS(), alarm: false }); render(); },
  // mapy offline
  dojazdHide: () => { S.dojazdHidden = true; render(); },
  dlStart: (v) => { S.maps.dl = v || 'Obszar zdarzenia'; S.maps.pct = 0; S.dojazdHidden = true; go('maps'); },
  areaPreset: (v) => { S.maps.preset = v; S.vb.area = { x: 0, y: 0, w: 412, h: 915 }; render(); },
  areaZoom: (v) => { const a = S.vb.area; const f = +v; const cx = a.x + a.w / 2, cy = a.y + a.h / 2; a.w *= f; a.h *= f; a.x = cx - a.w / 2; a.y = cy - a.h / 2; render(); },
  mapDel: (v) => { S.maps.saved.splice(+v, 1); persist(); render(); },
  mapAuto: () => { S.maps.auto = !S.maps.auto; render(); },
  // SK
  skAccept: (v) => { const r = S.requests.find((x) => x.id == v); r.stage = 2; r.t[1] = hhmm(simS()) + ' · SK KP'; S.skLast = r; addEvent('Zapotrzebuj przyjęte: ' + r.title, 'SK KP Płońsk'); persist(); toast('Przyjęto · KDR widzi potwierdzenie'); },
  skReports: () => toast('Otwarto formularz zapotrzebowania w Reports'),
  // sterowanie
  set: (v, el) => { const k = el.dataset.k; const val = v === 'true' ? true : v === 'false' ? false : v; const wasOff = !S.online; S[k] = val; if (k === 'online' && val && wasOff) flushQueue(); persist(); render(); },
  ctlClose: () => { S.overlay = null; render(); },
  simAlarm: () => { S.alarmIn = true; S.alarmAcked = false; S.screen = 'map'; S.overlay = null; if (navigator.vibrate) navigator.vibrate([300, 100, 300]); render(); toast('NIEBEZPIECZEŃSTWO · Odcinek II', true); },
  simDojazd: () => { S.dojazd = true; S.dojazdHidden = false; S.screen = 'map'; S.overlay = null; render(); },
  simReset: () => { try { Object.keys(localStorage).filter((k) => k.startsWith('psp-proto:')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* */ } location.reload(); }
};
function flushQueue() {
  const q = S.requests.filter((r) => r.stage === 0); if (!q.length) return;
  q.forEach((r) => { r.stage = 1; r.sentAt = Date.now(); r.t[0] = hhmm(simS()); });
  setTimeout(() => toast('Wysłano z kolejki: ' + q.length), 50);
}

// zdarzenia: klik, input, przytrzymanie
app.addEventListener('click', onClick); ctl.addEventListener('click', onClick);
function onClick(e) {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (suppressClick) { suppressClick = false; return; }
  const fn = A[el.dataset.a]; if (fn) { e.preventDefault(); fn(el.dataset.v, el); }
}
app.addEventListener('input', (e) => {
  const k = e.target.dataset.in; if (!k) return;
  if (k === 'znote') S.zap.note = e.target.value;
  if (k === 'camDesc') S.cam.desc = e.target.value;
  if (k === 'osq') { S.osoby.q = e.target.value; const pos = e.target.selectionStart; render(); const i = app.querySelector('[data-in="osq"]'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }
});
let holdT = null, longT = null, suppressClick = false;
app.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('[data-hold]');
  if (h) {
    e.preventDefault(); let p = 0; const bar = h.querySelector('i');
    holdT = setInterval(() => { p += 4; bar.style.width = p + '%'; if (p >= 100) { clearInterval(holdT); holdT = null; if (navigator.vibrate) navigator.vibrate(60); A[h.dataset.hold](); } }, 40);
    const stop = () => { if (holdT) { clearInterval(holdT); holdT = null; bar.style.width = '0%'; } h.removeEventListener('pointerup', stop); h.removeEventListener('pointerleave', stop); };
    h.addEventListener('pointerup', stop); h.addEventListener('pointerleave', stop);
  }
  const lg = e.target.closest('[data-hold-long]');
  if (lg) { longT = setTimeout(() => { longT = null; suppressClick = true; S.overlay = 'ctl'; render(); }, 600); const c = () => { if (longT) { clearTimeout(longT); longT = null; } lg.removeEventListener('pointerup', c); lg.removeEventListener('pointerleave', c); }; lg.addEventListener('pointerup', c); lg.addEventListener('pointerleave', c); }
});

// ---------- zegar symulacji ----------
setInterval(() => {
  const now = Date.now(); let changed = false;
  // automatyczny obieg zapotrzebowań (gdy nikt nie gra roli SK)
  S.requests.forEach((r) => {
    if (!r.auto || isSK() || r.stage === 0) return;
    if (r.stage === 1 && now - r.sentAt > 6000) { r.stage = 2; r.t[1] = hhmm(simS()) + ' · SK KP'; r.acceptedAt = now; changed = true; toast('SK KP Płońsk przyjęło zapotrzebowanie'); }
    else if (r.stage === 2 && r.acceptedAt && now - r.acceptedAt > 8000) { r.stage = 3; r.t[2] = hhmm(simS()); r.note = 'Zadysponowano: JRG Raciąż'; changed = true; addEvent('Zadysponowano siły', 'SK KP Płońsk'); toast('Zadysponowano: JRG Raciąż'); }
  });
  if (S.cam.rec) S.cam.recS++;
  if (S.cam.live && S.online) S.cam.liveS++;
  if (S.maps.dl && S.online) { S.maps.pct = Math.min(100, S.maps.pct + 5); if (S.maps.pct >= 100) { S.maps.saved.unshift([S.maps.dl, (PRESETS[S.maps.preset] || [0, 0, 38])[2] + ' MB · dziś ' + hhmm(simS())]); S.maps.dl = false; persist(); toast('Mapa offline pobrana'); changed = true; } }
  if (changed) persist();
  // odświeżenia bez utraty fokusu
  app.querySelectorAll('[data-t="clock"]').forEach((el) => { el.textContent = hhmm(simS()); });
  const sn = app.querySelector('[data-t="since"]'); if (sn) { const m = Math.floor((simS() - (13 * 3600 + 30 * 60)) / 60); sn.textContent = Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; }
  ctl.querySelectorAll('[data-t="clock"]').forEach((el) => { el.textContent = hhmm(simS()); });
  const r = app.querySelector('[data-t="rec"]'); if (r) r.textContent = mm2(S.cam.recS);
  const l = app.querySelector('[data-t="live"]'); if (l) l.textContent = mm2(S.cam.liveS);
  if (S.screen === 'maps' && S.maps.dl) { const a = app.querySelector('[data-t="dlpct"]'), b = app.querySelector('[data-t="dlbar"]'); if (a) a.textContent = S.maps.pct + '%'; if (b) b.style.width = S.maps.pct + '%'; }
  if (S.screen === 'mon' || changed && ['zd', 'map', 'maps'].includes(S.screen)) render();
}, 1000);

// ---------- start ----------
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
