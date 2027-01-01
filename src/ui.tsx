import { paraMouse } from './mouse';
import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { addDays, formatMoney, formatMonth, mondayOf, monthsOfYear, shortMonth, todayISO, weekLabel } from './utils';
import { NivelDeCima, usePageTitle } from './pageTitle';
import { usePublishTab } from './openTab';
import { ligarPilula, type Pilula } from './pilula';
import { useVidro } from './vidro';
import { useDesktop } from './wide';
import { useSwipeMonth } from './useSwipeMonth';
import { dragStarts, shouldClose } from './sheetDrag';
import { outsideClick } from './sheetPanel';
import { devolverFoco, useSetas } from './teclas';
import { closeOverlay, isSwapping, openOverlay, settled, swapEntries } from './voltarJanelas';

export { afterClose, keepOpenAfterBack, popWasOverlay, releaseOverlays } from './voltarJanelas';

const P: Record<string, ReactNode> = {
  home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v10h13V10" /></>,
  tasks: <><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" /><path d="m8 12.2 2.8 2.8L16 9.5" /></>,
  wallet: <><rect x="2.5" y="6" width="19" height="14" rx="2.5" /><path d="M2.5 10.5h19M6 6l9-2.5 1.5 2.5" /><circle cx="17" cy="15.2" r="1.2" /></>,
  bank: <><path d="M3 9.5 12 4l9 5.5" /><path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20.5h18" /></>,
  swap: <><path d="M4 8h14M14.5 4.5 18 8l-3.5 3.5" /><path d="M20 16H6M9.5 12.5 6 16l3.5 3.5" /></>,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" /></>,
  sprout: <><path d="M12 21v-8.5" /><path d="M12 12.5c0-4.2 2.9-7 7.5-7 0 4.2-2.9 7-7.5 7z" /><path d="M12 15c0-3.4-2.4-5.8-6.5-5.8 0 3.4 2.4 5.8 6.5 5.8z" /><path d="M7.5 21h9" /></>,
  // N20A: Crescer (módulo, Métodos e ícones dos métodos).
  grow: <><path d="M12 21V11" /><path d="M12 13C12 8 8 6 4 6c0 5 3 7 8 7z" /><path d="M12 11c0-4 3-7 8-7 0 5-3 7-8 7z" /></>,
  steps: <path d="M3 20h5v-5h5v-5h5V5h3" />,
  kaizen: <><path d="m4 17 6-6 4 4 6-8" /><path d="M15 7h5v5" /></>,
  cave: <><path d="M3 20c0-9 4-15 9-15s9 6 9 15z" /><path d="M9 20c0-4 1-6 3-6s3 2 3 6" /></>,
  pillars: <path d="M4 21h16M5 7h14M12 3l8 4H4zM7 7v14M12 7v14M17 7v14" />,
  frog: <><path d="M4.4 9.2C3.5 10.4 3 11.8 3 13.2 3 17 7 19.5 12 19.5s9-2.5 9-6.3c0-1.4-.5-2.8-1.4-4" /><circle cx="7.2" cy="7.2" r="2.7" /><circle cx="16.8" cy="7.2" r="2.7" /><path d="M9.9 7.6c1.4-.3 2.8-.3 4.2 0M8 14.2c1.1 1 2.5 1.5 4 1.5s2.9-.5 4-1.5" /></>,
  inbox: <><path d="m3 13 3-9h12l3 9v7H3z" /><path d="M3 13h5l1 3h6l1-3h5" /></>,
  gauge: <><path d="M4.2 17.5a9 9 0 1 1 15.6 0" /><path d="m12 13.5 4-4.5" /><circle cx="12" cy="13.5" r="1.4" /><path d="M7 12h1M12 7v1M17 12h-1" /></>,
  piggy: <><path d="M4.5 11.8C4.5 8.6 7.8 6.5 12 6.5c4.3 0 7.5 2.1 7.5 5.3 0 1.8-1 3.3-2.6 4.3v2.9h-2.4v-1.7a10 10 0 0 1-4.6 0V19H7.5v-2.9c-1.8-1-3-2.5-3-4.3z" /><path d="M19.5 10.5h1.3v2.6h-1.3M9.5 6.9 8.6 4.6l2.8 1.2M15 10.5h.01" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 8.5 4.5 9 6-.3.9-1.4 2.6-3.1 4M6.6 7.6C4.6 9 3.4 10.9 3 12c.6 1.6 4 6 9 6 1.5 0 2.9-.4 4.1-1" /><path d="M10 10a3 3 0 0 0 4 4" /></>,
  trophy: <path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.3 4.5 3.7 4.7M16 6h3.5c0 3-1.3 4.5-3.7 4.7M12 14v5.5M8.5 20h7" />,
  star: <path d="m12 3.6 2.6 5.2 5.7.8-4.1 4 1 5.7-5.2-2.7-5.1 2.7 1-5.7-4.2-4 5.8-.8z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c1.2-3.7 4.2-5.6 7.5-5.6s6.3 1.9 7.5 5.6" /></>,
  note: <><path d="M6 3h8.5L19 7.5V21H6z" /><path d="M14 3v5h5M9 13h7M9 17h4.5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  calendarCheck: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4m-6.5 9.5 2 2 4-4" /></>,
  installments: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h9M7.5 17.5h6" /></>,
  sliders: <><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" /></>,
  journal: <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5z" /><path d="M5 20.5A1.5 1.5 0 0 0 6.5 22H19v-3M9 7.5h6M9 11h4" /></>,
  menu: <path d="M4 7h16M4 12h10M4 17h16" />,
  volume: <><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></>,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>,
  pie: <><path d="M12 3v9h9" /><path d="M20.5 15A9 9 0 1 1 9 3.5" /></>,
  settings: <><path d="M9.53 5.24 L10.00 2.61 L14.00 2.61 L14.47 5.24 L15.04 5.47 L17.22 3.95 L20.05 6.78 L18.53 8.96 L18.76 9.53 L21.39 10.00 L21.39 14.00 L18.76 14.47 L18.53 15.04 L20.05 17.22 L17.22 20.05 L15.04 18.53 L14.47 18.76 L14.00 21.39 L10.00 21.39 L9.53 18.76 L8.96 18.53 L6.78 20.05 L3.95 17.22 L5.47 15.04 L5.24 14.47 L2.61 14.00 L2.61 10.00 L5.24 9.53 L5.47 8.96 L3.95 6.78 L6.78 3.95 L8.96 5.47Z" /><circle cx="12" cy="12" r="3" /></>,
  calendarPlus: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></>,
  /** Listas (30/12): dois ✓ grandes; com três, ficava apertado na barra. */
  listChecks: <path d="M13 5.5h7.5M13 12h7.5M13 18.5h7.5M3.5 7.3l2.2 2.2L10 5M3.5 16.8l2.2 2.2 4.3-4.5" />,
  listPlus: <path d="M4 7h12M4 12h12M4 17h7M17 15v6M14 18h6" />,
  notePen: <><path d="M14 3H6v18h6" /><path d="M9 8h6M9 12h4" /><path d="m14 20 6.5-6.5-2-2L12 18v2z" /></>,
  heartPulse: <><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /><path d="M5 12h3l1.5-2.5 2.5 5 1.5-2.5H19" /></>,
  stethoscope: <><path d="M6 3.5v5a4 4 0 0 0 8 0v-5" /><path d="M10 12.5v2a4.5 4.5 0 0 0 9 0v-2" /><circle cx="19" cy="10.5" r="2" /></>,
  tooth: <path d="M7.5 4c-2.5 0-4 2-3.5 5 .4 2.2 1.3 3.3 1.7 5.6.4 2.4.9 5.4 2.3 5.4 1.6 0 1.5-4.5 4-4.5s2.4 4.5 4 4.5c1.4 0 1.9-3 2.3-5.4.4-2.3 1.3-3.4 1.7-5.6.5-3-1-5-3.5-5-2 0-2.9 1-4.5 1S9.5 4 7.5 4z" />,
  flask: <><path d="M9.5 3.5h5M10.5 3.5v5.5L5 18.5a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2L13.5 9V3.5" /><path d="M7.5 14.5h9" /></>,
  scale: <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M8 9.5a5.5 5.5 0 0 1 8 0l-2.5 2.5a2 2 0 0 0-3 0z" /></>,
  pill: <><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="m9.5 9.5 5 5" /></>,
  drop: <path d="M12 3.5c3.2 4 5.5 7.2 5.5 10.2a5.5 5.5 0 0 1-11 0c0-3 2.3-6.2 5.5-10.2z" />,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  sword: <><path d="M14.5 4H20v5.5L9.5 20 4 14.5z" /><path d="m7 13 4 4M4.5 19.5l2-2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  plusCircle: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>,
  pin: <><path d="M9 4h6l-1 6 3 3H7l3-3z" /><path d="M12 13v7" /></>,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  /* E73/E74: alça de arrastar e recolher/abrir (« »). */
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>,
  grip: <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>,
  dleft: <path d="m12 6-6 6 6 6M18 6l-6 6 6 6" />,
  dright: <path d="m6 6 6 6-6 6M12 6l6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  up: <path d="m6 15 6-6 6 6" />,
  /* M96: ordem de uma lista (up e down são de abrir e recolher). */
  arrowUp: <path d="M12 19.5v-15m0 0L5.5 11M12 4.5l6.5 6.5" />,
  arrowDown: <path d="M12 4.5v15m0 0L5.5 13M12 19.5l6.5-6.5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8 12.3 2.7 2.7L16 9.7" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  flame: <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1 2.5 2 3 .2-3-.2-5.5.5-8z" />,
  download: <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />,
  upload: <path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 20h14" />,
  clip: <path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.7-7.7" />,
  share: <path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  mapPin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  contactless: <path d="M8 8.5a5 5 0 0 1 0 7M11.5 6a8.5 8.5 0 0 1 0 12M15 3.5a12 12 0 0 1 0 17" />,
  card: <><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 9.5h19M6 15h4" /></>,
  repeat: <path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5" />,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  coins: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" /></>,
  sync: <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 13a8 8 0 0 0 14.5 4.5L20 16M4 4v4h4M20 20v-4h-4" />,
  alert: <><path d="M12 4 2.5 20h19z" /><path d="M12 10v4M12 17h.01" /></>,
  send: <><path d="m4 12 16-8-6 16-3-6z" /><path d="m11 14 9-10" /></>,
  pause: <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></>,
  undo: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="9" cy="9.5" r="1.8" /><path d="m4 18 5-5 4 4 2.5-2.5L20 19M18 2v5M15.5 4.5h5" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5S13 18 13 17s.8-1.5 2-1.5h2a4 4 0 0 0 4-4C21 6.8 17 3 12 3z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></>,
  backspace: <path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4" />,
  shield: <><path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  // Ícones de categoria
  utensils: <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21v-8h-3V9.5C14 6.5 15 4 17 3z" />,
  car: <><path d="M4 16v-4l2-5.5h12L20 12v4z" /><path d="M4 12h16M6.5 16v2.5M17.5 16v2.5" /><path d="M7.5 14h.01M16.5 14h.01" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  book: <><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" /><path d="M12 6v13.5" /></>,
  smile: <><circle cx="12" cy="12" r="9" /><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" /></>,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  play: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3z" /></>,
  bag: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  // M90: o desenho é torto no quadro; assim ele fica na altura dos ícones ao lado, com o mesmo peso de traço.
  tag: <g transform="translate(1.2 .3) scale(.9)" strokeWidth="2"><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.3" /></g>,
  bolt: <path d="M13 3 5 13h6l-1 8 8-10h-6z" />,
  gift: <><rect x="3.5" y="8" width="17" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12M12 8C10.5 5 7 5 7 7s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1z" /></>,
  paw: <><circle cx="7" cy="9" r="1.6" /><circle cx="12" cy="6.5" r="1.6" /><circle cx="17" cy="9" r="1.6" /><path d="M12 12c-3 0-5 3.5-5 5.5S9 20 12 19s5 .5 5-1.5-2-5.5-5-5.5z" /></>,
  dumbbell: <path d="M6 7v10M18 7v10M3.5 9.5v5M20.5 9.5v5M6 12h12" />,
  plane: <path d="M10.5 13.5 3 11l1.5-1.5 7 1 4-4.5a1.8 1.8 0 0 1 2.5 2.5L13.5 13l1 7-1.5 1.5-2.5-8z" />,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
  shirt: <path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a3 3 0 0 1-8 0z" />,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2M3 12h18" /></>,
  flag: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M10 2h4" /></>,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
  cart: <><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /><path d="M3 4h2l2.4 11h10.2L20 8H6.2" /></>,
  pot: <path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h2M20 10h2M9 6c0-1 1-1 1-2M14 6c0-1 1-1 1-2" />,
  store: <path d="M4 9 5.5 4h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6" />,
  trendUp: <path d="M7 17 17 7M9 7h8v8" />,
  trendDown: <path d="M7 7l10 10M17 9v8H9" />,
  bars: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  // Estudos e Carreira
  cap: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><path d="M22 9v6" /></>,
  route: <><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  mindmap: <><circle cx="12" cy="12" r="2.6" /><circle cx="4.5" cy="5" r="1.8" /><circle cx="19.5" cy="5" r="1.8" /><circle cx="4.5" cy="19" r="1.8" /><circle cx="19.5" cy="19" r="1.8" /><path d="M10 10.2 6 6.4M14 10.2l4-3.8M10 13.8l-4 3.8M14 13.8l4 3.8" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></>,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" />,
  spark: <><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z" /><path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></>,
  notebook: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3v18M12.5 8H16M12.5 12H16" /></>,
  library: <><path d="M4 4h4v16H4zM10 4h4v16h-4z" /><path d="m15.5 5 3.8-1 3.2 15.5-3.8 1z" /></>,
  bookmark: <path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.5a1 1 0 0 1 1-1z" />,
  zoomIn: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5M8.5 11h5M11 8.5v5" /></>,
  more: <><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></>,
  moreV: <><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>,
  ext: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  restore: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4.5h4.5" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v11h14V9M10 13h4" /></>,
  people: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.6c2.8.2 5 2 5 4.9" /></>,
  cake: <><path d="M4 20.5h16v-8H4z" /><path d="M4 16c2 1.4 4 1.4 6 0s4-1.4 6 0 2.7 1.4 4 0" /><path d="M12 8.5v4M12 4.5c.8.8.8 1.8 0 2.4-.8-.6-.8-1.6 0-2.4z" /></>,
  message: <path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12z" />,
  cloud: <path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.5 9.6 4.5 4.5 0 0 0 7 18.5Z" />,
  // N16: Tempo (sol atrás da nuvem) e chuva.
  weather: <><path d="M8.5 3v1.2M3.4 8.5h1.2M4.9 4.9l.9.9M12.1 4.9l-.9.9" /><path d="M5.6 11.2a3.5 3.5 0 0 1 6.3-3.6" /><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.4-.6A3.8 3.8 0 0 0 9 20Z" /></>,
  rain: <><path d="M7 15.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.5 6.6 4.5 4.5 0 0 0 7 15.5Z" /><path d="m9 18-1 2.5M13 18l-1 2.5M17 18l-1 2.5" /></>,
};

