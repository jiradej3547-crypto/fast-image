// ===== FAST Picture — โค้ดที่ใช้ร่วมกันระหว่างหน้าตู้ (index.html) และหน้าแต่งรูป (edit.html) =====

const GAS_URL = 'https://script.google.com/macros/s/AKfycbz2eDdOCS_VSONme3t59YRA-8NSZoUoM02oa4F0QJqHG4-xydAVtESVkC8iM2rElMNV/exec';

/* ---------- ส่วนหัว (โลโก้ + ข้อความ) และข้อความงาน — แก้ตรงนี้ได้ ---------- */
const HEADER = {
  logo: 'logo.png',
  lines: ['Faculty of', 'Advanced Science', 'and Technology'],
  color: '#2f6b35',            // สีโลโก้/ข้อความบนพื้นสีอ่อน (บนพื้นเข้มจะเป็นสีขาวเอง)
};
const TITLE = '146th Graduation Ceremony';        // ข้อความงาน (ผู้ใช้แก้ไม่ได้)

/* ---------- การตกแต่ง ---------- */
// bg = สีพื้น, pattern = ลายพื้น, shape = รูปทรงรูป, border = ขอบรอบรูป,
// stickers = ชุดสติกเกอร์, seed = ตำแหน่งสุ่มสติกเกอร์, spacing = ระยะห่าง, title = สีข้อความ ('auto' = เลือกให้เอง)
const DEFAULT_STYLE = {
  theme: 'classic', bg: '#f5f0e6', pattern: 'solid', shape: 'square', border: 'none',
  stickers: 'none', seed: 1, spacing: 'normal', title: 'auto', date: false,
};

const THEMES = {
  classic:  { name: 'Classic',   bg: '#f5f0e6', pattern: 'solid',   shape: 'square', border: 'none',   stickers: 'none',     title: 'auto' },
  sage:     { name: 'Sage',      bg: '#a7b59a', pattern: 'solid',   shape: 'round',  border: 'white',  stickers: 'flowers',  title: '#ffffff' },
  terra:    { name: 'Terracotta',bg: '#b0532e', pattern: 'solid',   shape: 'square', border: 'none',   stickers: 'none',     title: '#f5e6cf' },
  blush:    { name: 'Blush',     bg: '#f6d3da', pattern: 'dots',    shape: 'round',  border: 'white',  stickers: 'hearts',   title: '#c0546f' },
  gingham:  { name: 'Picnic',    bg: '#f7e3dc', pattern: 'gingham', shape: 'circle', border: 'white',  stickers: 'stars',    title: '#b3261e' },
  lavender: { name: 'Doodle',    bg: '#b8a5e3', pattern: 'dots',    shape: 'round',  border: 'white',  stickers: 'mix',      title: '#ffffff' },
  sweet:    { name: 'Sweetheart',bg: '#ffc2d1', pattern: 'hearts',  shape: 'heart',  border: 'none',   stickers: 'sparkles', title: '#c9184a' },
  midnight: { name: 'Midnight',  bg: '#16182c', pattern: 'sparkle', shape: 'arch',   border: 'line',   stickers: 'sparkles', title: '#e6c46a' },
  fasty:    { name: 'Fasty',     bg: '#ff8a3d', pattern: 'stripes', shape: 'round',  border: 'white',  stickers: 'fasty',    title: '#ffffff' },
};

const COLORS = ['#f5f0e6', '#ffffff', '#111111', '#f6d3da', '#bfe3ff', '#c8f0d8',
                '#a7b59a', '#b8a5e3', '#ff8a3d', '#b0532e', '#c1121f', '#16182c'];
const TITLE_COLORS = ['auto', '#b08d3c', '#5a4214', '#2f6b35', '#1d3557',
                      '#111111', '#ffffff', '#c0546f', '#c1121f'];

