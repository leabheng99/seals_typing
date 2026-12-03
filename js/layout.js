/* ==========================================================
   Khmer (NiDA) keyboard layout + finger assignments
   n = normal, s = Shift, g = AltGr (Right Alt)
   ========================================================== */

const FINGERS = {
  LP: { hand: 'L', km: 'កូនដៃ',       en: 'pinky',  color: '#ef4444' },
  LR: { hand: 'L', km: 'ម្រាមនាង',     en: 'ring',   color: '#f97316' },
  LM: { hand: 'L', km: 'ម្រាមកណ្ដាល',  en: 'middle', color: '#eab308' },
  LI: { hand: 'L', km: 'ម្រាមចង្អុល',   en: 'index',  color: '#22c55e' },
  LT: { hand: 'L', km: 'មេដៃ',        en: 'thumb',  color: '#94a3b8' },
  RT: { hand: 'R', km: 'មេដៃ',        en: 'thumb',  color: '#94a3b8' },
  RI: { hand: 'R', km: 'ម្រាមចង្អុល',   en: 'index',  color: '#06b6d4' },
  RM: { hand: 'R', km: 'ម្រាមកណ្ដាល',  en: 'middle', color: '#3b82f6' },
  RR: { hand: 'R', km: 'ម្រាមនាង',     en: 'ring',   color: '#8b5cf6' },
  RP: { hand: 'R', km: 'កូនដៃ',       en: 'pinky',  color: '#ec4899' }
};

/* [code, width-in-key-units] — every row totals 15 units */
const KEY_ROWS = [
  [['Backquote',1],['Digit1',1],['Digit2',1],['Digit3',1],['Digit4',1],['Digit5',1],['Digit6',1],['Digit7',1],['Digit8',1],['Digit9',1],['Digit0',1],['Minus',1],['Equal',1],['Backspace',2]],
  [['Tab',1.5],['KeyQ',1],['KeyW',1],['KeyE',1],['KeyR',1],['KeyT',1],['KeyY',1],['KeyU',1],['KeyI',1],['KeyO',1],['KeyP',1],['BracketLeft',1],['BracketRight',1],['Backslash',1.5]],
  [['CapsLock',1.75],['KeyA',1],['KeyS',1],['KeyD',1],['KeyF',1],['KeyG',1],['KeyH',1],['KeyJ',1],['KeyK',1],['KeyL',1],['Semicolon',1],['Quote',1],['Enter',2.25]],
  [['ShiftLeft',2.25],['KeyZ',1],['KeyX',1],['KeyC',1],['KeyV',1],['KeyB',1],['KeyN',1],['KeyM',1],['Comma',1],['Period',1],['Slash',1],['ShiftRight',2.75]],
  [['ControlLeft',1.5],['MetaLeft',1.25],['AltLeft',1.25],['Space',7],['AltRight',1.25],['ContextMenu',1.25],['ControlRight',1.5]]
];

const KH_KEYS = {
  Backquote:   { l: '`',  n: '«', s: '»' },
  Digit1:      { l: '1',  n: '១', s: '!' },
  Digit2:      { l: '2',  n: '២', s: 'ៗ' },
  Digit3:      { l: '3',  n: '៣', s: '"' },
  Digit4:      { l: '4',  n: '៤', s: '៛' },
  Digit5:      { l: '5',  n: '៥', s: '%' },
  Digit6:      { l: '6',  n: '៦', s: '៍' },
  Digit7:      { l: '7',  n: '៧', s: '័' },
  Digit8:      { l: '8',  n: '៨', s: '៏' },
  Digit9:      { l: '9',  n: '៩', s: '(' },
  Digit0:      { l: '0',  n: '០', s: ')' },
  Minus:       { l: '-',  n: 'ឥ', s: '៌' },
  Equal:       { l: '=',  n: 'ឲ', s: '=' },
  KeyQ:        { l: 'q',  n: 'ឆ', s: 'ឈ' },
  KeyW:        { l: 'w',  n: 'ឹ', s: 'ឺ' },
  KeyE:        { l: 'e',  n: 'េ', s: 'ែ', g: 'ឯ' },
  KeyR:        { l: 'r',  n: 'រ', s: 'ឬ', g: 'ឫ' },
  KeyT:        { l: 't',  n: 'ត', s: 'ទ' },
  KeyY:        { l: 'y',  n: 'យ', s: 'ួ' },
  KeyU:        { l: 'u',  n: 'ុ', s: 'ូ' },
  KeyI:        { l: 'i',  n: 'ិ', s: 'ី', g: 'ឦ' },
  KeyO:        { l: 'o',  n: 'ោ', s: 'ៅ', g: 'ឱ' },
  KeyP:        { l: 'p',  n: 'ផ', s: 'ភ', g: 'ឰ' },
  BracketLeft: { l: '[',  n: 'ៀ', s: 'ឿ', g: 'ឩ' },
  BracketRight:{ l: ']',  n: 'ឪ', s: 'ឧ', g: 'ឳ' },
  Backslash:   { l: '\\', n: 'ឮ', s: 'ឭ' },
  KeyA:        { l: 'a',  n: 'ា', s: 'ាំ' },
  KeyS:        { l: 's',  n: 'ស', s: 'ៃ' },
  KeyD:        { l: 'd',  n: 'ដ', s: 'ឌ' },
  KeyF:        { l: 'f',  n: 'ថ', s: 'ធ' },
  KeyG:        { l: 'g',  n: 'ង', s: 'អ' },
  KeyH:        { l: 'h',  n: 'ហ', s: 'ះ' },
  KeyJ:        { l: 'j',  n: '្', s: 'ញ' },
  KeyK:        { l: 'k',  n: 'ក', s: 'គ' },
  KeyL:        { l: 'l',  n: 'ល', s: 'ឡ' },
  Semicolon:   { l: ';',  n: 'ើ', s: 'ោះ' },
  Quote:       { l: "'",  n: '់', s: '៉' },
  KeyZ:        { l: 'z',  n: 'ឋ', s: 'ឍ' },
  KeyX:        { l: 'x',  n: 'ខ', s: 'ឃ' },
  KeyC:        { l: 'c',  n: 'ច', s: 'ជ' },
  KeyV:        { l: 'v',  n: 'វ', s: 'េះ' },
  KeyB:        { l: 'b',  n: 'ប', s: 'ព' },
  KeyN:        { l: 'n',  n: 'ន', s: 'ណ' },
  KeyM:        { l: 'm',  n: 'ម', s: 'ំ' },
  Comma:       { l: ',',  n: 'ុំ', s: 'ុះ' },
  Period:      { l: '.',  n: '។', s: '៕' },
  Slash:       { l: '/',  n: '៊', s: '?' }
};