export type IconName = keyof typeof P;

/** Ícones disponíveis ao criar uma categoria. */
export const CATEGORY_ICONS: IconName[] = [
  'home', 'utensils', 'car', 'heart', 'book', 'smile', 'play', 'bag', 'bolt', 'gift',
  'paw', 'dumbbell', 'plane', 'phone', 'shirt', 'briefcase', 'card', 'coins', 'tag',
];

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name] ?? P.tag}
    </svg>
  );
}

/** `menu`: o botão abre um menu pequeno colado nele (`e.currentTarget` é a âncora). */
export function IconButton({ icon, label, onClick, tone, active, menu }: { icon: IconName; label: string; onClick: (e: ReactMouseEvent<HTMLButtonElement>) => void; tone?: 'danger'; active?: boolean; menu?: boolean }) {
  return (
    <button type="button" className={`icon-btn${tone === 'danger' ? ' danger' : ''}${active ? ' active' : ''}`} onClick={onClick} aria-label={label} title={label} aria-haspopup={menu ? 'menu' : undefined}>
      <Icon name={icon} size={18} />
    </button>
  );
}

/**
 * Cabeçalho da tela. Quando tem navegação (mês, semana) ou abas, vira um bloco preso no topo:
 * some ao rolar para baixo e volta ao rolar para cima, junto com a barra de cima (igual em todos os módulos).
 */
