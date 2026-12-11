// Prop library for scene specs. Every prop is drawn in its own coordinate box and scaled by the renderer.
// fn(sw, opts) -> { vw, vh, svg, slots }  (box props)      slots = { name: {x,y,w} } where text can go
// fluid props get (w, h, sw, opts) and draw in canvas units directly.
// Stroke width `sw` is passed in already divided by the scale, so every prop has the same line weight on screen.

const INK = "#1b1b1b";
const g = (sw, inner) => `<g fill="#fff" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
const thin = (s) => s * 0.65;

export const BOX_PROPS = {
  paper: (sw) => ({ vw: 40, vh: 52, svg: g(sw, `<path d="M2 2 H28 L38 12 V50 H2 Z"/><path d="M28 2 V12 H38" fill="none"/><path d="M8 22 H32 M8 29 H32 M8 36 H25" fill="none" stroke-width="${thin(sw)}"/>`), slots: {} }),

  papers: (sw) => ({ vw: 76, vh: 60, svg:
    g(sw, `<g transform="rotate(-12 20 40)"><path d="M6 8 H30 L38 16 V52 H6 Z"/><path d="M12 28 H32 M12 35 H32" fill="none" stroke-width="${thin(sw)}"/></g>
           <g transform="rotate(8 50 40)"><path d="M38 6 H62 L70 14 V50 H38 Z"/><path d="M44 26 H64 M44 33 H64" fill="none" stroke-width="${thin(sw)}"/></g>
           <path d="M20 12 H46 L54 20 V58 H20 Z"/><path d="M26 32 H48 M26 39 H48 M26 46 H40" fill="none" stroke-width="${thin(sw)}"/>`), slots: {} }),

  cabinet: (sw) => {
    const drawers = [18, 58, 98].map((y, i) => `<rect x="14" y="${y}" width="72" height="34" rx="2"/><rect x="24" y="${y + 5}" width="52" height="15" rx="1.5" fill="#fff" stroke-width="${thin(sw)}"/><path d="M42 ${y + 28} H58" fill="none"/>`).join("");
    return { vw: 104, vh: 142, svg: g(sw, `<path d="M8 12 V136 H92 V12 Z"/><path d="M8 12 L18 4 H100 L92 12 M92 12 V136 L100 128 V4" /> ${drawers}`),
      slots: { d1: { x: 50, y: 25.5, w: 48 }, d2: { x: 50, y: 65.5, w: 48 }, d3: { x: 50, y: 105.5, w: 48 } } };
  },

  box: (sw) => ({ vw: 112, vh: 76, svg: g(sw, `<path d="M8 28 H104 V72 H8 Z"/><path d="M8 28 L0 10 L44 14 L50 28"/><path d="M104 28 L112 10 L68 14 L62 28"/><rect x="26" y="40" width="60" height="22" rx="2" stroke-width="${thin(sw)}"/>`),
    slots: { front: { x: 56, y: 51, w: 56 } } }),

  machine: (sw) => ({ vw: 150, vh: 156, svg: g(sw, `
      <path d="M22 4 H118 L102 36 H38 Z"/>
      
      <rect x="16" y="36" width="108" height="92" rx="6"/>
      <rect x="30" y="50" width="80" height="30" rx="3" stroke-width="${thin(sw)}"/>
      <circle cx="44" cy="106" r="10"/><path d="M44 106 L50 99" fill="none"/>
      <path d="M124 70 H146 V92 H124" /><path d="M130 100 L146 100 L146 118" fill="none" stroke-width="${thin(sw)}"/>
      <path d="M32 128 V148 M108 128 V148 M24 148 H40 M100 148 H116" fill="none"/>
      <path d="M74 106 H104" fill="none" stroke-width="${thin(sw)}"/><path d="M74 114 H98" fill="none" stroke-width="${thin(sw)}"/>`),
    slots: { panel: { x: 70, y: 65, w: 74 } } }),

  funnel: (sw) => ({ vw: 100, vh: 112, svg: g(sw, `<ellipse cx="50" cy="12" rx="44" ry="8"/><path d="M6 12 L38 62 V102 H62 V62 L94 12" /><path d="M20 28 Q50 38 80 28" fill="none" stroke-width="${thin(sw)}"/>`), slots: {} }),

  shelf: (sw) => {
    const rows = [6, 62, 118];
    const books = rows.map((y, i) => `<path d="M16 ${y + 56} V${y + 36} H26 V${y + 56} M26 ${y + 56} V${y + 30} H38 V${y + 56} M38 ${y + 56} V${y + 38} H46 V${y + 56}" fill="none"/><rect x="${96 - i * 4}" y="${y + 34}" width="14" height="22" rx="1" transform="rotate(${(i - 1) * 6} 100 ${y + 56})"/>`).join("");
    return { vw: 150, vh: 182, svg: g(sw, `<rect x="6" y="6" width="138" height="170"/><path d="M6 62 H144 M6 118 H144" fill="none"/>${books}`),
      slots: { r1: { x: 75, y: 24, w: 120 }, r2: { x: 75, y: 80, w: 120 }, r3: { x: 75, y: 136, w: 120 } } };
  },

  envelope: (sw) => ({ vw: 62, vh: 44, svg: g(sw, `<rect x="2" y="2" width="58" height="40" rx="2"/><path d="M2 4 L31 25 L60 4" fill="none"/>`), slots: {} }),

  tag: (sw) => ({ vw: 86, vh: 48, svg: g(sw, `<path d="M20 2 H82 V46 H20 L2 24 Z"/><circle cx="17" cy="24" r="3.4"/>`), slots: { text: { x: 51, y: 24, w: 56 } } }),

  coins: (sw) => {
    let s = "";
    for (let i = 0; i < 4; i++) { const y = 34 - i * 8; s += `<path d="M5 ${y} V${y + 7} A20 6 0 0 0 45 ${y + 7} V${y} Z"/><ellipse cx="25" cy="${y}" rx="20" ry="6"/>`; }
    return { vw: 50, vh: 50, svg: g(sw, s), slots: {} };
  },

  ledger: (sw) => ({ vw: 124, vh: 76, svg: g(sw, `<path d="M62 12 C42 4 22 6 4 10 V64 C22 60 42 60 62 68 C82 60 102 60 120 64 V10 C102 6 82 4 62 12 Z"/><path d="M62 12 V68" fill="none"/>
      <path d="M78 28 H108 M78 36 H108 M78 44 H108 M78 52 H100" fill="none" stroke-width="${thin(sw)}"/><path d="M14 52 H30 M14 44 H30" fill="none" stroke-width="${thin(sw)}"/>`),
    slots: { left: { x: 33, y: 28, w: 44 } } }),

  stamp: (sw) => ({ vw: 46, vh: 62, svg: g(sw, `<path d="M16 4 H30 V20 H16 Z"/><path d="M6 20 H40 V30 H6 Z"/><path d="M3 30 H43 V38 H3 Z"/><path d="M8 48 H38 M12 54 H34" fill="none" stroke-dasharray="3 3" stroke-width="${thin(sw)}"/>`), slots: {} }),

  magnifier: (sw) => ({ vw: 64, vh: 64, svg: g(sw, `<circle cx="25" cy="25" r="19"/><path d="M39 39 L58 58" fill="none" stroke-width="${sw * 2.4}"/><path d="M14 20 A12 12 0 0 1 22 12" fill="none" stroke-width="${thin(sw)}"/>`), slots: {} }),

  screen: (sw) => ({ vw: 124, vh: 90, svg: g(sw, `<rect x="4" y="4" width="116" height="68" rx="6"/><path d="M54 24 L54 52 L80 38 Z"/><path d="M40 82 H84 M62 72 V82" fill="none"/>`), slots: { caption: { x: 62, y: 62, w: 90 } } }),

  folder: (sw) => ({ vw: 74, vh: 54, svg: g(sw, `<path d="M3 8 H27 L33 14 H71 V51 H3 Z"/><path d="M3 20 H71" fill="none" stroke-width="${thin(sw)}"/>`), slots: { text: { x: 37, y: 36, w: 58 } } }),

  burst: (sw) => ({ vw: 34, vh: 26, svg: `<g stroke="${INK}" stroke-width="${thin(sw)}" stroke-linecap="round" fill="none"><path d="M3 22 L9 14 M14 16 L16 4 M26 18 L32 8"/></g>`, slots: {} }),

  scale: (sw, o = {}) => {
    const t = Math.max(-1, Math.min(1, Number(o.tilt ?? 0)));
    const a = t * 0.2, cx = 75, cy = 28, L = 56;
    const lx = cx - L * Math.cos(a), ly = cy + L * Math.sin(a), rx = cx + L * Math.cos(a), ry = cy - L * Math.sin(a);
    const pan = (x, y, kind) => {
      const icon = { coins: `<ellipse cx="${x}" cy="${y + 27}" rx="9" ry="3"/><ellipse cx="${x}" cy="${y + 23}" rx="9" ry="3"/><ellipse cx="${x}" cy="${y + 19}" rx="9" ry="3"/>`, tag: `<path d="M${x - 9} ${y + 28} V${y + 14} H${x + 9} V${y + 28} Z"/>`, paper: `<path d="M${x - 7} ${y + 29} V${y + 8} H${x + 4} L${x + 8} ${y + 12} V${y + 29} Z"/>`, box: `<rect x="${x - 10}" y="${y + 14}" width="20" height="15"/>` }[kind] || "";
      return `<path d="M${x - 24} ${y + 30} Q${x} ${y + 46} ${x + 24} ${y + 30} Z"/><path d="M${x} ${y - 0} L${x - 24} ${y + 30} M${x} ${y} L${x + 24} ${y + 30}" fill="none" stroke-width="${thin(sw)}"/>${icon}`;
    };
    return { vw: 150, vh: 132, svg: g(sw, `<path d="M52 126 H98 M75 126 V28 M63 126 L75 112 L87 126" fill="none"/><circle cx="75" cy="26" r="4"/><path d="M${lx} ${ly} L${rx} ${ry}" fill="none" stroke-width="${sw * 1.4}"/>${pan(lx, ly, (o.pans || [])[0])}${pan(rx, ry, (o.pans || [])[1])}`), slots: {} };
  },
};

// Fluid props are drawn straight into canvas units: fn(w, h, sw, opts)
export const FLUID_PROPS = {
  conveyor: (w, h, sw) => {
    const n = Math.max(3, Math.round(w / 38));
    let r = "";
    for (let i = 0; i < n; i++) r += `<circle cx="${(18 + (i * (w - 36)) / (n - 1)).toFixed(1)}" cy="${h * 0.42}" r="${h * 0.14}"/>`;
    return { svg: g(sw, `<rect x="2" y="${h * 0.12}" width="${w - 4}" height="${h * 0.6}" rx="${h * 0.3}"/>${r}<path d="M${w * 0.18} ${h * 0.72} V${h} M${w * 0.82} ${h * 0.72} V${h}" fill="none"/>`), slots: {} };
  },
  hole: (w, h, sw) => ({ svg: `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 2}" ry="${h / 2 - 2}" fill="#fff" stroke="${INK}" stroke-width="${sw}"/><ellipse cx="${w / 2}" cy="${h / 2 + 3}" rx="${w / 2 - 9}" ry="${h / 2 - 8}" fill="${INK}"/>`, slots: {} }),
  card: (w, h, sw) => ({ svg: g(sw, `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="8"/>`), slots: { text: { x: w / 2, y: h / 2, w: w - 12 } } }),
  bubble: (w, h, sw, o = {}) => ({ svg: g(sw, `<path d="M10 2 H${w - 10} Q${w - 2} 2 ${w - 2} 10 V${h - 22} Q${w - 2} ${h - 14} ${w - 10} ${h - 14} H${w * 0.4} L${w * 0.24} ${h - 2} L${w * 0.26} ${h - 14} H10 Q2 ${h - 14} 2 ${h - 22} V10 Q2 2 10 2 Z" ${o.dashed ? 'stroke-dasharray="7 6"' : ""}/>`), slots: { text: { x: w / 2, y: (h - 12) / 2 + 1, w: w - 22 } } }),
  timeline: (w, h, sw, o = {}) => {
    const ticks = o.ticks || [];
    const marks = ticks.map((t, i) => { const x = (ticks.length === 1 ? 0.5 : 0.1 + (0.8 * i) / (ticks.length - 1)) * w; return `<path d="M${x} ${h * 0.25} V${h * 0.75}" stroke="#ea580c" stroke-width="${sw}" fill="none"/>`; }).join("");
    const slots = {}; ticks.forEach((t, i) => { const x = (ticks.length === 1 ? 0.5 : 0.1 + (0.8 * i) / (ticks.length - 1)) * w; slots["t" + (i + 1)] = { x, y: h + 22, w: Math.min(w / ticks.length, 170) }; });
    return { svg: `<g stroke-linecap="round" fill="none"><path d="M2 ${h / 2} H${w - 6}" stroke="#ea580c" stroke-width="${sw * 1.1}" marker-end="url(#ah-orange)"/>${marks}</g>`, slots };
  },
};

export const PROP_NAMES = [...Object.keys(BOX_PROPS), ...Object.keys(FLUID_PROPS)];
export const PROP_INFO = {
  paper: "single page", papers: "fanned pages", cabinet: "3-drawer filing cabinet (slots d1 d2 d3)", box: "open carton (slot front)", machine: "hopper machine with dial, chute (slot panel)",
  funnel: "funnel", shelf: "3-row shelf (slots r1 r2 r3)", envelope: "sealed envelope", tag: "price/label tag (slot text)", coins: "coin stack", ledger: "open ledger (slot left)",
  stamp: "hand stamp", magnifier: "magnifying glass", screen: "monitor / video frame with play triangle (slot caption)", folder: "folder (slot text)", burst: "3 motion ticks",
  scale: "balance scale (opts tilt -1..1, pans [coins|tag|paper|box, ...])", conveyor: "conveyor belt (fluid: w,h)", hole: "floor hole, black (fluid)", card: "rounded label box (fluid, slot text)", bubble: "speech bubble (fluid, opts dashed, slot text)", timeline: "orange timeline arrow (fluid, opts ticks[])",
};