const PATTERNS = [['solid', 'Plain'], ['dots', 'Dots'], ['gingham', 'Gingham'], ['stripes', 'Stripes'],
                  ['grid', 'Grid'], ['sparkle', 'Sparkle'], ['hearts', 'Hearts']];
const SHAPES = [['square', 'Square'], ['round', 'Rounded'], ['circle', 'Circle'], ['heart', 'Heart'], ['arch', 'Arch']];
const BORDERS = [['none', 'None'], ['white', 'Polaroid'], ['line', 'Line'], ['shadow', 'Shadow']];
const SPACINGS = [['tight', 'Tight'], ['normal', 'Normal'], ['airy', 'Airy']];
const STICKERS = [['none', 'None'], ['hearts', 'Hearts'], ['stars', 'Stars'], ['sparkles', 'Sparkles'],
                  ['flowers', 'Flowers'], ['fasty', 'Fasty'], ['mix', 'Mix']];

/* ---------- แบบกรอบ (ทุกช่องจัตุรัส) ---------- */
// ระยะขอบ (m) และช่องว่างระหว่างรูป (g) คิดเป็นสัดส่วนของขนาดรูป
const SPACING = {
  tight:  { m: 0.06, g: 0.025 },
  normal: { m: 0.09, g: 0.045 },
  airy:   { m: 0.13, g: 0.08 },
};
const LAYOUT_DEFS = {
  one:    ['1 Photo',          1, 1, 1000],
  two:    ['2 Photos',         1, 2,  700],
  strip3: ['3 Photos (Strip)', 1, 3,  500],
  strip4: ['4 Photos (Strip)', 1, 4,  500],
  grid4:  ['4 Photos (Grid)',  2, 2,  540],
  grid6:  ['6 Photos (Grid)',  2, 3,  480],
};

// border = ขอบรอบรูป (ถ้ามีขอบ ต้องเว้นที่เพิ่มไม่ให้ขอบชนกัน)
function makeLayout(key, spacing = 'normal', border = 'none') {
  const [name, cols, rows, S] = LAYOUT_DEFS[key];
  const sp = SPACING[spacing] || SPACING.normal;
  const extra = border === 'white' ? 0.07 : border === 'line' ? 0.05 : border === 'shadow' ? 0.03 : 0;
  const m = Math.round(Math.max(36, S * (sp.m + extra / 2)));
  const g = Math.round(Math.max(12, S * (sp.g + extra)));
  const w = 2 * m + cols * S + (cols - 1) * g;
  const head = Math.round(Math.max(190, w * 0.23));        // ส่วนหัว: โลโก้ + ข้อความ
  const band = Math.round(Math.max(150, w * 0.15));        // ส่วนล่าง: ข้อความงาน + วันที่
  const h = head + rows * S + (rows - 1) * g + band;
  const slots = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      slots.push([m + c * (S + g), head + r * (S + g), S, S]);
  return { key, name, w, h, m, g, head, band, frame: `frame-${key}.png`, slots };
}
const LAYOUTS = Object.fromEntries(Object.keys(LAYOUT_DEFS).map(k => [k, makeLayout(k)]));

/* ---------- โหลดรูป (เก็บไว้ไม่ต้องโหลดซ้ำ) ---------- */
const imgCache = {};
function loadImg(src) {
  if (!(src in imgCache)) {
    imgCache[src] = new Promise(res => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = src;
    });
  }
  return imgCache[src];
}

/* ---------- สี ---------- */
function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function isLight(hex) {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
}
// ผสมสีไปทาง ขาว (amt>0) หรือ ดำ (amt<0)
function shade(hex, amt) {
  const t = amt > 0 ? 255 : 0, a = Math.abs(amt);
  const [r, g, b] = rgb(hex).map(v => Math.round(v + (t - v) * a));
  return `rgb(${r},${g},${b})`;
}
const inkOf = (bg, k = 0.14) => isLight(bg) ? shade(bg, -k) : shade(bg, k);   // สีลายบนพื้น
const textColor = hex => isLight(hex) ? '#222' : '#fff';
const headColor = st => (st.title && st.title !== 'auto') ? st.title
                        : isLight(st.bg) ? HEADER.color : '#fff';