export function PageHeader({ title, subtitle, actions, tabs }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; tabs?: ReactNode }) {
  const header = <Cabecalho title={title} subtitle={subtitle} actions={actions} />;
  if (!actions && !tabs) return header;
  return (
    <StickyHead>
      {header}
      {tabs}
    </StickyHead>
  );
}

/** O título da tela (no celular ele fica na barra de cima) e, do lado, o mês ou a semana. Sozinho, só no `Topo.tsx`. */
export function Cabecalho({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  const nivel = useContext(NivelDeCima);
  usePageTitle(typeof title === 'string' ? title : null); // E25: o topo mostra "Módulo / Tela" nas telas de dentro
  return (
    <header className="page-header">
      <div className="page-title">
        <h1>
          {nivel && nivel.label !== title && <NivelAcima {...nivel} />}
          {title}
        </h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

/** E110: "Finanças /", em cinza, antes do nome da tela (só com as Guias ligadas). */
export function NivelAcima({ label, to }: { label: string; to: string | null }) {
  return (
    <span className="nivel">
      {to ? <a href={`#/${to}`}>{label}</a> : label}
      <span aria-hidden="true"> / </span>
    </span>
  );
}

/** Bloco preso no topo. O fundo em volta só aparece quando ele está de fato grudado (senão cobriria o cartão de baixo). */
export function StickyHead({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      const top = parseFloat(getComputedStyle(el).top) || 0;
      el.classList.toggle('stuck', window.scrollY > 0 && el.getBoundingClientRect().top <= top + 1);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    // E108: a altura do bloco, para o apoio que acompanha a rolagem parar logo abaixo dele (`.cols-stick`).
    const main = el.closest<HTMLElement>('main');
    const size = new ResizeObserver(() => main?.style.setProperty('--cabeca', `${el.offsetHeight}px`));
    size.observe(el);
    return () => {
      window.removeEventListener('scroll', check);
      size.disconnect();
      main?.style.removeProperty('--cabeca');
    };
  }, []);
  return (
    <div ref={ref} className={`sticky-head ${className}`.trim()}>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{paraMouse(children)}</p>;
}

export function Card({ title, action, children, className = '' }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">
          {title && <h2>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/**
 * Mês com ‹ ›. E44 (padrão): com `pick`, tocar no nome do mês abre "Escolher mês" (ano, 12 meses e "Hoje").
 * `badge` mostra um número embaixo de cada mês (ex.: registros do Diário).
 */
export function MonthNav({ label, onPrev, onNext, onLabel, pick }: { label: string; onPrev: () => void; onNext: () => void; onLabel?: () => void; pick?: MonthPick }) {
  const [open, setOpen] = useState(false);
  const tap = pick ? () => setOpen(true) : onLabel;
  // E45: deslizar a linha do mês para o lado também troca o mês.
  const line = useSwipeMonth(onPrev, onNext);
  useSetas(onPrev, onNext); // E93: ← e → no teclado
  return (
    <div className="month-nav" ref={line}>
      <IconButton icon="left" label="Mês anterior" onClick={onPrev} />
      {tap ? (
        <button type="button" className="month-label link-like" onClick={tap} aria-haspopup={pick ? 'dialog' : undefined}>
          {label}
        </button>
      ) : (
        <span className="month-label">{label}</span>
      )}
      <IconButton icon="right" label="Próximo mês" onClick={onNext} />
      {open && pick && <MonthPickSheet {...pick} onClose={() => setOpen(false)} />}
    </div>
  );
}

/**
 * Linha da semana "‹ 30 nov – 6 dez ›" (padrão do app, igual à do mês): setas trocam a semana,
 * deslizar a linha para o lado também troca (E45), e tocar no nome abre "Escolher semana".
 */
export function WeekNav({ monday, onChange, badge }: { monday: string; onChange: (monday: string) => void; badge?: (monday: string) => string | null }) {
  const [open, setOpen] = useState(false);
  const line = useSwipeMonth(() => onChange(addDays(monday, -7)), () => onChange(addDays(monday, 7)));
  useSetas(() => onChange(addDays(monday, -7)), () => onChange(addDays(monday, 7)));
  const now = mondayOf(todayISO());
  return (
    <div className="month-nav week-nav" ref={line}>
      <IconButton icon="left" label="Semana anterior" onClick={() => onChange(addDays(monday, -7))} />
      <button type="button" className="month-label link-like" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {monday === now ? 'Esta semana' : weekLabel(monday)}
      </button>
      <IconButton icon="right" label="Próxima semana" onClick={() => onChange(addDays(monday, 7))} />
      {open && (
        <Sheet
          title="Escolher semana"
          onClose={() => setOpen(false)}
          footer={
            <button type="button" className="btn soft block" onClick={() => (setOpen(false), onChange(now))}>
              Esta semana
            </button>
          }
        >
          <div className="wp-list">
            {Array.from({ length: 13 }, (_, i) => addDays(now, (i - 4) * 7)).map((w) => {
              const b = badge?.(w) ?? null;
              return (
                <button key={w} type="button" className={`wp-week${w === monday ? ' on' : ''}${w === now ? ' now' : ''}`} aria-pressed={w === monday} onClick={() => (setOpen(false), onChange(w))}>
                  <span>{weekLabel(w)}</span>
                  <small>{w === now ? 'esta semana' : w === addDays(now, 7) ? 'próxima' : w === addDays(now, -7) ? 'passada' : ''}</small>
                  {b && <em>{b}</em>}
                </button>
              );
            })}
          </div>
        </Sheet>
      )}
    </div>
  );
}

export interface MonthPick {
  /** Mês mostrado ("AAAA-MM"). */
  month: string;
  onPick: (month: string) => void;
  /** "Hoje" (padrão: vai para o mês atual). */
  onToday?: () => void;
  /** Texto curto embaixo de cada mês (ou null). */
  badge?: (month: string) => string | null;
  title?: string;
  /** Padrão (13/12): tela com visão mensal e anual mostra "Ano inteiro" abaixo dos meses, em vez de uma linha de abas Mês · Ano. */
  onYear?: (year: number) => void;
  /** A tela está na visão do ano (marca "Ano inteiro" em vez do mês). */
  yearOn?: boolean;
}

function MonthPickSheet({ month, onPick, onToday, badge, title = 'Escolher mês', onYear, yearOn, onClose }: MonthPick & { onClose: () => void }) {
  const [year, setYear] = useState(Number(month.slice(0, 4)));
  const now = todayISO().slice(0, 7);
  const choose = (m: string) => {
    onClose();
    onPick(m);
  };
  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn soft block"
          onClick={() => {
            onClose();
            if (onToday) onToday();
            else onPick(now);
          }}
        >
          Hoje
        </button>
      }
    >
      <div className="mp-year">
        <IconButton icon="left" label="Ano anterior" onClick={() => setYear(year - 1)} />
        <b className="tabular">{year}</b>
        <IconButton icon="right" label="Próximo ano" onClick={() => setYear(year + 1)} />
      </div>
      <div className="mp-grid">
        {monthsOfYear(year).map((m) => {
          const b = badge?.(m) ?? null;
          return (
            <button key={m} type="button" className={`mp-month${m === month && !yearOn ? ' on' : ''}${m === now ? ' now' : ''}`} aria-pressed={m === month && !yearOn} aria-label={formatMonth(m) + (b ? ` (${b})` : '')} onClick={() => choose(m)}>
              <span>{shortMonth(m)}</span>
              {b && <small>{b}</small>}
            </button>
          );
        })}
        {onYear && (
          <button type="button" className={`mp-month mp-wide${yearOn && year === Number(month.slice(0, 4)) ? ' on' : ''}`} aria-pressed={yearOn && year === Number(month.slice(0, 4))} onClick={() => (onClose(), onYear(year))}>
            <span>Ano inteiro de {year}</span>
          </button>
        )}
      </div>
    </Sheet>
  );
}

export type PillTone = 'green' | 'orange' | 'red' | 'blue' | 'purple' | 'gray';
export function Pill({ tone = 'gray', children }: { tone?: PillTone; children: ReactNode }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function CategoryBadge({ icon, color, size = 40 }: { icon: string; color: string; size?: number }) {
  return (
    <span className="cat-badge" style={{ width: size, height: size, '--cat': color } as CSSProperties} aria-hidden="true">
      <Icon name={icon as IconName} size={Math.round(size * 0.5)} />
    </span>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

/** 🔔 Me lembrar (N3): o aviso vai para o Google Agenda; `hint` diz quando. */
export function RemindToggle({ checked, onChange, google, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; google: boolean; hint: string; disabled?: string }) {
  return (
    <div className="toggle-row">
      <span>
        <strong>🔔 Me lembrar</strong>
        <span className="muted small"> {disabled ?? (google ? `(${hint}, pelo Google Agenda)` : '(ligue a conta Google em Configurações para receber o aviso)')}</span>
      </span>
      <Toggle label="Me lembrar" checked={checked && !disabled} onChange={(v) => !disabled && onChange(v)} />
    </div>
  );
}

/** Campo de valor em reais: os dígitos entram pela direita (6 → 7 → 1 vira R$ 6,71). */
export function MoneyInput({ cents, onChange, large, label, autoFocus }: { cents: number; onChange: (cents: number) => void; large?: boolean; label: string; autoFocus?: boolean }) {
  return (
    <input
      className={`input money${large ? ' large' : ''}`}
      inputMode="numeric"
      aria-label={label}
      autoFocus={autoFocus}
      value={formatMoney(cents / 100)}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 11);
        onChange(Number(digits || '0'));
      }}
      // C25: entrar ou tocar no campo seleciona tudo, para o primeiro número substituir o valor antigo.
      onFocus={(e) => {
        const el = e.target;
        requestAnimationFrame(() => el.select());
      }}
      onClick={(e) => e.currentTarget.select()}
    />
  );
}

// ---------- Botão "voltar" do celular fecha janelas e menus ----------

/**
 * E93: troca uma janela por outra na mesma hora (clicar em outro item da lista com o painel aberto).
 * A nova herda a entrada do histórico da antiga; sem isso, o "voltar" pediria um toque a mais.
 * Fecha uma e abre a outra num passo só (com os efeitos), para a entrada passar de mão em mão.
 */
export const swapSheet = (run: () => void) => swapEntries(() => flushSync(run));

/**
 * Enquanto o componente está aberto, o "voltar" do celular (ou do navegador) fecha só ele,
 * em vez de sair da página. Fechado pelo X ou ao salvar, remove a entrada extra do histórico (`voltarJanelas.ts`).
 */
export function useBackToClose(onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const entry = openOverlay(() => close.current());
    return () => closeOverlay(entry);
  }, []);
}

// ---------- Sheet (janela de formulário / detalhes) ----------

const openSheets: symbol[] = [];

/** E93: a partir daqui (computador e tablet deitado) valem o painel pela direita e o formulário em duas colunas. Igual ao CSS. */
const DESK = '(min-width: 900px)';
const isDesk = () => !!window.matchMedia?.(DESK).matches;

/** O item da lista (`data-item`) que está embaixo do painel, no ponto clicado. */
function itemUnder(x: number, y: number, backdrop: Element): HTMLElement | null {
  const el = document.elementsFromPoint(x, y).find((e) => !backdrop.contains(e));
  return el?.closest<HTMLElement>('[data-item]') ?? null;
}

/** Contorno no item aberto. Nas linhas de lista ele ganha uma folga para os lados, sem mexer no conteúdo. */
function markItem(item: string): string {
  const it = `[data-item="${CSS.escape(item)}"]`;
  return `@media ${DESK}{${it}{outline:2px solid var(--accent);outline-offset:-1px}.list:not(.list-grid)>li>${it}{width:calc(100% + 20px);margin-inline:-10px;padding-inline:10px!important;border-radius:var(--radius-sm)}}`;
}

interface SheetProps {
  title: ReactNode;
  badge?: ReactNode;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
  /**
   * Só muda telas grandes (E93); no celular é sempre a janela de baixo.
   * `side`: painel pela direita, com a lista à vista (abrir um item). `two`: formulário comprido em duas colunas,
   * com as partes em `<div className="sheet-cols"><div className="sheet-col">…`. `wide`: 640 px no centro.
   */
  size?: 'wide' | 'side' | 'two';
  /** Com `side`: o `data-item` da linha que abriu o painel. Ela fica marcada, e clicar em outra troca o painel. */
  item?: string;
  /** Com `side`: há algo escrito e não salvo; clicar fora pergunta antes. */
  dirty?: boolean;
  noX?: boolean;
}

export function Sheet({ title, badge, onClose, children, footer, size, item, dirty, noX }: SheetProps) {
  const close = useRef(onClose);
  close.current = onClose;
  const [me] = useState(() => Symbol('sheet'));
  // E49: aberta pelo + da barra (até 1 s antes): o menu sobe compacto, colado em cima do + (estilo no CSS).
  const [pop] = useState(() => {
    const at = Number(document.body.dataset.plusPop || 0);
    delete document.body.dataset.plusPop;
    return at > 0 && performance.now() - at < 1000;
  });
  // E93: entrou no lugar de outro painel: aparece sem a animação de abrir.
  const [swapped] = useState(isSwapping);
  // E78 parte 4: no computador, o painel da direita e o de duas colunas continuam sólidos também no Vidro.
  const firme = useDesktop() && (size === 'side' || size === 'two');
  useBackToClose(onClose);
  const born = useRef(performance.now());
  const sheetRef = useRef<HTMLDivElement>(null);
  useDragToClose(sheetRef, close);

  useEffect(() => {
    openSheets.push(me);
    document.body.classList.add('sheet-open');
    const box = sheetRef.current?.parentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openSheets[openSheets.length - 1] === me) close.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      openSheets.splice(openSheets.indexOf(me), 1);
      if (!openSheets.length) document.body.classList.remove('sheet-open');
      window.removeEventListener('keydown', onKey);
      devolverFoco(box);
    };
  }, [me]);

  async function outside(e: ReactMouseEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    // O menu compacto do + deixa o fundo embaixo do dedo: o "encostar" que vem logo depois do toque não fecha.
    if (pop && performance.now() - born.current < 500) return;
    const panel = size === 'side' && isDesk();
    const next = panel ? itemUnder(e.clientX, e.clientY, e.currentTarget) : null;
    const { act, ask: check } = outsideClick({ panel, button: e.button, item, next: next?.dataset.item, dirty });
    if (act === 'nada') return;
    if (check && !(await ask('Sair sem salvar?', { text: 'O que você mudou aqui ainda não foi salvo.', yes: 'Sair sem salvar', no: 'Continuar editando' }))) return;
    if (next?.isConnected) {
      swapSheet(() => {
        close.current();
        next.click();
      });
    } else close.current();
  }

  return createPortal(
    <div
      className={`sheet-backdrop${pop ? ' pop' : ''}${size === 'side' ? ' sheet-side' : ''}${firme ? ' firme' : ''}${swapped ? ' swapped' : ''}`}
      onMouseDown={outside}
      // O cursor de "clicável" continua valendo nos itens da lista, embaixo do painel.
      onMouseMove={size === 'side' ? (e) => { e.currentTarget.style.cursor = e.target === e.currentTarget && itemUnder(e.clientX, e.clientY, e.currentTarget) ? 'pointer' : ''; } : undefined}
    >
      {size === 'side' && item && <style>{markItem(item)}</style>}
      <div ref={sheetRef} className={`sheet${size === 'wide' ? ' wide' : ''}${size === 'two' ? ' sheet-two' : ''}`} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
        <div className="sheet-grip" aria-hidden="true" />
        <header className="sheet-head">
          <h2>{title}</h2>
          {badge}
          {!noX && (
            <button type="button" className="icon-btn" onClick={() => close.current()} aria-label="Fechar">
              <Icon name="x" />
            </button>
          )}
        </header>
        {children && <div className="sheet-body">{children}</div>}
        {footer && <footer className="sheet-foot">{footer}</footer>}
        {pop && <i className="vd-sob" aria-hidden="true" />}
      </div>
    </div>,
    document.body,
  );
}

