// Generates the animated GitHub-profile scene as pure SVG (CSS animations, no JS).
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out';
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const n2 = (n) => +n.toFixed(2);

/* ------------------------------------------------------------------ CSS */
const css = `
text{font-family:'Courier New',Courier,monospace}
svg{shape-rendering:crispEdges}
.f1{fill:#3dff8a}.f2{fill:#1fbf63}.f3{fill:#0f7a3f}.f4{fill:#0a3d22}.fw{fill:#d8ffe6}.fb{fill:#030a05}
.s1{stroke:#3dff8a;stroke-width:2;fill:none}.s2{stroke:#1fbf63;stroke-width:1.5;fill:none}
.s3{stroke:#0f7a3f;stroke-width:1;fill:none}.sw{stroke:#d8ffe6;stroke-width:2;fill:none}
.lbl{font-size:9px;fill:#1fbf63;opacity:.85;letter-spacing:.5px}
.tiny{font-size:7px;fill:#3dff8a}
.vb{transform-box:view-box}
.hit{cursor:pointer}
@keyframes tw{0%,100%{opacity:.12}50%{opacity:1}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes scan{from{transform:translateY(-80px)}to{transform:translateY(560px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes prop{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.35)}}
@keyframes type{0%{transform:scaleX(0)}30%,85%{transform:scaleX(1)}95%,100%{transform:scaleX(0)}}
@keyframes press{0%,50%,62%,100%{fill:#1fbf63}54%,60%{fill:#d8ffe6}}
@keyframes ptr{0%,8%{transform:translate(60px,-40px);opacity:0}25%{opacity:1}45%,52%{transform:translate(0,0)}55%{transform:translate(0,2px)}60%{transform:translate(0,0)}90%{opacity:1}100%{transform:translate(0,0);opacity:0}}
@keyframes live{0%,58%{opacity:0}64%,92%{opacity:1}100%{opacity:0}}
@keyframes scroll{from{transform:translateY(0)}to{transform:translateY(-128px)}}
@keyframes dashmove{to{stroke-dashoffset:-24}}
@keyframes sig{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes pulse{0%,100%{opacity:.2}50%{opacity:.9}}
@keyframes walk{0%{transform:translateX(-40px);opacity:0}3%{opacity:1}97%{opacity:1}100%{transform:translateX(1200px);opacity:0}}
@keyframes legsA{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes legsB{0%,49%{opacity:0}50%,100%{opacity:1}}
@keyframes pace{0%{transform:translate(335px,430px) scaleX(1)}44%{transform:translate(430px,430px) scaleX(1)}50%{transform:translate(430px,430px) scaleX(-1)}94%{transform:translate(335px,430px) scaleX(-1)}100%{transform:translate(335px,430px) scaleX(1)}}
@keyframes mast{0%,100%{transform:rotate(-28deg)}50%{transform:rotate(28deg)}}
@keyframes fly1{0%,100%{transform:translate(0,0)}25%{transform:translate(120px,-18px)}50%{transform:translate(250px,8px)}75%{transform:translate(110px,26px)}}
@keyframes fly2{0%,100%{transform:translate(0,0)}30%{transform:translate(-140px,14px)}60%{transform:translate(-260px,-10px)}80%{transform:translate(-120px,-22px)}}
@keyframes fly3{0%,100%{transform:translate(0,0)}50%{transform:translate(160px,-14px)}}
@keyframes dockfly{0%,12%{transform:translate(0,0)}28%{transform:translate(0,-95px)}50%{transform:translate(70px,-120px)}72%{transform:translate(0,-95px)}88%,100%{transform:translate(0,0)}}
@keyframes climb{0%{transform:translate(1072px,422px) rotate(-29deg)}45%{transform:translate(1170px,366px) rotate(-29deg)}55%{transform:translate(1170px,366px) rotate(-29deg)}100%{transform:translate(1072px,422px) rotate(-29deg)}}
@keyframes belt{to{stroke-dashoffset:-16}}
@keyframes clk{to{transform:translateX(-24px)}}
@keyframes hl{to{stroke-dashoffset:-20}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes toast{0%,10%{opacity:0;transform:translateY(6px)}18%,80%{opacity:1;transform:translateY(0)}92%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

/* ------------------------------------------------------------ helpers */
const tw = () => `animation:tw ${n2(2 + rnd() * 5)}s ${n2(rnd() * 6)}s infinite`;
function windows(x, y, cols, rows, sx, sy, sz = 6) {
  let o = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    o += `<rect x="${x + c * sx}" y="${y + r * sy}" width="${sz}" height="${sz}" class="${rnd() < .3 ? 'f2' : 'f3'}" style="${tw()}"/>`;
  }
  return o;
}
const wheel = (cx, cy, r, dur) => `<g class="vb" style="transform-origin:${cx}px ${cy}px;animation:spin ${dur}s linear infinite"><circle cx="${cx}" cy="${cy}" r="${r}" class="s1 f4"/><path d="M${cx - r + 1} ${cy}H${cx + r - 1}M${cx} ${cy - r + 1}V${cy + r - 1}" class="s2"/></g>`;

function rover(scale = 1, offsetX = 0, delay = 0, withLidar = true) {
  return `<g class="vb" style="transform-origin:0 0;animation:pace ${n2(13)}s ease-in-out ${delay}s infinite"><g transform="translate(${offsetX},0) scale(${scale})">
  ${withLidar ? `<polygon points="22,-20 78,-36 78,-6" class="f1" style="animation:pulse 2.2s infinite"/>` : ''}
  <rect x="-24" y="-24" width="48" height="12" class="f4 s1"/>
  <rect x="-16" y="-31" width="30" height="7" class="f3 s2"/>
  <rect x="-26" y="-39" width="22" height="5" class="f3 s2" transform="rotate(-8 -26 -39)"/>
  <rect x="-18" y="-35" width="2" height="4" class="f2"/><rect x="-10" y="-35" width="2" height="4" class="f2"/>
  <rect x="9" y="-52" width="2" height="21" class="f1"/>
  <g class="vb" style="transform-origin:10px -52px;animation:mast 4s ease-in-out infinite"><rect x="3" y="-60" width="14" height="9" class="f4 s1"/><rect x="12" y="-57" width="3" height="3" class="fw"/></g>
  <rect x="20" y="-20" width="4" height="4" class="fw" style="animation:blink 1s infinite"/>
  ${wheel(-18, -6, 6, 1.2)}${wheel(0, -6, 6, 1.2)}${wheel(18, -6, 6, 1.2)}
  <path d="M-18 -12V-18M0 -12V-18M18 -12V-18" class="s3"/>
  </g></g>`;
}

function drone(x, y, s = 1, beam = false, pkg = false) {
  const prop = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="2.2" class="f1 vb" opacity=".55" style="transform-box:view-box;transform-origin:${cx}px ${cy}px;animation:prop .14s linear infinite"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${beam ? `<polygon points="0,8 -34,90 34,90" class="f1" style="animation:pulse 2.4s infinite" opacity=".15"/><path d="M-34 90H34" class="s2" stroke-dasharray="3 3" style="animation:dashmove 1s linear infinite"/>` : ''}
  <path d="M-8 -2L-22 -9M8 -2L22 -9M-8 2L-17 -3M8 2L17 -3" class="s1"/>
  <rect x="-9" y="-5" width="18" height="9" class="f4 s1"/>
  <rect x="-2" y="-2" width="4" height="3" class="fw" style="animation:blink .9s infinite"/>
  <path d="M-6 4V9M6 4V9M-9 9H-3M3 9H9" class="s2"/>
  <rect x="-3" y="5" width="6" height="4" class="f2"/>
  ${prop(-22, -10, 10)}${prop(22, -10, 10)}${prop(-17, -4, 7)}${prop(17, -4, 7)}
  ${pkg ? `<path d="M0 9V22" class="s3"/><rect x="-6" y="22" width="12" height="9" class="f3 s2"/><path d="M-6 26H6" class="s3"/>` : ''}
  </g>`;
}