// เปลี่ยนสีรูปสีเดียว (โลโก้) ให้เป็นสีที่ต้องการ
function tint(img, color) {
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

// สุ่มแบบกำหนดผลได้ (seed เดิม = ตำแหน่งเดิมทุกครั้ง)
function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- รูปทรงพื้นฐาน ---------- */
function pathRound(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function pathHeart(ctx, cx, cy, size) {               // หัวใจกว้าง ~size
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.95);
  ctx.bezierCurveTo(cx - s * 1.25, cy + s * 0.05, cx - s * 0.95, cy - s * 0.95, cx, cy - s * 0.4);
  ctx.bezierCurveTo(cx + s * 0.95, cy - s * 0.95, cx + s * 1.25, cy + s * 0.05, cx, cy + s * 0.95);
  ctx.closePath();
}
function pathStar(ctx, cx, cy, r, points = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rr = i % 2 ? r * inner : r, a = -Math.PI / 2 + i * Math.PI / points;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function pathSparkle(ctx, cx, cy, r) {               // ประกาย 4 แฉก
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.quadraticCurveTo(cx, cy, cx + Math.cos(a + Math.PI / 2) * r, cy + Math.sin(a + Math.PI / 2) * r);
  }
  ctx.closePath();
}
function pathFlower(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5 - Math.PI / 2;
    ctx.moveTo(cx + Math.cos(a) * r * 0.55 + r * 0.42, cy + Math.sin(a) * r * 0.55);
    ctx.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.42, 0, Math.PI * 2);
  }
}

// เส้นรอบช่องรูปตามรูปทรง
function pathShape(ctx, shape, x, y, w, h) {
  const m = Math.min(w, h);
  switch (shape) {
    case 'round':  pathRound(ctx, x, y, w, h, m * 0.09); break;
    case 'circle': ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); break;
    case 'heart':  pathHeart(ctx, x + w / 2, y + h / 2 + h * 0.03, m * 1.04); break;
    case 'arch':
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + w / 2);
      ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      break;
    default: ctx.beginPath(); ctx.rect(x, y, w, h);
  }
}

/* ---------- ลายพื้น ---------- */
function drawPattern(ctx, W, H, st, unit) {
  const ink = inkOf(st.bg);
  ctx.save();
  ctx.fillStyle = ink; ctx.strokeStyle = ink;
  const u = unit;
  switch (st.pattern) {
    case 'dots':
      for (let y = 0, row = 0; y < H + u; y += u, row++)
        for (let x = (row % 2) * u / 2; x < W + u; x += u) {
          ctx.beginPath(); ctx.arc(x, y, u * 0.13, 0, Math.PI * 2); ctx.fill();
        }
      break;
    case 'gingham': {
      const band = u * 0.9;
      ctx.globalAlpha = 0.45;
      for (let x = 0; x < W; x += band * 2) ctx.fillRect(x, 0, band, H);
      for (let y = 0; y < H; y += band * 2) ctx.fillRect(0, y, W, band);
      break;
    }
    case 'stripes':
      ctx.lineWidth = u * 0.28;
      for (let x = -H; x < W + H; x += u * 0.9) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke();
      }
      break;
    case 'grid':
      ctx.lineWidth = Math.max(1, u * 0.03);
      for (let x = 0; x < W; x += u * 0.7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += u * 0.7) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      break;
    case 'sparkle': {
      const r = rng(7);
      ctx.fillStyle = isLight(st.bg) ? shade(st.bg, -0.25) : '#ffe9a8';
      const n = Math.round(W * H / (u * u) * 0.5);
      for (let i = 0; i < n; i++) {
        ctx.globalAlpha = 0.35 + r() * 0.6;
        pathSparkle(ctx, r() * W, r() * H, u * (0.08 + r() * 0.16)); ctx.fill();
      }
      break;
    }
    case 'hearts':
      ctx.globalAlpha = 0.8;
      for (let y = u / 2, row = 0; y < H + u; y += u * 1.1, row++)
        for (let x = (row % 2) * u * 0.6; x < W + u; x += u * 1.2) {
          pathHeart(ctx, x, y, u * 0.38); ctx.fill();
        }
      break;
  }
  ctx.restore();
}