// E56: puxar a janela para baixo fecha (pelo título, ou pelo conteúdo quando ele está no topo).
const NO_DRAG = 'input, textarea, select, [contenteditable="true"], [data-no-drag]';

function useDragToClose(ref: { current: HTMLDivElement | null }, close: { current: () => void }) {
  useEffect(() => {
    const sheet = ref.current;
    if (!sheet) return;
    const backdrop = sheet.parentElement as HTMLElement;
    let y0 = 0, x0 = 0, dy = 0, lastY = 0, lastT = 0, v = 0;
    let dim = 0.6; // quanto a tela de trás está escura (muda no Vidro e nos menus)
    let state: 'idle' | 'wait' | 'drag' = 'idle';
    const scrolled = (el: Element | null) => {
      for (let n = el; n && n !== sheet; n = n.parentElement) if (n.scrollTop > 0) return true;
      return false;
    };
    const reset = (animate: boolean) => {
      sheet.style.transition = animate ? 'transform 0.2s ease-out' : '';
      sheet.style.transform = '';
      backdrop.style.transition = animate ? 'background-color 0.2s ease-out' : '';
      backdrop.style.backgroundColor = '';
    };
    const onStart = (e: TouchEvent) => {
      const t = e.target as Element;
      // E93: o painel da direita não desce; puxar ali só rola.
      const side = backdrop.classList.contains('sheet-side') && isDesk();
      if (side || e.touches.length !== 1 || t.closest(NO_DRAG) || scrolled(t)) { state = 'idle'; return; }
      y0 = lastY = e.touches[0].clientY; x0 = e.touches[0].clientX;
      lastT = performance.now(); dy = 0; v = 0; state = 'wait';
    };
    const onMove = (e: TouchEvent) => {
      if (state === 'idle') return;
      const y = e.touches[0].clientY;
      dy = y - y0;
      if (state === 'wait') {
        const s = dragStarts(e.touches[0].clientX - x0, dy);
        if (s === 'cancel') { state = 'idle'; return; }
        if (s === 'wait') return;
        state = 'drag';
        sheet.style.transition = 'none';
        backdrop.style.transition = 'none';
        dim = Number(getComputedStyle(backdrop).backgroundColor.match(/[\d.]+/g)?.[3] ?? 1);
      }
      e.preventDefault();
      const now = performance.now();
      v = (y - lastY) / Math.max(1, now - lastT);
      lastY = y; lastT = now;
      const d = Math.max(0, dy);
      sheet.style.transform = `translateY(${d}px)`;
      const fade = 1 - Math.min(1, d / sheet.offsetHeight);
      backdrop.style.backgroundColor = `rgb(0 0 0 / ${(dim * fade).toFixed(3)})`;
    };
    const onEnd = () => {
      if (state !== 'drag') { state = 'idle'; return; }
      state = 'idle';
      if (shouldClose(dy, sheet.offsetHeight, v)) {
        sheet.style.transition = 'transform 0.18s ease-in';
        sheet.style.transform = 'translateY(calc(100% + 16px))';
        backdrop.style.transition = 'background-color 0.18s ease-in';
        backdrop.style.backgroundColor = 'rgb(0 0 0 / 0)';
        setTimeout(() => close.current(), 170);
      } else reset(true);
    };
    sheet.addEventListener('touchstart', onStart, { passive: true });
    sheet.addEventListener('touchmove', onMove, { passive: false });
    sheet.addEventListener('touchend', onEnd);
    sheet.addEventListener('touchcancel', onEnd);
    return () => {
      sheet.removeEventListener('touchstart', onStart);
      sheet.removeEventListener('touchmove', onMove);
      sheet.removeEventListener('touchend', onEnd);
      sheet.removeEventListener('touchcancel', onEnd);
    };
  }, [ref, close]);
}

