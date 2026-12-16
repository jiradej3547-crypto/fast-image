// ===== Fast image — โค้ดที่ใช้ร่วมกันระหว่างหน้าตู้ (index.html) และหน้าแต่งรูป (edit.html) =====

const GAS_URL = 'https://script.google.com/macros/s/AKfycbz2eDdOCS_VSONme3t59YRA-8NSZoUoM02oa4F0QJqHG4-xydAVtESVkC8iM2rElMNV/exec';

/* ---------- แบบกรอบ (ขอบแคบแบบตู้จริง, ทุกช่องจัตุรัส) ---------- */
const M = 28;   // ขอบรอบนอก
const G = 16;   // ช่องว่างระหว่างรูป

function makeLayout(name, cols, rows, S, frame) {
  const w = 2 * M + cols * S + (cols - 1) * G;
  const band = Math.round(Math.max(150, w * 0.14));        // แถบล่างใส่ข้อความ
  const h = M + rows * S + (rows - 1) * G + band;
  const slots = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      slots.push([M + c * (S + G), M + r * (S + G), S, S]);
  return { name, w, h, band, frame, slots };
}

const LAYOUTS = {
  one:    makeLayout('1 รูป',           1, 1, 1000, 'frame-one.png'),
  two:    makeLayout('2 รูป',           1, 2,  700, 'frame-two.png'),
  strip3: makeLayout('3 รูป (แถบ)',      1, 3,  500, 'frame-strip3.png'),
  strip4: makeLayout('4 รูป (แถบ)',      1, 4,  500, 'frame-strip4.png'),
  grid4:  makeLayout('4 รูป (ตาราง)',    2, 2,  540, 'frame-grid4.png'),
  grid6:  makeLayout('6 รูป (ตาราง)',    2, 3,  480, 'frame-grid6.png'),
};

const COLORS = ['#ffffff', '#111111', '#f8c8d8', '#bfe3ff', '#c8f0d8',
                '#f5e6c8', '#c1121f', '#1b5e3a', '#6c4ab6'];

const DEFAULT_STYLE = { bg: '#ffffff', text: 'Fast image', date: true };

/* ---------- ฟังก์ชันวาด ---------- */

// โหลดไฟล์กรอบ PNG (ถ้ามี) — เก็บไว้ไม่ต้องโหลดซ้ำ
const frameCache = {};
function loadFrame(L) {
  if (!(L.frame in frameCache)) {
    frameCache[L.frame] = new Promise(res => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = L.frame;
    });
  }
  return frameCache[L.frame];
}

// เลือกสีตัวหนังสือให้อ่านง่ายบนพื้นสีนั้น
function textColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#222' : '#fff';
}

// เขียนข้อความ + วันที่ ที่แถบล่าง
function drawBand(ctx, L, s, st) {
  const top = (L.h - L.band) * s, bh = L.band * s, cx = L.w / 2 * s;
  const maxW = (L.w - 2 * M) * s;
  ctx.fillStyle = textColor(st.bg);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let fs = bh * 0.36;
  ctx.font = `bold ${fs}px sans-serif`;
  const tw = ctx.measureText(st.text).width;
  if (tw > maxW) { fs *= maxW / tw; ctx.font = `bold ${fs}px sans-serif`; }
  if (st.date) {
    ctx.fillText(st.text, cx, top + bh * 0.40);
    ctx.globalAlpha = 0.75;
    ctx.font = `${bh * 0.16}px sans-serif`;
    ctx.fillText(new Date().toLocaleDateString('th-TH'), cx, top + bh * 0.74);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillText(st.text, cx, top + bh * 0.5);
  }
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
  if (f) ctx.drawImage(f, 0, 0, L.w * s, L.h * s);   // มีไฟล์กรอบ → ใช้กรอบจริง
  else drawBand(ctx, L, s, st);                       // ไม่มี → เขียนข้อความเอง
}

// วาดทั้งใบแล้วคืนเป็น data URL (JPEG)
async function renderFrame(L, shots, st, quality = 0.9) {
  const c = document.createElement('canvas');
  c.width = L.w; c.height = L.h;
  await drawFrame(c.getContext('2d'), L, shots, 1, st);
  return c.toDataURL('image/jpeg', quality);
}
