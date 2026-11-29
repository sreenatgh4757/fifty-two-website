// The 2D-canvas drawings used as textures in the 3D story, copied from the website's module script.
// React Native has no 2D canvas, so tools/bake-assets.mjs runs these in Chrome and saves PNGs.
window.drawStoryTextures = function () {
  let seed = 52;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const make = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c.toDataURL('image/png'); };
  function spaced(g, text, cx, y, spacing) {
    const widths = [...text].map(ch => g.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
    let x = cx - total / 2;
    [...text].forEach((ch, i) => { g.fillText(ch, x, y); x += widths[i] + spacing; });
  }
  const out = {};
  out.sleeve = make(2048, 720, (g, w, h) => {
    seed = 52;
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#BCA383'); grd.addColorStop(1, '#B39A7A');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) {
      const x = rnd() * w, y = rnd() * h, r = rnd() * 1.7 + .35, d = rnd();
      g.fillStyle = d < .62 ? `rgba(88,66,46,${.10 + rnd() * .28})` : `rgba(255,249,236,${.12 + rnd() * .28})`;
      g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1D1916';
    g.font = '500 92px "Cormorant Garamond", Garamond, Georgia, serif';
    spaced(g, 'FIFTY-TWO', w / 2, h * 0.50, 5);
    g.textAlign = 'center'; g.fillStyle = '#2B211A';
    g.font = '62px "Mrs Saint Delafield", "Snell Roundhand", cursive';
    g.fillText('coffee with character', w / 2 + 14, h * 0.50 + 26);
  });
  out.dial = make(256, 256, g => {
    g.fillStyle = '#F1E7D6'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill();
    g.strokeStyle = '#2b211b'; g.lineWidth = 3;
    for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.75 + i / 20 * Math.PI * 1.5; const r1 = i % 5 === 0 ? 88 : 98; g.beginPath(); g.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); g.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.stroke(); }
    g.strokeStyle = '#B5432A'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, Math.PI * 1.85, Math.PI * 2.1); g.stroke();
    g.fillStyle = '#2b211b'; g.font = '600 26px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.fillText('BAR', 128, 186);
    g.strokeStyle = '#1a1411'; g.lineWidth = 6; g.lineCap = 'round'; const na = Math.PI * 1.62; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(na) * 86, 128 + Math.sin(na) * 86); g.stroke();
    g.fillStyle = '#1a1411'; g.beginPath(); g.arc(128, 128, 12, 0, 6.283); g.fill();
  });
  out.mark = make(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,20,10,.85)'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.arc(128, 128, 104, 0, 6.283); g.stroke();
    g.save(); g.scale(2.13, 2.13); g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(59, 33); g.lineTo(41, 34); g.lineTo(37, 56); g.bezierCurveTo(46, 49, 63, 50, 63, 64); g.bezierCurveTo(63, 78, 46, 82, 35, 73); g.stroke();
    g.beginPath(); g.moveTo(67, 47); g.bezierCurveTo(69, 37, 87, 34, 88, 46); g.bezierCurveTo(89, 57, 75, 67, 65, 80); g.lineTo(93, 78); g.stroke();
    g.restore();
  });
  out.espresso = make(512, 512, (g, w, h) => {
    seed = 9;
    const r = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    r.addColorStop(0, '#5a2e14'); r.addColorStop(.55, '#7b4520'); r.addColorStop(.85, '#a8693a'); r.addColorStop(1, '#c58b55');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 250; g.fillStyle = `rgba(${rnd() < .5 ? '214,160,104' : '70,34,14'},${.08 + rnd() * .18})`; g.beginPath(); g.arc(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 2 + rnd() * 9, 0, 6.283); g.fill(); }
  });
  out.latte = make(512, 512, (g, w, h) => {
    const r = g.createRadialGradient(256, 256, 30, 256, 256, 256);
    r.addColorStop(0, '#9a6e4a'); r.addColorStop(.78, '#8d603d'); r.addColorStop(1, '#6e4527');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    const heart = (cx, cy, s) => { g.beginPath(); g.moveTo(cx, cy + s * 0.9); g.bezierCurveTo(cx - s * 1.5, cy + s * 0.1, cx - s * 0.9, cy - s * 1.05, cx, cy - s * 0.35); g.bezierCurveTo(cx + s * 0.9, cy - s * 1.05, cx + s * 1.5, cy + s * 0.1, cx, cy + s * 0.9); g.closePath(); };
    g.filter = 'blur(1.5px)';
    g.fillStyle = '#EFE6DA'; heart(256, 250, 150); g.fill();
    g.fillStyle = '#a3774f'; heart(256, 268, 104); g.fill();
    g.fillStyle = '#EFE6DA'; heart(256, 284, 70); g.fill();
    g.fillStyle = '#a3774f'; heart(256, 300, 36); g.fill();
    g.strokeStyle = '#EFE6DA'; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 120); g.lineTo(256, 372); g.stroke();
    g.filter = 'none';
  });
  out.soft = make(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  out.shadow = make(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(.5, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  return out;
};