const SPECIAL_LABELS = {
  Backspace: '⌫', Tab: 'Tab ↹', CapsLock: 'Caps', Enter: 'Enter ↵',
  ShiftLeft: '⇧ Shift', ShiftRight: 'Shift ⇧', ControlLeft: 'Ctrl', MetaLeft: 'Win',
  AltLeft: 'Alt', Space: '', AltRight: 'AltGr', ContextMenu: '☰', ControlRight: 'Ctrl'
};

const FINGER_OF = (() => {
  const map = {};
  const set = (f, codes) => codes.split(' ').forEach(c => (map[c] = f));
  set('LP', 'Backquote Digit1 KeyQ KeyA KeyZ Tab CapsLock ShiftLeft ControlLeft');
  set('LR', 'Digit2 KeyW KeyS KeyX');
  set('LM', 'Digit3 KeyE KeyD KeyC');
  set('LI', 'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB');
  set('RI', 'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM');
  set('RM', 'Digit8 KeyI KeyK Comma');
  set('RR', 'Digit9 KeyO KeyL Period');
  set('RP', 'Digit0 Minus Equal Backspace KeyP BracketLeft BracketRight Backslash Semicolon Quote Enter Slash ShiftRight ControlRight');
  set('LT', 'AltLeft MetaLeft');
  set('RT', 'Space AltRight ContextMenu');
  return map;
})();

/* English — standard US QWERTY */
const EN_KEYS = (() => {
  const k = {};
  const sym = {
    Backquote: '`~', Digit1: '1!', Digit2: '2@', Digit3: '3#', Digit4: '4$', Digit5: '5%', Digit6: '6^',
    Digit7: '7&', Digit8: '8*', Digit9: '9(', Digit0: '0)', Minus: '-_', Equal: '=+',
    BracketLeft: '[{', BracketRight: ']}', Backslash: '\\|', Semicolon: ';:', Quote: '\'"',
    Comma: ',<', Period: '.>', Slash: '/?'
  };
  Object.entries(sym).forEach(([code, p]) => (k[code] = { l: p[0], n: p[0], s: p[1] }));
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(ch => (k['Key' + ch.toUpperCase()] = { l: ch, n: ch, s: ch.toUpperCase() }));
  return k;
})();

/* Reverse lookup: text -> key. Longest output first (e.g. "ាំ" = Shift+A). */
function buildEntries(keys) {
  const arr = [];
  Object.entries(keys).forEach(([code, k]) => {
    [['n', k.n], ['s', k.s], ['g', k.g]].forEach(([mod, str]) => { if (str) arr.push({ str, code, mod }); });
  });
  arr.push({ str: ' ', code: 'Space', mod: 'n' });
  const pr = { n: 0, s: 1, g: 2 };
  arr.sort((a, b) => b.str.length - a.str.length || pr[a.mod] - pr[b.mod]);
  return arr;
}

const LAYOUTS = {
  km: { keys: KH_KEYS, entries: buildEntries(KH_KEYS) },
  en: { keys: EN_KEYS, entries: buildEntries(EN_KEYS) }
};

function findKey(text, pos, layout = 'km') {
  for (const e of LAYOUTS[layout].entries) if (text.startsWith(e.str, pos)) return e;
  return null;
}

/* Khmer combining characters (dependent vowels & signs) */
function isKhmerMark(cp) { return (cp >= 0x17B4 && cp <= 0x17D1) || cp === 0x17D3 || cp === 0x17DD; }
const COENG = 0x17D2;

/* Show combining marks on a dotted circle so they render alone */
function dispChar(str) {
  if (str === ' ') return '␣';
  const cp = str.charCodeAt(0);
  return (isKhmerMark(cp) || cp === COENG) ? '◌' + str : str;
}

/* Split text into Khmer syllable clusters (base + coeng/subscripts + marks) */
function segmentKhmer(text, offset = 0) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const start = i;
    i++;
    while (i < text.length) {
      const cp = text.charCodeAt(i), prev = text.charCodeAt(i - 1);
      if (text[start] !== ' ' && (isKhmerMark(cp) || cp === COENG || prev === COENG)) i++;
      else break;
    }
    out.push({ start: start + offset, end: i + offset, space: text[start] === ' ' });
  }
  return out;
}