/* ---------- สติกเกอร์ ---------- */
const STICKER_COLORS = {
  hearts:   ['#ff5c8a', '#ff8fab', '#e63946'],
  stars:    ['#ffd23f', '#ffb703', '#ffe066'],
  sparkles: ['#ffffff', '#ffe9a8', '#ffd6e7'],
  flowers:  ['#ffffff', '#ffd6e7', '#fff3b0'],
};

function drawOneSticker(ctx, type, x, y, r, rot, color, fasty) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  if (type === 'fasty') {
    if (fasty) {
      const w = r * 2.3, h = w * fasty.height / fasty.width;
      ctx.shadowColor = '#0005'; ctx.shadowBlur = r * 0.25; ctx.shadowOffsetY = r * 0.08;
      ctx.drawImage(fasty, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
    return;
  }
  if (type === 'hearts') pathHeart(ctx, 0, 0, r * 2);
  else if (type === 'stars') pathStar(ctx, 0, 0, r);
  else if (type === 'sparkles') pathSparkle(ctx, 0, 0, r);
  else pathFlower(ctx, 0, 0, r);
  // ขอบขาวแบบสติกเกอร์
  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.28; ctx.strokeStyle = type === 'sparkles' ? '#0000' : '#fff';
  ctx.shadowColor = '#0004'; ctx.shadowBlur = r * 0.2; ctx.shadowOffsetY = r * 0.06;
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color; ctx.fill();
  if (type === 'flowers') {
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffb703'; ctx.fill();
  }
  ctx.restore();
}

async function drawStickers(ctx, L, s, st) {
  if (!st.stickers || st.stickers === 'none') return;
  const fasty = await loadImg('fasty.png');
  const R = rng(st.seed || 1);
  // ตำแหน่งที่วางได้: มุมของแต่ละรูป (ทับขอบรูปนิดหน่อย) — ไม่วางบนหัวกรอบ/ข้อความงาน
  const near = L.slots[0][2] * 0.25;
  const spots = [];
  L.slots.forEach(([x, y, w, h]) => {
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(p => {
      if (!spots.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < near)) spots.push(p);
    });
  });
  // สลับลำดับแล้วเลือกบางจุด
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const count = Math.min(spots.length, Math.max(3, Math.round(spots.length * 0.6)));
  const base = Math.min(L.slots[0][2], 600) * 0.09;
  const types = st.stickers === 'mix' ? ['hearts', 'stars', 'sparkles', 'flowers'] : [st.stickers];
  for (let i = 0; i < count; i++) {
    const [px, py] = spots[i];
    const type = types[Math.floor(R() * types.length)];
    const pal = STICKER_COLORS[type] || ['#fff'];
    const r = base * (type === 'fasty' ? 1.15 : 0.75 + R() * 0.55);
    const jx = (R() - 0.5) * base * 0.8, jy = (R() - 0.5) * base * 0.8;
    drawOneSticker(ctx, type, (px + jx) * s, (py + jy) * s, r * s, (R() - 0.5) * 0.9,
                   pal[Math.floor(R() * pal.length)], fasty);
  }
}

/* ---------- ส่วนหัว: โลโก้ | ข้อความ 3 บรรทัด ---------- */
const SANS = '"Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif';