const SPR = ['..X...X..', '...XXX...', '..XXXXX..', '.XX...XX.', 'XXXXXXXXX', 'X.XXXXX.X'];
const LEGA = ['X.X...X.X', '...X.X...'], LEGB = ['.X.....X.', '..X...X..'];
function sprite(rows, u, cls) { let o = ''; rows.forEach((row, ry) => [...row].forEach((ch, cx) => { if (ch === 'X') o += `<rect x="${cx * u}" y="${ry * u}" width="${u}" height="${u}" class="${cls}"/>`; })); return o; }
function mascot() {
  const u = 2.5;
  return `<g class="vb" style="animation:walk 48s linear infinite"><g transform="translate(0,410)">
  <polygon points="24,9 90,-6 90,26" class="f1" opacity=".14" style="animation:pulse 3s infinite"/>
  ${sprite(SPR, u, 'f1')}
  <rect x="${3 * u}" y="${3 * u}" width="${u}" height="${u}" class="fb"/><rect x="${5 * u}" y="${3 * u}" width="${u}" height="${u}" class="fw"/>
  <g style="animation:legsA .5s steps(1) infinite" transform="translate(0,${6 * u})">${sprite(LEGA, u, 'f1')}</g>
  <g style="animation:legsB .5s steps(1) infinite" transform="translate(0,${6 * u})">${sprite(LEGB, u, 'f1')}</g>
  </g></g>`;
}