// ---------- Tela cheia (práticas e entrevista) ----------

export function Fullscreen({ onClose, label, className = '', children }: { onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const close = useRef(onClose);
  close.current = onClose;
  const boxRef = useRef<HTMLDivElement>(null);
  useBackToClose(onClose);
  useEffect(() => {
    document.body.classList.add('sheet-open');
    const box = boxRef.current;
    // Uma tela cheia dentro da outra (a sala da casa, N2.23): o Esc fecha só a de cima.
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.sheet-backdrop') && [...document.querySelectorAll('.fullscreen')].at(-1) === box && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      if (!document.querySelector('.sheet-backdrop, .fullscreen')) document.body.classList.remove('sheet-open');
      window.removeEventListener('keydown', onKey);
      devolverFoco(box);
    };
  }, []);
  return createPortal(
    <div ref={boxRef} className={`fullscreen ${className}`} role="dialog" aria-modal="true" aria-label={label}>
      {children}
    </div>,
    document.body,
  );
}

// ---------- Confirmação (C26) ----------

type AskOpts = {
  /** O que acontece depois, em uma ou duas frases. */
  text?: string;
  /** Nome da ação no botão (padrão "Excluir"). */
  yes?: string;
  no?: string;
  /** Não apaga nem substitui dados: botão na cor de destaque em vez do vermelho. */
  safe?: boolean;
};
type AskMsg = AskOpts & { id: number; title: string; done: (ok: boolean) => void };
let askSeq = 0;
let showAsk: ((q: AskMsg) => void) | null = null;

