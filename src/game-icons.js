/*
 * Original WORD QUEST INFINITY icon language.
 * Every symbol is drawn as a compact field-guide medallion so the UI never
 * falls back to platform-dependent emoji glyphs.
 */
const FRAME = '<circle cx="20" cy="20" r="17.2" fill="#f4eedf" stroke="#ae8749" stroke-width="1.45"/><circle cx="20" cy="20" r="13.5" fill="#e0e8d7" stroke="#aab99a" stroke-width=".8"/>';
const LINE = 'fill="none" stroke="#31533d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const GOLD = '#b48743';
const GREEN = '#31533d';
const BLUE = '#648da6';
const VIOLET = '#78699a';
const ICONS = Object.freeze({
  home: `<path d="m9 19 11-9 11 9v9H23v-7h-6v7H9z" fill="#d5b77a" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M7.5 18.8 20 8.5l12.5 10.3" ${LINE}/><path d="M25.5 12.4V9.5h3v5.4" ${LINE}/>`,
  adventure: `<path d="m9 11 8-3 7 3 7-3v19l-7 3-7-3-8 3z" fill="#d9e4d4" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M17 8v19m7-16v19" ${LINE}/><path d="m12 23 4-4 4 2 5-7" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/><circle cx="25" cy="14" r="1.8" fill="${GOLD}"/>`,
  inventory: `<path d="M11 12c0-4 3-6 9-6s9 2 9 6v17H11z" fill="#c7d8c4" stroke="${GREEN}" stroke-width="1.8"/><path d="M14 13h12v8H14z" fill="#f3e5bd" stroke="${GOLD}" stroke-width="1.5"/><path d="M16 12V9m8 3V9M15 25h10" ${LINE}/>`,
  status: `<circle cx="20" cy="13" r="5" fill="#e8c88a" stroke="${GREEN}" stroke-width="1.6"/><path d="M9 31c.8-6.2 4.5-9.2 11-9.2s10.2 3 11 9.2" fill="#c9d9c7" stroke="${GREEN}" stroke-width="1.8"/><path d="m29 8 1.7-3 1.7 3 3 .8-3 1.4-.8 3-1.2-3-3-.9z" fill="${GOLD}"/>`,
  skill: `<path d="m11 29 15-18 4 4-18 15z" fill="#c5d5e7" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="m25 8 1.4-4 1.5 4 4 1.5-4 1.4-1.5 4-1.4-4-4-1.4z" fill="#e2c17b" stroke="${GOLD}" stroke-width=".8"/><path d="m9 9 1-2 1 2 2 1-2 1-1 2-1-2-2-1z" fill="${GOLD}"/>`,
  shop: `<path d="M10 16h20v15H10z" fill="#e2d5b7" stroke="${GREEN}" stroke-width="1.8"/><path d="m8 15 3-7h18l3 7z" fill="#c77c58" stroke="${GREEN}" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 15c0 3 5 3 5 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 5 3 5 0" fill="none" stroke="#f5e6c4" stroke-width="1.7"/><path d="M17 22h6v9h-6z" fill="#f8f0dc" stroke="${GOLD}" stroke-width="1.3"/>`,
  forge: `<path d="M8 25h24l-3 6H11z" fill="#718b80" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="m12 23 5-8 4 2-5 8z" fill="#d7b875" stroke="${GREEN}" stroke-width="1.7"/><path d="m18 9 7 4-3 5-7-4z" fill="#c77d56" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M25 7 29 4m-1 8 4-1" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>`,
  character: `<path d="m10 29 17-19 3 3-17 19z" fill="#c6d6d0" stroke="${GREEN}" stroke-width="1.8"/><path d="m11 10 18 19-3 3L8 13z" fill="#e2c17b" stroke="${GREEN}" stroke-width="1.8"/><path d="m7 9 4-3 3 4-4 4zM26 26l4-4 4 4-4 4z" fill="#c17a58" stroke="${GREEN}" stroke-width="1.3"/>`,
  "weak-words": `<path d="M8 10c5-2 9-1 12 2 3-3 7-4 12-2v19c-5-2-9-1-12 2-3-3-7-4-12-2z" fill="#f5e8c7" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 12v19" ${LINE}/><path d="M11.5 16h5m-5 4h4m4-4h5m-5 4h6" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>`,
  menu: `<path d="M8 15h24v16H8z" fill="#e2d5b7" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="m7 15 13-9 13 9" fill="#c4d7c4" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M13 19h4v5h-4zm10 0h4v5h-4zM18 25h4v6h-4z" fill="#f4eedf" stroke="${GOLD}" stroke-width="1.2"/>`,
  settings: `<path d="m17 6 6 0 1 4 3 2 4-1 3 5-3 3v4l3 3-3 5-4-1-3 2-1 4h-6l-1-4-3-2-4 1-3-5 3-3v-4l-3-3 3-5 4 1 3-2z" transform="translate(-2 -3) scale(1.08)" fill="#d4dfca" stroke="${GREEN}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="20" cy="20" r="5" fill="#f3e6c5" stroke="${GOLD}" stroke-width="1.7"/>`,
  account: `<path d="M20 6 31 10v8c0 7-4.5 11-11 15-6.5-4-11-8-11-15v-8z" fill="#d3dfd0" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="16" r="3.2" fill="#e6c27b" stroke="${GREEN}" stroke-width="1.3"/><path d="M14.5 26c.7-3.8 2.5-5.5 5.5-5.5s4.8 1.7 5.5 5.5" ${LINE}/>`,
  leaf: `<path d="M10 28c-1-13 6-20 21-21 0 14-7 22-21 21z" fill="#b7d0a9" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 30c4-7 10-12 18-17" fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-linecap="round"/><path d="m17 22-1-6m7 1 4 1" ${LINE}/>`,
  weapon: `<path d="m12 28 16-18 4 4-18 16z" fill="#d8e4e0" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="m10 25 6 5m-9-2 5 5m14-17 4 4" ${LINE}/><path d="m26 9 4-3 3 3-3 4z" fill="#d7b36f" stroke="${GOLD}" stroke-width="1.2"/>`,
  shield: `<path d="M20 6 31 10v8c0 7-4.5 11-11 15-6.5-4-11-8-11-15v-8z" fill="#bfd6cb" stroke="${GREEN}" stroke-width="1.8"/><path d="m20 11 6 2v5c0 4-2.5 7-6 9-3.5-2-6-5-6-9v-5z" fill="#e6c77f" stroke="${GOLD}" stroke-width="1.2"/>`,
  armor: `<path d="M13 9 20 6l7 3 4 5-3 5-2 12H14l-2-12-3-5z" fill="#b8cfc9" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="m20 7-2 10 2 5 2-5z" fill="#e4c17b" stroke="${GOLD}" stroke-width="1.2"/><path d="M12 18h16" ${LINE}/>`,
  gem: `<path d="m20 6 9 5-2 13-7 7-7-7-2-13z" fill="#8eb8c1" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="m11 11 9-5 9 5-9 4z" fill="#d5e8e5" stroke="${GREEN}" stroke-width="1.2"/><path d="m20 15 7-4-2 13-5 7z" fill="#6d9bb2"/>`,
  potion: `<path d="M16 7h8m-7 0v7l-6 9c-2 4 1 7 4 7h10c3 0 6-3 4-7l-6-9V7" fill="#c8d9d0" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 24c4-2 7 2 14-1l2 4c.6 1.5-1 3-3 3H15c-3 0-4-2-2-6z" fill="#c87862"/><path d="M17 7h6" ${LINE}/>`,
  forest: `<path d="m20 5 10 13h-6l7 9H9l7-9h-6z" fill="#82a879" stroke="${GREEN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 27v6" stroke="${GREEN}" stroke-width="2.2" stroke-linecap="round"/><path d="m20 8 0 16" stroke="#c8dba9" stroke-width="1.2" stroke-linecap="round"/>`,
  ice: `<path d="m20 5 10 18-10 10L10 23z" fill="#c8e2e7" stroke="${BLUE}" stroke-width="1.8" stroke-linejoin="round"/><path d="m20 5 0 28m-10-10 20 0m-16-9 12 18m0-18L14 32" fill="none" stroke="#7daabc" stroke-width="1.25" stroke-linecap="round"/>`,
  lock: `<rect x="10" y="17" width="20" height="15" rx="3" fill="#d8d2bd" stroke="${GREEN}" stroke-width="1.7"/><path d="M14 17v-4a6 6 0 0 1 12 0v4" ${LINE}/><circle cx="20" cy="24" r="2" fill="${GOLD}"/><path d="M20 26v2" stroke="${GREEN}" stroke-width="1.6"/>`,
  crown: `<path d="m7 13 7 6 6-12 6 12 7-6-3 17H10z" fill="#e4c27d" stroke="${GOLD}" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 25h18" stroke="${GREEN}" stroke-width="1.7" stroke-linecap="round"/><circle cx="7" cy="12" r="2" fill="#c47b58"/><circle cx="20" cy="6" r="2" fill="#c47b58"/><circle cx="33" cy="12" r="2" fill="#c47b58"/>`,
  book: `<path d="M8 10c5-2 9-1 12 2 3-3 7-4 12-2v19c-5-2-9-1-12 2-3-3-7-4-12-2z" fill="#f4e3bd" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 12v19M12 17h5m-5 4h5m7-4h5m-5 4h5" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>`,
  coin: `<circle cx="20" cy="20" r="12" fill="#e6c276" stroke="${GOLD}" stroke-width="2"/><circle cx="20" cy="20" r="8" fill="#f4e5b9" stroke="#bf9a54" stroke-width="1.2"/><path d="M23 14c-5-2-8 1-8 4s2 3 5 4 4 4 0 5c-2 1-4 0-5-1m5-14v16" fill="none" stroke="${GREEN}" stroke-width="1.5" stroke-linecap="round"/>`,
  player: `<path d="M14 13a6 6 0 1 1 12 0c0 4-2.7 7-6 7s-6-3-6-7z" fill="#e6c181" stroke="${GREEN}" stroke-width="1.5"/><path d="M10 31c1-6 4-9 10-9s9 3 10 9" fill="#b8cfc1" stroke="${GREEN}" stroke-width="1.8"/><path d="m12 12 3-7 10 1 4 7-6-2-5 1z" fill="#6d8d70" stroke="${GREEN}" stroke-width="1.3"/>`,
  recovery: `<path d="M16 7h8m-7 0v7l-6 9c-2 4 1 7 4 7h10c3 0 6-3 4-7l-6-9V7" fill="#e9d5c8" stroke="${GREEN}" stroke-width="1.8"/><path d="M20 19v8m-4-4h8" stroke="#b85f4d" stroke-width="2.2" stroke-linecap="round"/>`,
  log: `<path d="M11 8h19v23H11z" fill="#f2e4c5" stroke="${GREEN}" stroke-width="1.7"/><path d="M15 14h11m-11 5h11m-11 5h8" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/><path d="M8 12H6v20h18v-1" ${LINE}/>`,
  boss: `<path d="M10 28 8 14l6 3 6-9 6 9 6-3-2 14-10 5z" fill="#c47b62" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="m14 18 3 2m9-2-3 2" stroke="#f6e6ca" stroke-width="2" stroke-linecap="round"/><path d="M17 27h6m-3-4v6" stroke="${GREEN}" stroke-width="1.7" stroke-linecap="round"/>`,
  "mini-boss": `<path d="m20 5 4 10 10 5-10 4-4 9-4-9-10-4 10-5z" fill="#e2c27d" stroke="${GOLD}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="20" r="3" fill="#f7efdf" stroke="${GREEN}" stroke-width="1.2"/>`,
  warning: `<path d="m20 5 15 27H5z" fill="#eed49a" stroke="#a66e38" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 14v8m0 4v.5" stroke="#724b2c" stroke-width="2.5" stroke-linecap="round"/>`,
  sound: `<path d="M8 16h6l8-6v20l-8-6H8z" fill="#c5d9c9" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="M26 15c3 3 3 7 0 10m3-14c5 5 5 13 0 18" fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-linecap="round"/>`,
  "sound-off": `<path d="M8 16h6l8-6v20l-8-6H8z" fill="#d1d6cf" stroke="${GREEN}" stroke-width="1.8" stroke-linejoin="round"/><path d="m27 15 7 10m0-10-7 10" stroke="#b66d58" stroke-width="2" stroke-linecap="round"/>`,
  "gou-swordsman": `<path d="m12 29 17-19 3 3-18 18z" fill="#dfaa71" stroke="#784d35" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 26 6 5m-9-2 5 5" ${LINE}/><path d="m8 8 2-4 2 4 4 2-4 2-2 4-2-4-4-2zm21 13 1.5-3 1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5z" fill="#d58a50"/>`,
  "regen-knight": `<path d="M20 6 31 10v8c0 7-4.5 11-11 15-6.5-4-11-8-11-15v-8z" fill="#b8d6c5" stroke="${GREEN}" stroke-width="1.8"/><path d="M20 13v13m-5-7h10" stroke="#4d9675" stroke-width="2" stroke-linecap="round"/><path d="m27 8 1.5-3 1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5z" fill="#c6a960"/>`,
  "shadow-blade": `<path d="m11 29 17-19 3 3-18 18z" fill="#c0b5d9" stroke="#5c4b7c" stroke-width="1.8" stroke-linejoin="round"/><path d="m10 25 6 5m-9-2 5 5" fill="none" stroke="#5c4b7c" stroke-width="1.8" stroke-linecap="round"/><path d="m24 8 2-4 2 4 4 2-4 2-2 4-2-4-4-2z" fill="#9884c7"/>`,
  "elemental-mage": `<circle cx="20" cy="20" r="10" fill="#c7d8e6" stroke="${BLUE}" stroke-width="1.8"/><path d="m20 9 3.5 8-3.5 3-3.5-3z" fill="#e8ca83"/><path d="M20 20 11 28m9-8 9 8m-9-8V31" fill="none" stroke="${BLUE}" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="8" r="2" fill="${GOLD}"/>`,
});
export const GAME_ICON_NAMES = Object.freeze(Object.keys(ICONS));

export function createGameIcon(name, extraClass = "") {
  const key = Object.hasOwn(ICONS, name) ? name : "skill";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("width", "1.42em");
  svg.setAttribute("height", "1.42em");
  svg.style.display = "inline-block";
  svg.style.verticalAlign = "-.28em";
  svg.setAttribute("class", ["wfq-game-icon", extraClass].filter(Boolean).join(" "));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = FRAME + ICONS[key];
  return svg;
}

export function mountGameIcons(root = document) {
  for (const slot of root.querySelectorAll("[data-game-icon]")) {
    slot.replaceChildren(createGameIcon(slot.dataset.gameIcon));
  }
}