/* ---- robot arm inverse kinematics ---- */
function ik(tx, ty, px, py, L1, L2, sign) {
  const dx = tx - px, dy = ty - py; let d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01);
  const base = Math.atan2(dx, -dy);
  const A = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const a1 = base + sign * A;
  const ex = px + L1 * Math.sin(a1), ey = py - L1 * Math.cos(a1);
  const a12 = Math.atan2(tx - ex, -(ty - ey));
  let a2 = (a12 - a1) * 180 / Math.PI; while (a2 > 180) a2 -= 360; while (a2 < -180) a2 += 360;
  return [+(a1 * 180 / Math.PI).toFixed(1), +a2.toFixed(1)];
}

/* ----------------------------------------------------------- districts */
function web() {
  const lines = [[270, 90], [278, 70], [286, 80], [294, 50]];
  return `<g id="d-web" class="hit"><text x="30" y="188" class="lbl">// web dev</text>
  <rect x="30" y="214" width="120" height="216" class="f4 s1"/>
  <rect x="80" y="192" width="40" height="18" class="s1"/><text x="100" y="205" class="tiny" text-anchor="middle" style="font-size:11px;font-weight:bold">&lt;/&gt;</text>
  <path d="M100 210V214" class="s1"/>
  <rect x="36" y="221" width="108" height="104" class="fb s2"/>
  <rect x="36" y="221" width="108" height="10" class="f3"/>
  <rect x="41" y="225" width="3" height="3" class="fw"/><rect x="48" y="225" width="3" height="3" class="f1"/><rect x="55" y="225" width="3" height="3" class="f2"/>
  <rect x="68" y="223" width="70" height="6" class="f4"/>
  <rect x="42" y="238" width="62" height="24" class="f3"/><rect x="108" y="238" width="30" height="24" class="f4 s3"/>
  ${lines.map(([y, w], i) => `<rect x="42" y="${y}" width="${w}" height="3" class="f1 vb" style="transform-origin:42px ${y}px;animation:type 7s steps(14) ${n2(.5 + i * .6)}s infinite"/>`).join('')}
  <rect x="42" y="303" width="30" height="11" class="f2" style="animation:press 7s infinite"/><text x="57" y="311" class="tiny" text-anchor="middle" style="fill:#030a05;font-size:6px;font-weight:bold">DEPLOY</text>
  <text x="80" y="311" class="tiny" style="animation:live 7s infinite">✓ live</text>
  <g class="vb" style="animation:ptr 7s ease-in-out infinite"><polygon points="52,304 52,316 55,313 58,319 60,318 57,312 61,312" class="fw"/></g>
  ${windows(38, 332, 8, 7, 13, 13)}
  </g>`;
}