/** Pergunta antes de excluir (no lugar do `confirm` do navegador): `if (await ask('Excluir "X"?')) …`. Fechar = não. */
export function ask(title: string, opts: AskOpts = {}): Promise<boolean> {
  // Aberta por um item de menu: primeiro o menu termina de fechar.
  return new Promise((done) => setTimeout(() => settled(() => (showAsk ? showAsk({ ...opts, id: ++askSeq, title, done }) : done(false))), 0));
}

/** Mostra as perguntas do `ask` (uma vez só, no App). */
export function Confirms() {
  const [q, setQ] = useState<AskMsg | null>(null);
  const cur = useRef<AskMsg | null>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    showAsk = (next) => {
      cur.current?.done(false);
      cur.current = next;
      setQ(next);
    };
    return () => {
      showAsk = null;
    };
  }, []);
  // Começa no Cancelar: um Enter sem querer não apaga nada. Ao fechar, o foco volta para onde estava.
  useEffect(() => {
    if (!q) return;
    const before = document.activeElement as HTMLElement | null;
    noRef.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, [q]);
  function answer(ok: boolean) {
    const x = cur.current;
    if (!x) return;
    cur.current = null;
    flushSync(() => setQ(null));
    // Quem perguntou pode fechar a janela de trás logo em seguida.
    settled(() => x.done(ok));
  }
  if (!q) return null;
  return (
    <Sheet
      key={q.id}
      title={q.title}
      noX
      onClose={() => answer(false)}
      footer={
        <div className="btn-row">
          <button ref={noRef} type="button" className="btn" onClick={() => answer(false)}>
            {q.no ?? 'Cancelar'}
          </button>
          <button type="button" className={`btn ${q.safe ? 'primary' : 'danger-fill'}`} data-confirm="sim" onClick={() => answer(true)}>
            {q.yes ?? 'Excluir'}
          </button>
        </div>
      }
    >
      {q.text && <p className="ask-text">{q.text}</p>}
    </Sheet>
  );
}

