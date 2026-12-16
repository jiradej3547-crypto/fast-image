// ===== FAST Picture — โค้ดที่ใช้ร่วมกันระหว่างหน้าตู้ (index.html) และหน้าแต่งรูป (edit.html) =====

const GAS_URL = 'https://script.google.com/macros/s/AKfycbz2eDdOCS_VSONme3t59YRA-8NSZoUoM02oa4F0QJqHG4-xydAVtESVkC8iM2rElMNV/exec';

/* ---------- ส่วนหัว (โลโก้ + ข้อความ) และป้ายด้านล่าง — แก้ตรงนี้ได้ ---------- */
const HEADER = {
  logo: 'logo.png',
  lines: ['Faculty of', 'Advanced Science', 'and Technology'],
  color: '#2f6b35',            // สีโลโก้/ข้อความบนพื้นสีอ่อน (บนพื้นเข้มจะเป็นสีขาวเอง)
};
const TITLE = '146th Graduation Ceremony';        // ข้อความงาน (ผู้ใช้แก้ไม่ได้)
// title: 'auto' = เลือกสีให้เองตามพื้น
const DEFAULT_STYLE = { bg: '#f5f0e6', title: 'auto', date: false };

const TITLE_COLORS = ['auto', '#b08d3c', '#5a4214', '#2f6b35', '#1d3557',
                      '#111111', '#ffffff', '#c1121f'];

const COLORS = ['#f5f0e6', '#ffffff', '#111111', '#f8c8d8', '#bfe3ff',
                '#c8f0d8', '#c1121f', '#1b5e3a', '#6c4ab6'];

/* ---------- แบบกรอบ (ทุกช่องจัตุรัส) ---------- */
// ขอบซ้าย/ขวา (m) และช่องว่างระหว่างรูป (g) คิดตามขนาดกรอบ — อยากให้ขอบกว้าง/แคบ แก้ตัวเลข 0.12 กับ 0.4
function makeLayout(name, cols, rows, S, frame) {
  const m = Math.round(Math.max(64, cols * S * 0.12));
  const g = Math.round(m * 0.4);
  const w = 2 * m + cols * S + (cols - 1) * g;
  const head = Math.round(Math.max(190, w * 0.23));        // ส่วนหัว: โลโก้ + ข้อความ
  const band = Math.round(Math.max(150, w * 0.15));        // ส่วนล่าง: ข้อความงาน + วันที่
  const h = head + rows * S + (rows - 1) * g + band;
  const slots = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      slots.push([m + c * (S + g), head + r * (S + g), S, S]);
  return { name, w, h, m, head, band, frame, slots };
}

const LAYOUTS = {
  one:    makeLayout('1 Photo',         1, 1, 1000, 'frame-one.png'),
  two:    makeLayout('2 Photos',        1, 2,  700, 'frame-two.png'),
  strip3: makeLayout('3 Photos (Strip)', 1, 3,  500, 'frame-strip3.png'),
  strip4: makeLayout('4 Photos (Strip)', 1, 4,  500, 'frame-strip4.png'),
  grid4:  makeLayout('4 Photos (Grid)',  2, 2,  540, 'frame-grid4.png'),
  grid6:  makeLayout('6 Photos (Grid)',  2, 3,  480, 'frame-grid6.png'),
};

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
const loadFrame = L => loadImg(L.frame);

/* ---------- สี ---------- */
function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
}
const textColor = hex => isLight(hex) ? '#222' : '#fff';
const headColor = hex => isLight(hex) ? HEADER.color : '#fff';

// เปลี่ยนสีโลโก้ (โลโก้สีเดียว) ให้เป็นสีที่ต้องการ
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

/* ---------- ส่วนหัว: โลโก้ | ข้อความ 3 บรรทัด ---------- */
async function drawHeader(ctx, L, s, st) {
  const col = headColor(st.bg);
  const logo = await loadImg(HEADER.logo);
  const lh = L.head * 0.74;                          // ขนาดโลโก้
  const fs = lh * 0.26;                              // ขนาดตัวหนังสือ
  const font = `bold ${fs * s}px "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
  ctx.font = font;
  const tw = Math.max(...HEADER.lines.map(t => ctx.measureText(t).width)) / s;
  const gap = lh * 0.16;
  let total = (logo ? lh + gap * 2 : 0) + tw;
  // ถ้ากว้างเกิน ย่อทั้งชุดลง
  const k = Math.min(1, (L.w - 2 * L.m) / total);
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
  ctx.font = `bold ${f2 * s}px "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
  const lineH = f2 * 1.22;
  HEADER.lines.forEach((t, i) => {
    ctx.fillText(t, x * s, (cy + (i - (HEADER.lines.length - 1) / 2) * lineH) * s);
  });
}

/* ---------- ส่วนล่าง: ข้อความงาน (มินิมอล) + วันที่ ---------- */
const SANS = '"Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif';

// เขียนตัวอักษรแบบเว้นระยะ (letter-spacing) ตรงกลาง
function drawTracked(ctx, text, cx, y, track) {
  const chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + track * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, x, y); x += widths[i] + track; });
  return total;
}

function titleColor(st) {
  if (st.title && st.title !== 'auto') return st.title;
  return isLight(st.bg) ? '#5a4214' : '#e6c46a';
}

function trackedWidth(ctx, text, track) {
  return [...text].reduce((a, c) => a + ctx.measureText(c).width, 0) + track * (text.length - 1);
}

function drawBand(ctx, L, s, st) {
  const top = L.h - L.band;
  const maxW = (L.w - 2 * L.m) * s;
  const text = TITLE.toUpperCase();
  ctx.fillStyle = titleColor(st);
  ctx.textBaseline = 'middle';

  // ขนาดตัวอักษร: ถ้ากรอบแคบจนต้องย่อมาก ให้แบ่งเป็น 2 บรรทัด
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
    ctx.globalAlpha = 0.7;
    const ds = fs * 0.75;
    ctx.font = `300 ${ds}px ${SANS}`;
    drawTracked(ctx, new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), L.w / 2 * s, y - lineH + dateH, ds * 0.12);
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

// วาดกรอบทั้งใบ: shots = รูปแต่ละช่อง (ไม่มี = ช่องเทาพร้อมเลข), s = สเกล
async function drawFrame(ctx, L, shots, s, st) {
  ctx.fillStyle = st.bg;
  ctx.fillRect(0, 0, L.w * s, L.h * s);
  L.slots.forEach(([x, y, w, h], i) => {
    if (shots && shots[i]) {
      drawCover(ctx, shots[i], x * s, y * s, w * s, h * s);
    } else {
      ctx.fillStyle = '#c9ced6';
      ctx.fillRect(x * s, y * s, w * s, h * s);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(w * s / 3)}px sans-serif`;
      ctx.fillText(i + 1, (x + w / 2) * s, (y + h / 2) * s);
    }
  });
  const f = await loadFrame(L);
  if (f) {
    ctx.drawImage(f, 0, 0, L.w * s, L.h * s);       // มีไฟล์กรอบ PNG → ใช้กรอบนั้นแทน
  } else {
    await drawHeader(ctx, L, s, st);
    drawBand(ctx, L, s, st);
  }
}

// วาดทั้งใบแล้วคืนเป็น data URL (JPEG)
async function renderFrame(L, shots, st, quality = 0.9) {
  const c = document.createElement('canvas');
  c.width = L.w; c.height = L.h;
  await drawFrame(c.getContext('2d'), L, shots, 1, st);
  return c.toDataURL('image/jpeg', quality);
}