function code() {
  const L = []; for (let i = 0; i < 16; i++) L.push([Math.floor(rnd() * 4) * 8, 14 + Math.floor(rnd() * 56), ['f1', 'f2', 'fw', 'f3'][Math.floor(rnd() * 4)]]);
  const lines = (dy) => L.map(([ind, w, c], i) => `<rect x="${190 + ind}" y="${dy + i * 8}" width="${Math.min(w, 96 - ind)}" height="3" class="${c}"/>`).join('');
  const lyr = [[196, [204, 220, 236]], [224, [200, 212, 228, 242]], [252, [204, 218, 232, 246]], [280, [214, 232]]];
  let edges = '', nodes = '';
  for (let l = 0; l < lyr.length - 1; l++) lyr[l][1].forEach((y1) => lyr[l + 1][1].forEach((y2) => { edges += `<path d="M${lyr[l][0]} ${y1}L${lyr[l + 1][0]} ${y2}" class="s3" style="animation:pulse ${n2(1.5 + rnd() * 2)}s ${n2(rnd() * 2)}s infinite"/>`; }));
  lyr.forEach(([x, ys]) => ys.forEach((y) => { nodes += `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" class="f1" style="${tw()}"/>`; }));
  return `<g id="d-code" class="hit"><text x="176" y="175" class="lbl">// code + ai</text>
  <rect x="175" y="182" width="125" height="248" class="f4 s1"/>
  <rect x="181" y="190" width="113" height="64" class="fb s3"/>${edges}${nodes}
  <rect x="181" y="260" width="113" height="102" class="fb s2"/>
  <clipPath id="cclip"><rect x="183" y="262" width="109" height="98"/></clipPath>
  <g clip-path="url(#cclip)"><g style="animation:scroll 6s linear infinite">${lines(264)}${lines(264 + 128)}</g></g>
  <rect x="290" y="262" width="2" height="98" class="f3"/>
  <rect x="181" y="364" width="113" height="10" class="f3"/><text x="186" y="372" class="tiny" style="fill:#d8ffe6;font-size:6px">● build passing   main</text>
  ${windows(184, 382, 9, 4, 12, 11, 5)}
  </g>`;
}

function roverDistrict() {
  let steps = ''; // little dunes
  const dunes = '318,430 318,424 336,424 336,418 352,418 352,424 440,424 440,420 462,420 462,430';
  return `<g id="d-rover" class="hit"><text x="320" y="373" class="lbl">// rovers</text>
  <polygon points="${dunes}" class="f4"/>
  <polygon points="318,430 318,424 336,424 336,418 352,418 352,424" class="s3"/>
  <rect x="445" y="412" width="8" height="8" class="f3"/><rect x="452" y="418" width="5" height="5" class="f3"/>
  ${rover(1, 0, 0, true)}${rover(.55, -34, -.9, false)}${rover(.42, -52, -1.7, false)}
  <path d="M470 430V396M466 396H474" class="s3"/><rect x="465" y="391" width="10" height="5" class="f4 s2"/>
  </g>`;
}