// ---------- Avisos rápidos ----------

type ToastMsg = { id: number; title: string; text?: string; icon?: string; action?: { label: string; fn: () => void } };
let toastSeq = 0;
const toastListeners = new Set<(t: ToastMsg) => void>();

/** Mostra um aviso curto na parte de baixo da tela. */
/** Aviso rápido. `icon` (imagem) e `action` (um botão, ex.: "Pegar") são opcionais; com botão ele fica mais tempo. */
export function notify(title: string, text?: string, opts: { icon?: string; action?: { label: string; fn: () => void } } = {}) {
  const t = { id: ++toastSeq, title, text, ...opts };
  toastListeners.forEach((fn) => fn(t));
}

export function Toasts() {
  const [list, setList] = useState<ToastMsg[]>([]);
  useEffect(() => {
    const on = (t: ToastMsg) => {
      setList([t]);
      window.setTimeout(() => setList((cur) => cur.filter((x) => x.id !== t.id)), t.action ? 6000 : 3200);
    };
    toastListeners.add(on);
    return () => void toastListeners.delete(on);
  }, []);
  return createPortal(
    <div className="toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast${t.icon || t.action ? ' rich' : ''}`}>
          {t.icon && <img className="toast-icon" alt="" src={t.icon} />}
          <div className="toast-body">
            <strong>{t.title}</strong>
            {t.text && <span className="muted small">{t.text}</span>}
          </div>
          {t.action && (
            <button
              type="button"
              className="btn primary small"
              onClick={() => {
                setList((cur) => cur.filter((x) => x.id !== t.id));
                t.action!.fn();
              }}
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>,
    document.body,
  );
}

/** Chips de múltipla escolha, todas à mostra (E76), com aria-pressed (e a ordem do toque, com `numbered`). */
export function MultiChips({ options, value, onToggle, label, numbered }: { options: [string, string][]; value: string[]; onToggle: (v: string) => void; label: string; numbered?: boolean }) {
  return (
    <div className="chips wrap" role="group" aria-label={label}>
      {options.map(([v, l]) => {
        const i = value.indexOf(v);
        return (
          <button key={v} type="button" aria-pressed={i !== -1} className={`chip-btn${i !== -1 ? ' on' : ''}`} onClick={() => onToggle(v)}>
            {numbered && i !== -1 ? `${i + 1}. ` : ''}
            {l}
          </button>
        );
      })}
    </div>
  );
}

/** Anel de porcentagem (perfil completo). */
export function Ring({ pct, size = 64 }: { pct: number; size?: number }) {
  return (
    <span className="ring" style={{ width: size, height: size, ['--p' as string]: pct } as CSSProperties} role="img" aria-label={`${pct}% preenchido`}>
      <span>{pct}%</span>
    </span>
  );
}

export function Field({ label, hint, children }: { label: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

/**
 * Fichas de escolha única: todas à mostra, quebrando linha (E76).
 * `filter`: fichas que filtram uma lista ficam numa linha só, com rolagem para o lado; nelas, `count` mostra quantos itens há (E47).
 */
export function Chips<T extends string>({ options, value, onChange, label, filter }: { options: { value: T; label: ReactNode; count?: number | string }[]; value: T | null; onChange: (v: T) => void; label: string; filter?: boolean }) {
  return (
    <div className={filter ? 'chips' : 'chips wrap'} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={`chip-btn${value === o.value ? ' on' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
          {o.count !== undefined && <span className="chip-count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Elementos onde deslizar o dedo tem outro uso (digitar, rolar para o lado, escolher cor…). */
const NO_SWIPE = 'input, textarea, select, [data-noswipe], .chips, .swatches, .seg-trilho > .on';

function scrollsSideways(el: Element | null, stop: Element): boolean {
  for (let n = el; n && n !== stop; n = n.parentElement) {
    const ox = getComputedStyle(n).overflowX;
    if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth) return true;
  }
  return false;
}

/** Deslizar o dedo para o lado em qualquer parte da tela (1 = próxima, -1 = anterior). `ref`: um elemento dentro dela. */
export function useDeslizarDedo(ref: { current: HTMLElement | null }, on: boolean, passa: (lado: 1 | -1) => void) {
  const latest = useRef(passa);
  latest.current = passa;
  useEffect(() => {
    if (!on) return;
    const area = ref.current?.closest('main') ?? ref.current?.parentElement;
    if (!area) return;
    let start: { x: number; y: number; t: number } | null = null;
    const onStart = (e: TouchEvent) => {
      const target = e.target as Element;
      start = e.touches.length === 1 && !target.closest(NO_SWIPE) && !scrollsSideways(target, area) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null;
    };
    const onEnd = (e: TouchEvent) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      const quick = Date.now() - start.t < 600;
      start = null;
      // Movimento claramente para o lado: pelo menos 60px e bem mais horizontal que vertical.
      if (!quick || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      latest.current(dx < 0 ? 1 : -1);
    };
    area.addEventListener('touchstart', onStart, { passive: true });
    area.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      area.removeEventListener('touchstart', onStart);
      area.removeEventListener('touchend', onEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
}

/**
 * Abas. Com `swipe` (abas do módulo, dentro do PageHeader): deslizar o dedo para o lado, em qualquer parte
 * da tela, troca de aba; e trocar de aba volta ao começo da tela.
 */
export function Segmented<T extends string>({ options, value, onChange, label, swipe, onSame }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; swipe?: boolean; /** Tocar na que já está aberta. */ onSame?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef({ options, value, onChange, swipe });
  latest.current = { options, value, onChange, swipe };

  function pick(v: T) {
    if (v === latest.current.value) return;
    latest.current.onChange(v);
    if (latest.current.swipe && window.scrollY > 0) window.scrollTo({ top: 0 });
  }
  usePublishTab(!!swipe, value, () => pick(options[0].value));

  useDeslizarDedo(ref, !!swipe, (lado) => {
    const i = options.findIndex((o) => o.value === value);
    const next = options[i + lado];
    if (next) pick(next.value);
  });

  // E100: no modo Vidro, a escolhida vira uma pílula solta, que desliza e dá para arrastar (`src/pilula.ts`).
  const vidro = useVidro();
  const pilula = useRef<Pilula | null>(null);
  const index = options.findIndex((o) => o.value === value);
  const names = options.map((o) => o.label).join('|');
  useLayoutEffect(() => {
    if (!vidro || !ref.current) return;
    const p = ligarPilula({ barra: ref.current, indice: index, escolher: (i) => pick(latest.current.options[i].value), memoria: swipe ? label : undefined });
    pilula.current = p;
    return () => {
      pilula.current = null;
      p.desligar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vidro]);
  useLayoutEffect(() => pilula.current?.medir(), [names]);
  useLayoutEffect(() => pilula.current?.ir(index), [index]);

  const tabs = options.map((o) => (
    <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => (value === o.value ? onSame?.() : pick(o.value))}>
      {o.label}
    </button>
  ));
  return (
    <div ref={ref} className={`segmented${options.length > 4 ? ' scroll' : ''}${vidro ? ' solta' : ''}`} role="tablist" aria-label={label}>
      {vidro ? (
        <>
          <div className="seg-trilho">{tabs}</div>
          <div className="seg-camada" aria-hidden="true">
            <div className="seg-pilula">
              <i />
              <div className="seg-lupa">
                {options.map((o) => (
                  <span key={o.value}>{o.label}</span>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        tabs
      )}
    </div>
  );
}

export function Progress({ pct, tone = 'green' }: { pct: number; tone?: 'green' | 'orange' | 'red' }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={tone} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </div>
  );
}