async function drawHeader(ctx, L, s, st) {
  const col = headColor(st);
  const logo = await loadImg(HEADER.logo);
  const lh = L.head * 0.74;                          // ขนาดโลโก้
  const fs = lh * 0.26;                              // ขนาดตัวหนังสือ
  ctx.font = `bold ${fs * s}px ${SANS}`;
  const tw = Math.max(...HEADER.lines.map(t => ctx.measureText(t).width)) / s;
  const gap = lh * 0.16;
  let total = (logo ? lh + gap * 2 : 0) + tw;
  const k = Math.min(1, (L.w - 2 * L.m) / total);   // กว้างเกิน → ย่อทั้งชุด
  const lsz = lh * k, g2 = gap * k, f2 = fs * k;
  total *= k;
  let x = (L.w - total) / 2;
  const cy = L.head * 0.52;

  if (logo) {
    ctx.drawImage(tint(logo, col), x * s, (cy - lsz / 2) * s, lsz * s, lsz * s);
    x += lsz + g2;
    ctx.fillStyle = col;
    ctx.fillRect(x * s, (cy - lsz * 0.45) * s, Math.max(1, 2 * k * s), lsz * 0.9 * s);   // เส้นคั่น
    x += g2;
  }
  ctx.fillStyle = col;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${f2 * s}px ${SANS}`;
  const lineH = f2 * 1.22;
  HEADER.lines.forEach((t, i) => {
    ctx.fillText(t, x * s, (cy + (i - (HEADER.lines.length - 1) / 2) * lineH) * s);
  });
}

/* ---------- ส่วนล่าง: ข้อความงาน (มินิมอล) + วันที่ ---------- */
function drawTracked(ctx, text, cx, y, track) {      // ตัวอักษรเว้นระยะ ตรงกลาง
  const chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + track * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, x, y); x += widths[i] + track; });
  return total;
}
function trackedWidth(ctx, text, track) {
  return [...text].reduce((a, c) => a + ctx.measureText(c).width, 0) + track * (text.length - 1);
}
function titleColor(st) {
  if (st.title && st.title !== 'auto') return st.title;
  return isLight(st.bg) ? '#5a4214' : '#e6c46a';
}

function drawBand(ctx, L, s, st) {
  const top = L.h - L.band;
  const maxW = (L.w - 2 * L.m) * s;
  const text = TITLE.toUpperCase();
  ctx.fillStyle = titleColor(st);
  ctx.textBaseline = 'middle';

  // ถ้ากรอบแคบจนต้องย่อมาก ให้แบ่งเป็น 2 บรรทัด
  let fs = L.band * 0.2 * s, lines = [text];
  const setFont = () => { ctx.font = `300 ${fs}px ${SANS}`; };
  setFont();
  let k = maxW / trackedWidth(ctx, text, fs * 0.14);
  if (k < 0.9) {
    const words = text.split(' ');
    let best = 1, diff = Infinity;
    for (let i = 1; i < words.length; i++) {
      const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
      if (d < diff) { diff = d; best = i; }
    }
    lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
    k = Math.min(...lines.map(t => maxW / trackedWidth(ctx, t, fs * 0.14)));
  }
  if (k < 1) { fs *= k; setFont(); }
  const track = fs * 0.14;
  const lineH = fs * 1.35;
  const dateH = st.date ? fs * 1.5 : 0;
  const blockH = lineH * (lines.length - 1) + dateH;
  let y = (top + L.band * 0.45) * s - blockH / 2;
  lines.forEach(t => { drawTracked(ctx, t, L.w / 2 * s, y, track); y += lineH; });

  if (st.date) {
    ctx.globalAlpha = 0.75;
    const ds = fs * 0.75;
    ctx.font = `300 ${ds}px ${SANS}`;
    drawTracked(ctx, new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
                L.w / 2 * s, y - lineH + dateH, ds * 0.12);
    ctx.globalAlpha = 1;
  }
}

/* ---------- แผ่นรูปดิบ (อัปโหลดแค่รูปที่ถ่ายเรียงเป็นแถว ไม่มีกรอบ) ---------- */
const SHEET_PX = 640;
function makeSheet(shots) {
  const c = document.createElement('canvas');
  c.width = SHEET_PX * shots.length; c.height = SHEET_PX;
  const ctx = c.getContext('2d');
  shots.forEach((s, i) => drawCover(ctx, s, i * SHEET_PX, 0, SHEET_PX, SHEET_PX));
  return c.toDataURL('image/jpeg', 0.9);
}
function cutSheet(img, n) {
  const P = img.height;
  return Array.from({ length: n }, (_, i) => {
    const c = document.createElement('canvas');
    c.width = c.height = P;
    c.getContext('2d').drawImage(img, i * P, 0, P, P, 0, 0, P, P);
    return c;
  });
}

// วาดรูปให้เต็มช่อง (ครอปส่วนเกิน ไม่ยืด)
function drawCover(ctx, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height);
  const sw = w / r, sh = h / r;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

/* ---------- วาดกรอบทั้งใบ ---------- */
// shots = รูปแต่ละช่อง (ไม่มี = ช่องเทาพร้อมเลข), s = สเกล
async function drawFrame(ctx, L, shots, s, st) {
  st = { ...DEFAULT_STYLE, ...st };
  const W = L.w * s, H = L.h * s;
  ctx.fillStyle = st.bg;
  ctx.fillRect(0, 0, W, H);
  drawPattern(ctx, W, H, st, Math.min(L.slots[0][2], 600) * 0.16 * s);

  // ไฟล์กรอบ PNG (ถ้ามี) ใช้แทนการตกแต่งทั้งหมด
  const framePng = await loadImg(L.frame);

  L.slots.forEach(([x, y, w, h], i) => {
    x *= s; y *= s; w *= s; h *= s;
    const pad = Math.min(w, h) * 0.035;

    // ขอบรอบรูป
    if (st.border === 'white' || st.border === 'shadow') {
      ctx.save();
      ctx.shadowColor = '#0000004d'; ctx.shadowBlur = pad * 2.2; ctx.shadowOffsetY = pad * 0.6;
      ctx.fillStyle = st.border === 'white' ? '#fff' : st.bg;
      if (st.border === 'white') pathShape(ctx, st.shape, x - pad, y - pad, w + pad * 2, h + pad * 2);
      else pathShape(ctx, st.shape, x, y, w, h);
      ctx.fill();
      ctx.restore();
    }

    // รูป (ตัดตามรูปทรง)
    ctx.save();
    pathShape(ctx, st.shape, x, y, w, h);
    ctx.clip();
    if (shots && shots[i]) {
      drawCover(ctx, shots[i], x, y, w, h);
    } else {
      ctx.fillStyle = '#c9ced6'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(w / 3)}px sans-serif`;
      ctx.fillText(i + 1, x + w / 2, y + h / 2);
    }
    ctx.restore();

    if (st.border === 'line') {
      ctx.save();
      ctx.strokeStyle = titleColor(st); ctx.lineWidth = Math.max(1, pad * 0.35);
      pathShape(ctx, st.shape, x - pad * 0.7, y - pad * 0.7, w + pad * 1.4, h + pad * 1.4);
      ctx.stroke();
      ctx.restore();
    }
  });

  if (framePng) {
    ctx.drawImage(framePng, 0, 0, W, H);
  } else {
    await drawHeader(ctx, L, s, st);
    drawBand(ctx, L, s, st);
    await drawStickers(ctx, L, s, st);
  }
}

// วาดทั้งใบแล้วคืนเป็น data URL (JPEG)
async function renderFrame(L, shots, st, quality = 0.9) {
  const c = document.createElement('canvas');
  c.width = L.w; c.height = L.h;
  await drawFrame(c.getContext('2d'), L, shots, 1, st);
  return c.toDataURL('image/jpeg', quality);
}