function drones() {
  return `<g id="d-drone" class="hit"><text x="330" y="86" class="lbl">// drones · mapping</text>
  <path d="M330 92H600" class="s3" stroke-dasharray="2 4" style="animation:dashmove 3s linear infinite"/>
  <g class="vb" style="animation:fly1 14s ease-in-out infinite">${drone(360, 150, 1.25, true)}</g>
  <g class="vb" style="animation:fly2 17s ease-in-out infinite">${drone(780, 120, 1, false, true)}</g>
  <g class="vb" style="animation:fly3 11s ease-in-out infinite" opacity=".6">${drone(520, 108, .6)}</g>
  </g>`;
}

function vlsi() {
  const X = 500, Y = 285, W = 270, H = 145;
  let pins = '';
  for (let i = 0; i < 19; i++) pins += `<rect x="${X + 8 + i * 14}" y="${Y - 6}" width="6" height="6" class="${i % 3 ? 'f3' : 'f2'}"/>`;
  for (let j = 0; j < 10; j++) pins += `<rect x="${X - 6}" y="${Y + 10 + j * 13}" width="6" height="5" class="f3"/><rect x="${X + W}" y="${Y + 10 + j * 13}" width="6" height="5" class="f3"/>`;
  let cells = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) cells += `<rect x="${X + 134 + c * 12.4}" y="${Y + 10 + r * 12.4}" width="9" height="9" class="${['f3', 'f2', 'f1', 'f3'][Math.floor(rnd() * 4)]}" style="animation:tw ${n2(1.2 + rnd() * 4)}s ${n2(rnd() * 4)}s infinite"/>`;
  const gate = (y, t) => `<rect x="${X + 24}" y="${y}" width="32" height="17" class="fb s1"/><text x="${X + 40}" y="${y + 12}" class="tiny" text-anchor="middle" style="font-size:8px">${t}</text>`;
  const wires = `M${X} ${Y + 18}H${X + 24} M${X} ${Y + 28}H${X + 14}V${Y + 44}H${X + 24} M${X + 56} ${Y + 18}H${X + 92}V${Y + 24}H${X + 100} M${X + 56} ${Y + 53}H${X + 80}V${Y + 62}H${X + 100} M${X} ${Y + 98}H${X + 24} M${X + 56} ${Y + 98}H${X + 100}`;
  const sigs = [`M${X} ${Y + 18}H${X + 24}M${X + 56} ${Y + 18}H${X + 92}V${Y + 24}H${X + 100}`, `M${X} ${Y + 28}H${X + 14}V${Y + 44}H${X + 24}M${X + 56} ${Y + 53}H${X + 80}V${Y + 62}H${X + 100}`, `M${X} ${Y + 98}H${X + 24}M${X + 56} ${Y + 98}H${X + 100}`];
  let wave = ''; for (let i = 0; i < 14; i++) wave += `h12v-10h12v10`;
  return `<g id="d-vlsi" class="hit"><text x="${X}" y="238" class="lbl">// vlsi · rtl → layout</text>
  <clipPath id="wclip"><rect x="${X}" y="244" width="${W}" height="14"/></clipPath>
  <text x="${X - 3}" y="262" class="tiny" text-anchor="end">clk</text>
  <g clip-path="url(#wclip)"><path d="M${X} 256${wave}" class="s2 vb" style="animation:clk .8s linear infinite"/></g>
  ${pins}
  <rect x="${X}" y="${Y}" width="${W}" height="${H}" class="f4 s1"/><rect x="${X + 6}" y="${Y + 6}" width="${W - 12}" height="${H - 12}" class="s3"/>
  <circle cx="${X + 12}" cy="${Y + 12}" r="2.5" class="f1"/>
  ${gate(Y + 10, 'AND')}${gate(Y + 45, 'OR')}${gate(Y + 90, 'NOT')}
  <path d="${wires}" class="s2"/>
  ${sigs.map((d, i) => `<path d="${d}" pathLength="100" class="sw" stroke-dasharray="10 90" style="animation:sig ${2.4 + i * .5}s ${i * .7}s linear infinite"/>`).join('')}
  <rect x="${X + 100}" y="${Y + 17}" width="18" height="14" class="f2"/><text x="${X + 109}" y="${Y + 27}" class="tiny" text-anchor="middle" style="fill:#030a05;font-size:7px">S0</text>
  <rect x="${X + 100}" y="${Y + 55}" width="18" height="14" class="f2"/><text x="${X + 109}" y="${Y + 65}" class="tiny" text-anchor="middle" style="fill:#030a05;font-size:7px">S1</text>
  <rect x="${X + 100}" y="${Y + 91}" width="18" height="14" class="f2"/><text x="${X + 109}" y="${Y + 101}" class="tiny" text-anchor="middle" style="fill:#030a05;font-size:7px">S2</text>
  <rect x="${X + 130}" y="${Y + 6}" width="${W - 142}" height="${H - 12}" class="s3" stroke-dasharray="4 3" style="animation:hl 3s linear infinite"/>
  ${cells}
  <text x="${X + W - 10}" y="${Y + H - 1}" class="tiny" text-anchor="end" style="font-size:6px;opacity:.8">layout · building</text>
  </g>`;
}

function robotics() {
  const P = [880, 405], L1 = 40, L2 = 46;
  const pickAbove = ik(844, 384, P[0], P[1], L1, L2, 1), pick = ik(844, 411, P[0], P[1], L1, L2, 1);
  const placeAbove = ik(938, 350, P[0], P[1], L1, L2, -1), place = ik(938, 374, P[0], P[1], L1, L2, -1);
  const mid = [-20, 10];
  const kf = (i) => `@keyframes arm${i + 1}{0%{transform:rotate(0deg)}12%{transform:rotate(${pickAbove[i]}deg)}22%,30%{transform:rotate(${pick[i]}deg)}40%{transform:rotate(${pickAbove[i]}deg)}52%{transform:rotate(${i ? 0 : mid[0]}deg)}64%{transform:rotate(${placeAbove[i]}deg)}74%,80%{transform:rotate(${place[i]}deg)}90%{transform:rotate(${placeAbove[i]}deg)}100%{transform:rotate(0deg)}}`;
  const extra = `${kf(0)}${kf(1)}
@keyframes gripL{0%,24%{transform:translateX(-2px)}30%,76%{transform:translateX(2px)}82%,100%{transform:translateX(-2px)}}
@keyframes gripR{0%,24%{transform:translateX(2px)}30%,76%{transform:translateX(-2px)}82%,100%{transform:translateX(2px)}}
@keyframes boxPick{0%,28%{opacity:1}29%,95%{opacity:0}100%{opacity:1}}
@keyframes boxHeld{0%,28%{opacity:0}29%,76%{opacity:1}77%,100%{opacity:0}}
@keyframes boxShelf{0%,76%{opacity:0}77%,95%{opacity:1}100%{opacity:0}}`;
  return { extra, svg: `<g id="d-robot" class="hit"><text x="800" y="305" class="lbl">// robotics · manipulation</text>
  <rect x="796" y="418" width="168" height="12" class="f4 s1"/>
  <path d="M798 421H962" class="s2" stroke-dasharray="8 8" style="animation:belt .5s linear infinite"/>
  ${[804, 830, 856, 882, 908, 934, 954].map((x) => `<circle cx="${x}" cy="429" r="2.5" class="f2"/>`).join('')}
  <rect x="926" y="381" width="34" height="3" class="f2"/><path d="M928 384V418M958 384V418" class="s3"/>
  <rect x="837" y="400" width="14" height="12" class="f3 s2" style="animation:boxPick 6s infinite"/>
  <rect x="931" y="368" width="14" height="12" class="f3 s2" style="animation:boxShelf 6s infinite"/>
  <rect x="866" y="405" width="28" height="13" class="f4 s1"/><rect x="872" y="409" width="16" height="3" class="f1" style="animation:blink 1.4s infinite"/>
  <g class="vb" style="transform-origin:${P[0]}px ${P[1]}px;animation:arm1 6s ease-in-out infinite">
    <rect x="${P[0] - 4}" y="${P[1] - L1}" width="8" height="${L1}" class="f3 s1"/>
    <g class="vb" style="transform-origin:${P[0]}px ${P[1] - L1}px;animation:arm2 6s ease-in-out infinite">
      <rect x="${P[0] - 3}" y="${P[1] - L1 - L2 + 8}" width="6" height="${L2 - 8}" class="f2 s1"/>
      <g style="animation:gripL 6s infinite"><rect x="${P[0] - 7}" y="${P[1] - L1 - L2}" width="3" height="10" class="f1"/></g>
      <g style="animation:gripR 6s infinite"><rect x="${P[0] + 4}" y="${P[1] - L1 - L2}" width="3" height="10" class="f1"/></g>
      <rect x="${P[0] - 7}" y="${P[1] - L1 - L2 - 6}" width="14" height="12" class="f3 s2" style="animation:boxHeld 6s infinite"/>
      <circle cx="${P[0]}" cy="${P[1] - L1}" r="4" class="f1"/>
    </g>
    <circle cx="${P[0]}" cy="${P[1]}" r="5" class="f1"/>
  </g></g>` };
}

function dockAndHill() {
  const ramp = '1060,430 1190,357 1200,357 1200,430';
  return `<g id="d-dock" class="hit"><text x="990" y="288" class="lbl">// drone dock</text>
  <rect x="990" y="424" width="62" height="6" class="f3 s1"/><text x="1021" y="423" class="tiny" text-anchor="middle" style="font-size:9px;font-weight:bold">H</text>
  <path d="M994 424V392M994 392H1004" class="s2"/><rect x="1004" y="388" width="8" height="8" class="f4 s1"/><rect x="1006" y="390" width="4" height="4" class="f1" style="animation:blink 1.2s infinite"/>
  <g class="vb" style="animation:dockfly 12s ease-in-out infinite">${drone(1021, 410, 1.1, false)}</g>
  <polygon points="${ramp}" class="f4"/><path d="M1060 430L1190 357" class="s1" style="shape-rendering:geometricPrecision"/>
  <text x="1192" y="338" class="lbl" text-anchor="end">// off-road</text>
  <g class="vb" style="transform-origin:0 0;animation:climb 12s ease-in-out infinite"><g transform="scale(.78)">${rover(1, 0, 0, false).replace(/<g class="vb" style="transform-origin:0 0;animation:pace[^"]*">/, '<g>')}</g></g>
  </g>`;
}

/* -------------------------------------------------------------- scene */
function stars() {
  let o = ''; for (let i = 0; i < 60; i++) { const s = rnd() < .2 ? 3 : 2; o += `<rect x="${Math.floor(rnd() * 1190)}" y="${Math.floor(rnd() * 300)}" width="${s}" height="${s}" class="f1" style="${tw()}"/>`; }
  return o;
}

function scene({ viewBox = '0 0 1200 500', caption = '', width = 1200, height = 500, full = true, interactive = false }) {
  const rb = robotics();
  const vb = viewBox.split(' ').map(Number);
  const cap = caption ? `<g><rect x="${vb[0] + 10}" y="${vb[1] + 8}" width="${caption.length * 9 + 20}" height="22" class="fb" opacity=".8"/><text x="${vb[0] + 20}" y="${vb[1] + 24}" style="font-size:14px;font-weight:bold;fill:#3dff8a">${caption}<tspan style="animation:blink 1s infinite">█</tspan></text></g>` : '';
  const title = full ? `<text x="20" y="38" style="font-size:26px;font-weight:bold;fill:#3dff8a;letter-spacing:1px">ONE LAYER DEEPER<tspan style="animation:blink 1s infinite">█</tspan></text>
  <text x="21" y="58" style="font-size:11px;fill:#1fbf63">a night walk through everything I build</text>` : '';
  const footer = full ? `<text x="20" y="484" class="lbl" style="opacity:.6">dashed = still building</text>
  <text x="1180" y="484" text-anchor="end" style="font-size:11px;font-weight:bold;fill:#3dff8a">NEXT LAYER <tspan style="animation:blink 1.2s infinite">→</tspan></text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}" role="img" aria-label="Animated pixel night-city of web, code, VLSI, rover, drone and robotics projects">
<style>${css}${rb.extra}</style>
<rect x="0" y="0" width="1200" height="500" class="fb"/>
<rect x="0" y="300" width="1200" height="200" fill="#04140a" opacity=".6"/>
${stars()}
<g id="scenery">${title}</g>
${web()}${code()}${roverDistrict()}${drones()}${vlsi()}${rb.svg}${dockAndHill()}
<path d="M0 430H1200" class="s1"/><path d="M0 445H1200" class="s3" stroke-dasharray="10 8" style="animation:dashmove 2s linear infinite"/>
<path d="M0 430H1200" pathLength="100" class="sw" stroke-dasharray="3 97" style="animation:sig 7s linear infinite"/>
${mascot()}
${footer}
<rect x="0" y="0" width="1200" height="40" fill="#3dff8a" opacity=".05" class="vb" style="animation:scan 7s linear infinite"/>
<g id="toast"></g>
${cap}
</svg>`;
}

/* ---------------------------------------------------------- buttons */
function button(n, label, hint) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 52" width="1200" height="52"><style>${css}</style>
<rect width="1200" height="52" class="fb"/><rect x="1" y="1" width="1198" height="50" class="s2"/>
<rect x="1" y="1" width="1198" height="50" class="s3" stroke-dasharray="6 6" style="animation:hl 2s linear infinite" opacity=".6"/>
<text x="24" y="32" style="font-size:18px;font-weight:bold;fill:#3dff8a">▶ ${n} · ${label}</text>
<text x="1176" y="31" text-anchor="end" style="font-size:12px;fill:#1fbf63">${hint}<tspan style="animation:blink 1s infinite" class="f1"> █</tspan></text></svg>`;
}

/* ------------------------------------------------------------- write */
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
const w = (f, s) => fs.writeFileSync(path.join(OUT, 'assets', f), s);
w('header.svg', scene({}));
const zooms = {
  web: ['0 195 504 210', 'WEB DEV'], code: ['100 165 528 220', 'CODE + AI'], rover: ['280 240 480 200', 'ROVERS'],
  drone: ['340 70 480 200', 'DRONES'], vlsi: ['400 232 468 195', 'VLSI'], robotics: ['760 270 480 200', 'ROBOTICS'],
};
for (const [k, [vb, cap]] of Object.entries(zooms)) w(`scene-${k}.svg`, scene({ viewBox: vb, caption: cap, width: 1200, height: 500, full: false }));
const btns = [['01', 'WEB DEVELOPMENT', 'web'], ['02', 'CODING + AI', 'code'], ['03', 'VLSI / CHIP DESIGN', 'vlsi'], ['04', 'ROVERS', 'rover'], ['05', 'DRONES', 'drone'], ['06', 'ROBOTICS', 'robotics']];
for (const [n, l, k] of btns) w(`btn-${k}.svg`, button(n, l, 'click to open'));
// raw scene (no wrapper) for the interactive page
fs.writeFileSync(path.join(OUT, 'scene.inline.svg'), scene({ interactive: true }));
console.log('built', fs.readdirSync(path.join(OUT, 'assets')).length, 'assets');
const tpl = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
fs.writeFileSync(path.join(OUT, 'index.html'), tpl.replace('<!--SCENE-->', fs.readFileSync(path.join(OUT, 'scene.inline.svg'), 'utf8')));
