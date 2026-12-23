/* =============================== LA STANZA ===============================
   Geometria e materiali del tour, modellati sulle foto vere dello studio. Misure in metri.
   Pianta (disegnata dall'utente, uguale a video-storia/lounge.js): un unico ambiente 6,6 × 10,6 m, altezza 3 m.
   Nord (z −6,6): regia e voce; ovest (x −3,3): strumenti, porta nera del bagno, ingresso; davanti al desk il divano tondo;
   a est il divano reclinabile verso la TV, sul muro dell'ufficio (angolo sud-est, x 0,2…3,3, z 0,6…4).

   Luce: niente lampade in tempo reale. bake.mjs la calcola con il ray tracing e la salva in assets/luce.webp, separata in
   luce bianca (R) e LED (G), così il selettore dei colori continua a funzionare. Se sposti o aggiungi qualcosa, rilancia bake.mjs. */

const ROOM = { min: [-3.3, 0, -6.6], max: [3.3, 3, 4] };
const LOGO_V = [[303.5,29.1,305.1,28.7,306.8,28.8,308.2,29.3,309.3,30.3,310.1,31.6,311.9,35.9,321,50.5,325.6,56.9,330,61.5,333.8,64.7,338.5,68,346,72.4,347.4,73.1,350.5,74,351.7,74.8,352.3,76.2,353.2,79.3,357.7,86.8,360.9,90.7,361.9,91.6,363.2,92.3,365.6,92.9,371.6,92.9,379,93.5,389.4,94.1,412.7,94.9,422.9,95.6,447.1,98.4,455.7,99.9,464.8,101.7,472.9,103.7,479.7,105.8,487,108.5,493.9,111.6,499.9,114.6,505.5,118,510.7,121.8,515,125.5,518,128.5,520.8,131.7,523.3,135.2,525.6,138.9,527.6,142.8,529.2,146.3,530.4,150.1,531.5,154,532.2,158.2,532.7,162.6,532.9,167.1,532.8,172.5,532.5,176.1,531.7,180.3,530.6,185.1,529.4,189,527.2,194.7,524.3,199.8,520.5,205,515.8,210.3,512.2,213.7,508.4,216.9,504.3,219.8,500.1,222.6,495,225.5,485.9,230.3,481.6,232.8,477.7,234,476.3,234.7,475.7,235.2,474.9,236.4,474.5,238.1,474.6,240.8,475.6,242.9,476.6,243.9,477.9,244.7,482.6,246.1,488.5,249,505,256.5,514.8,261.7,522.3,266.2,530,271.5,538.1,277.4,544.7,282.8,554.5,292,565.2,303.3,585.5,326,609.8,354.7,624.1,370.4,633,379.5,640.2,386.3,646,391.5,652.8,396.7,660.4,402.1,669.6,407.9,676.6,411.9,683.9,415.6,695.6,420.9,704.9,424.6,724.4,431,730.2,433.2,735.9,434.5,737.3,435.2,738.3,436.2,739,437.4,739.2,438.2,739.4,440,739.4,441.9,738.9,444.4,738.2,445.7,737.3,446.8,736.2,447.7,734.8,448.3,731,449.6,723.2,452.7,718.6,454.1,713.8,455.3,707,456.5,699.2,457.7,692.1,458.5,685.6,459,676,459.2,665.5,458.9,654.4,458,643.8,456.6,632.9,454.6,620.7,451.8,609,448.5,599.2,445.2,587.8,440.7,577.4,436.1,568.1,431.4,558.6,425.9,550,420.5,541.3,414.2,529.4,405.1,520.2,397.3,513.8,391.7,508.8,386.7,503.9,381.6,497.3,374.2,481,354.5,466.1,335.4,454.6,320.9,448.6,313.9,441.9,306.6,432.9,297.6,423.3,289.2,413.1,281.4,403.5,275,397.8,271.7,391.1,268.4,384.2,265.3,377,262.5,372.6,261.1,366,259.5,361.9,258.2,359.5,258.1,357.4,258.9,355.7,260.2,354.9,261.4,354.1,263.5,353.8,265.2,354,267.2,354.9,272.5,355.7,287.2,356,298,356.3,335.3,356,377.8,356.3,391,356.8,399.9,357.6,407,358.7,413.8,360.6,420.9,363.1,428.4,366,434.5,369.4,440.1,373.7,445.8,377.1,449.4,380.7,452.8,384.6,455.9,388.1,458.4,400.1,465.3,401.5,465.9,405,466.5,406.3,467.2,407.7,468.8,408.2,470.2,408.4,473,408.3,475.8,407.9,477.4,407.2,478.7,406.3,479.9,405.3,480.8,403.9,481.5,400.2,482.7,393.6,486.1,375,494.5,369.7,497.2,363.4,500.9,355.6,506.1,349.7,510.2,344.8,514.3,330.1,528.6,327.2,531.8,324.2,535.7,323,537.5,317.7,549.2,313.9,556.3,312.8,560.3,312.2,561.7,311.8,562.3,310.6,563.1,307.7,564.1,304,564.7,302.1,564.7,301.2,564.5,299.7,563.8,298.1,562.3,297.4,561.1,296.4,557,295.8,555.6,290.2,544.3,286.5,538,283.2,533.3,279.6,528.9,274.9,523.6,269.4,518.1,262,511.5,252.9,504.6,243.3,498.2,233.7,492.8,227.6,489.9,221.9,487.6,216.7,485.8,211.1,484.4,202.5,483,179,480.5,161.6,477.9,147.4,475.1,134,471.5,126.4,469.1,119,466.5,111.8,463.7,104.1,460.4,97.4,457.1,91.5,454,85.8,450.7,80.3,447.2,75.7,443.8,70.6,439.9,65.6,435.9,61.5,432,58,428.5,54.7,424.8,51.1,420.4,47.7,415.8,44.5,411,41.9,406.6,39.2,401.3,36.9,396.6,34.9,391.6,33.3,387.2,31.8,381.7,30.7,376.9,29.8,371.7,29.2,366.4,28.9,360.8,28.9,355.2,29.3,349.7,29.8,345.2,30.6,340.1,31.7,335.2,33.1,330.6,34.7,326.2,36.7,321.2,39,316.5,41.9,311.4,44.6,307.1,47.4,302.9,50.9,298.4,54.6,294.1,58,290.5,61.6,287.1,65.3,283.8,69.8,280.3,75,276.5,85.2,269.7,90.3,266.8,96.2,263.7,109.9,257.4,127.3,250.9,134.5,249.1,136.3,247.8,137.1,246.6,137.4,245.8,137.6,244,137.4,242.2,136.8,240.7,135.9,239.6,134.6,238.7,130.5,236.8,116.4,227.1,110.3,222.2,105.4,217.1,101.4,212.1,98,206.5,95,200.5,92.6,193.9,90.7,186.9,90,182.7,89.7,179.3,89.6,172.4,89.8,169,90.4,164.8,92.2,157.7,93.5,154,95,150.5,98.6,144.1,103.1,137.6,107.7,132.2,112.8,127.3,118.3,122.8,124.8,118.3,131.1,114.6,137.1,111.6,144.2,108.7,152.3,105.8,158.5,104,165.8,102.3,175,100.5,183.6,99.1,197,97.6,226.2,95.8,236.3,94.8,239.8,94.3,243.1,93.6,246.2,92.6,248.2,91.7,249.9,90.4,251.4,88.9,253.6,86.1,256.7,80.2,257.2,78.6,257.5,76,258.1,74.6,259.3,73.8,262.4,72.9,263.8,72.3,274.2,65.7,279.9,61.4,284.9,56.4,287.6,53.1,290.5,49,296.4,40,299.7,35.5,300.4,34.3,301.9,30.5,302.9,29.4],[245.3,258.9,243.1,259.9,240.3,262.4,235.9,264.5,212.1,271.6,203.1,274.6,195.2,277.7,184.2,282.7,173.1,288.6,166.3,292.8,160.3,296.8,155.2,300.7,147.5,307,143.2,310.7,139.2,314.7,132.7,322.2,130.2,324.7,129.4,325.9,128.6,328.1,128.1,331.6,126.2,340.6,125.6,345.7,125.4,350.1,125.6,355.2,126.3,360.3,127.7,365.8,129.5,371,132.1,376.4,135,381.5,138.8,386.7,142.8,391.7,147.2,396.3,151.4,400.1,156.4,404.1,162.9,408.6,169,412.5,175.3,416.2,182.6,419.9,189.4,423.1,196.5,426,204.6,428.9,212.9,431.6,220.7,433.8,226.3,435,235.9,436.7,238.8,437,240.6,437,242.9,436.4,244.8,435.3,247.2,432.7,248.9,430.3,249.7,428.2,250.3,425.9,251.9,417.4,252.8,409.3,253.3,398.8,253.6,362.1,254.5,329,254.5,286,253.9,271.6,254.1,266.3,253.9,264.5,253.5,263.1,252.8,261.7,251.8,260.7,250.6,259.9,248.5,259,246.9,258.8],[360.4,135.9,358.8,136.3,357.4,136.9,355.7,138.2,354.9,139.4,354.3,140.8,353.9,143.2,354,145.2,354.8,150.6,355.6,189.8,356,197.1,356.7,204.1,356.2,207.8,356.2,209.4,356.6,210.9,357.7,212.8,359.4,214.1,361.1,214.5,362.1,214.5,368.2,213.6,378.5,212.9,387.7,211.2,396.3,208.8,406.6,205.1,414.9,201.4,422,197.5,426.9,194.4,430.9,191.4,434.7,188.2,437.7,185.2,440.4,182,442.7,178.4,444.1,176,446.2,171.3,446.7,169.8,446.9,168.3,446.5,166.8,445.9,165.4,444.6,163.6,439,157.4,436.4,155,433.6,152.9,430.6,150.9,426.7,148.8,422.5,147,418.2,145.3,406.8,141.7,397.1,139.4,385.8,137.6,376.9,136.7,368,136.5,362.3,135.9],[242.3,137.7,233.2,138.9,223.3,140.8,213.8,143.3,204.8,146.3,199.2,148.7,193.9,151.4,185.8,156.2,179.2,160.6,174.8,162.3,173.7,163.2,172.8,164.3,171.8,166.3,171.1,168.6,170.9,170.3,170.9,172.1,171.8,175.5,173.3,182.4,174.3,185.3,175.6,187.9,177.6,190.9,179.9,193.6,182.3,196.2,185,198.5,187.9,200.6,191.5,203,199.2,207.3,206.7,210.8,214.6,213.9,223,216.5,230.9,218.5,234.9,219.2,240.5,219.9,243.9,220.8,245.8,221.1,247.5,220.9,249.6,220.1,250.8,219.3,251.8,218.3,252.4,216.9,252.8,215.3,254.2,199.7,255.4,160,255.2,148.8,255.9,144.2,255.9,142.5,255.1,140.4,254.3,139.2,253.3,138.2,251.2,137.3,249.7,136.9,247.8,136.8]]; // sagoma del logo su 768 × 593 (contorno-logo.mjs): esterno, poi i tre occhielli
const VOX = [44, 20, 71]; // griglia di luce per gli oggetti: un punto ogni 15 cm
// superfici con la luce dettagliata: origine, assi u e v, lunghezze, passo in metri
const SHELL = {
  floor: { o: [-3.3, 0, -6.6], u: [1, 0, 0], v: [0, 0, 1], L: [6.6, 10.6], s: .025 },
  ceil: { o: [-3.3, 3, -6.6], u: [1, 0, 0], v: [0, 0, 1], L: [6.6, 10.6], s: .04 },
  north: { o: [-3.3, 0, -6.6], u: [1, 0, 0], v: [0, 1, 0], L: [6.6, 3], s: .03 },
  south: { o: [-3.3, 0, 4], u: [1, 0, 0], v: [0, 1, 0], L: [6.6, 3], s: .04 },
  west: { o: [-3.3, 0, -6.6], u: [0, 0, 1], v: [0, 1, 0], L: [10.6, 3], s: .03 },
  east: { o: [3.3, 0, -6.6], u: [0, 0, 1], v: [0, 1, 0], L: [10.6, 3], s: .04 },
  offN: { o: [.14, 0, .54], u: [1, 0, 0], v: [0, 1, 0], L: [3.16, 3], s: .03 },
  offW: { o: [.14, 0, .54], u: [0, 0, 1], v: [0, 1, 0], L: [3.46, 3], s: .04 },
};
const SHELL_N = { floor: [0, 1, 0], ceil: [0, -1, 0], north: [0, 0, 1], south: [0, 0, -1], west: [1, 0, 0], east: [-1, 0, 0], offN: [0, 0, -1], offW: [-1, 0, 0] };
const LUCE = (() => { // impaginazione di luce.webp: superfici a scaffali, poi le 8 griglie degli oggetti
  const W = 1024; let x = 0, y = 0, row = 0;
  for (const k in SHELL) { const r = SHELL[k]; r.w = Math.round(r.L[0] / r.s); r.h = Math.round(r.L[1] / r.s); if (x + r.w + 4 > W) { x = 0; y += row; row = 0; } r.x = x + 2; r.y = y + 2; x += r.w + 4; row = Math.max(row, r.h + 4); }
  const H = y + row, per = Math.floor(W / VOX[0]), vh = Math.ceil(VOX[2] / per) * VOX[1];
  return { W, H, per, vh, full: H + vh * 3 }; // 8 canali = 3 blocchi RGB
})();

function stanza({ R, logo, tex, luce, aniso }) {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x020203);
  const H = 3, segs = []; // segs: le luci, per bake.mjs
  const led = new THREE.Color(1, .1, .1);

  /* ---------- disegni su canvas: schermi, TV, tasti ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const ct = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const rr = (x, X, Y, W, Hh, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, Hh, r); else x.rect(X, Y, W, Hh); };
  const TR = [['Lead Vox', '#b48cff'], ['Dbl Vox', '#9a7bff'], ['Adlib', '#c79bff'], ['Chorus', '#8fa2ff'], ['808', '#ff5d76'], ['Kick', '#ff7d62'], ['Hi-Hat', '#6fc9e8'], ['Snare', '#78d8ae'], ['Pad', '#e6c76b'], ['FX', '#8fd6d2']];
  const dawBase = cv(1536, 672, (x, W) => {
    x.scale(1.5, 1.5); W = 1024;
    x.fillStyle = '#17171c'; x.fillRect(0, 0, W, 448); x.fillStyle = '#2a2a31'; x.fillRect(0, 0, W, 34);
    for (let i = 0; i < 7; i++) { rr(x, 236 + i * 30, 7, 24, 20, 3); x.fillStyle = '#3a3a43'; x.fill(); }
    x.fillStyle = '#9ef08a'; x.beginPath(); x.moveTo(470, 9); x.lineTo(486, 17); x.lineTo(470, 25); x.fill();
    x.font = '600 15px Montserrat, sans-serif'; x.fillStyle = '#d9d6e6'; x.fillText('02:14.380', 504, 23); x.fillText('140 BPM', 604, 23); x.fillStyle = '#8f8aa3'; x.fillText('BACKROOMS_SESSION_01', 14, 23);
    for (let i = 0; i < 10; i++) { const y = 44 + i * 33; x.fillStyle = i % 2 ? '#1c1c22' : '#202027'; x.fillRect(0, y, W, 33); x.fillStyle = '#2b2b33'; x.fillRect(0, y, 150, 32); x.fillStyle = TR[i][1]; x.fillRect(0, y, 5, 32); x.fillStyle = '#cfcbe0'; x.font = '600 12px Montserrat, sans-serif'; x.fillText(TR[i][0], 13, y + 20); ['#c9a13b', '#4a8fd0'].forEach((c, k) => { x.fillStyle = i === k + 2 ? c : '#3d3d47'; x.fillRect(112 + k * 17, y + 10, 13, 12); }); }
    x.strokeStyle = 'rgba(255,255,255,.05)'; for (let X = 160; X < W; X += 27) { x.beginPath(); x.moveTo(X, 44); x.lineTo(X, 374); x.stroke(); }
    seed = 99;
    for (let i = 0; i < 10; i++) {
      const y = 44 + i * 33; let X = 160 + Math.floor(rnd() * 4) * 27;
      while (X < W - 40) {
        const w = Math.min(81 + Math.floor(rnd() * 8) * 27, W - X - 6), c = TR[i][1];
        rr(x, X, y + 2, w - 2, 29, 3); x.fillStyle = c + '66'; x.fill(); x.fillStyle = c + 'aa'; x.fillRect(X, y + 2, w - 2, 6); x.strokeStyle = c; x.lineWidth = .7;
        x.beginPath(); for (let s = 2; s < w - 4; s += 1.4) { const a = (rnd() * .7 + .3) * 10 * Math.pow(.5 + .5 * Math.sin(s * (i > 3 && i < 8 ? .23 : .05) + i), 1.5); x.moveTo(X + s, y + 20 - a); x.lineTo(X + s, y + 20 + a); } x.stroke();
        X += w + Math.floor(rnd() * 3) * 27;
      }
    }
    x.fillStyle = '#1b1b21'; x.fillRect(0, 374, W, 74);
    for (let i = 0; i < 18; i++) { const X = 16 + i * 56, lv = .3 + rnd() * .6; rr(x, X, 379, 48, 64, 3); x.fillStyle = '#2a2a32'; x.fill(); x.fillStyle = '#111116'; x.fillRect(X + 16, 386, 3, 50); x.fillStyle = '#c9c9d2'; x.fillRect(X + 11, 398 + rnd() * 18, 13, 7); const g = x.createLinearGradient(0, 434, 0, 388); g.addColorStop(0, '#46c07a'); g.addColorStop(.7, '#e0c050'); g.addColorStop(1, '#e8505e'); x.fillStyle = g; x.fillRect(X + 32, 434 - 46 * lv, 3, 46 * lv); x.fillRect(X + 37, 434 - 43 * lv, 3, 43 * lv); }
  });
  const dawC = cv(1536, 672, () => {}), dawX = dawC.getContext('2d'), dawT = ct(dawC);
  const drawDaw = p => { dawX.drawImage(dawBase, 0, 0); const X = 240 + p * 1280; dawX.fillStyle = 'rgba(255,255,255,.09)'; dawX.fillRect(240, 51, X - 240, 9); dawX.fillStyle = '#fff'; dawX.fillRect(X, 51, 2, 510); dawT.needsUpdate = true; };
  drawDaw(.32);
  const lw = logo.naturalWidth || 768, lr = (logo.naturalHeight || 593) / lw, hasLogo = !!logo.naturalWidth;
  // i monitor laterali come nella foto: sfondo grigio chiaro e logo
  const wallpC = cv(640, 375, (x, W, Hh) => { const g = x.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#8d929e'); g.addColorStop(1, '#5f6470'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); if (hasLogo) { x.filter = 'brightness(1.6)'; x.drawImage(logo, (W - 200) / 2, Hh / 2 - 100 * lr, 200, 200 * lr); } });
  const tvC = cv(1024, 576, (x, W, Hh) => { const g = x.createRadialGradient(W / 2, Hh / 2, 20, W / 2, Hh / 2, W * .62); g.addColorStop(0, '#1b1d2b'); g.addColorStop(.5, '#0b0c14'); g.addColorStop(1, '#040407'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); if (hasLogo) { const w = 330; x.filter = 'brightness(1.15)'; x.drawImage(logo, (W - w) / 2, (Hh - w * lr) / 2, w, w * lr); } });
  const dotC = cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const maskC = cv(768, 593, x => { LOGO_V.forEach(c => { for (let i = 0; i < c.length; i += 2) x[i ? 'lineTo' : 'moveTo'](c[i], c[i + 1]); x.closePath(); }); x.fillStyle = '#fff'; x.fill('evenodd'); });
  const haloC = cv(768, 640, (x, W, Hh) => { const w = W * .6, h = w * lr; x.filter = 'blur(5px)'; x.drawImage(maskC, (W - w) / 2, (Hh - h) / 2, w, h); x.filter = 'blur(22px)'; x.globalAlpha = .7; x.drawImage(maskC, (W - w) / 2, (Hh - h) / 2, w, h); });
  const ribC = cv(8, 512, (x, W, Hh) => { for (let y = 0; y < Hh; y += 8) { x.fillStyle = '#fff'; x.fillRect(0, y, W, 5); x.fillStyle = '#555'; x.fillRect(0, y + 5, W, 3); } });
  const txt = (s, w, h, font, col) => ct(cv(w, h, x => { x.font = font; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2); }));

  /* ---------- luce precalcolata ---------- */
  const T3 = (w, h, d, data) => { const t = new THREE.Data3DTexture(data, w, h, d); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  let vA, vB, sh;
  if (luce) {
    const { W, H: SH, per, vh } = LUCE, [nx, ny, nz] = VOX, g = cv(W, LUCE.full, x => x.drawImage(luce, 0, 0)).getContext('2d'), d = g.getImageData(0, 0, W, LUCE.full).data;
    const a = new Uint8Array(nx * ny * nz * 4), b = new Uint8Array(a.length);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const o = (z * ny + y) * nx + x, px = (z % per) * nx + x, py = SH + Math.floor(z / per) * ny + y, q = k => (((py + vh * k) * W) + px) * 4, i = q(0), j = q(1), l = q(2);
      a[o * 4] = d[i]; a[o * 4 + 1] = d[i + 1]; a[o * 4 + 2] = d[i + 2]; a[o * 4 + 3] = d[j]; b[o * 4] = d[j + 1]; b[o * 4 + 1] = d[j + 2]; b[o * 4 + 2] = d[l]; b[o * 4 + 3] = d[l + 1];
    }
    vA = T3(nx, ny, nz, a); vB = T3(nx, ny, nz, b);
    const s = new Uint8Array(d.buffer.slice(0, W * SH * 4)); sh = new THREE.DataTexture(s, W, SH);
  } else { // luce.webp non arrivata: luce piatta, il tour resta visitabile
    vA = T3(1, 1, 1, new Uint8Array([120, 128, 160, 128])); vB = T3(1, 1, 1, new Uint8Array([90, 128, 150, 128])); sh = new THREE.DataTexture(new Uint8Array([120, 90, 255, 255]), 1, 1);
  }
  sh.minFilter = sh.magFilter = THREE.LinearFilter; sh.needsUpdate = true;
  const LMAX = 6; // fondo scala di luce.webp (radice quadrata), uguale in bake.mjs
  const U = { uVA: { value: vA }, uVB: { value: vB }, uSh: { value: sh }, uW: { value: new THREE.Color(1, .93, .86).multiplyScalar(9.5) }, uL: { value: new THREE.Color() }, uEP: { value: new THREE.Vector3(-.3, 1.5, -2.2) } };
  const v3 = a => `vec3(${a.map(n => n.toFixed(3)).join(',')})`;
  const PARS = `varying vec3 vBr;\n#ifdef BR_SHELL\nvarying vec2 vLu;\nuniform sampler2D uSh;\n#endif\nuniform highp sampler3D uVA;uniform highp sampler3D uVB;uniform vec3 uW;uniform vec3 uL;uniform vec3 uEP;
const vec3 BMN=${v3(ROOM.min)};const vec3 BMX=${v3(ROOM.max)};
float brE(vec4 t,vec3 n){return ${LMAX.toFixed(1)}*t.r*t.r*max(.12,1.+2.*dot(t.gba*2.-1.,n));}
`;
  // riflessi "a scatola": l'ambiente catturato al centro viene proiettato sulle pareti vere, così i LED si specchiano al posto giusto
  const ENVP = THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );', `$&
  { vec3 bp=clamp(vBr,BMN+.01,BMX-.01),bd=reflectVec+vec3(1e-5),ft=max((BMX-bp)/bd,(BMN-bp)/bd); reflectVec=normalize(bp+bd*min(min(ft.x,ft.y),ft.z)-uEP); }`);
  const MAPS = `vec3 bN=transformNormalByInverseViewMatrix(geometryNormal,viewMatrix),bG=transformNormalByInverseViewMatrix(normalize(nonPerturbedNormal),viewMatrix);
  vec3 bQ=(vBr+bG*.1-BMN)/(BMX-BMN);vec4 bA=texture(uVA,bQ),bB=texture(uVB,bQ);float bw=brE(bA,bN),bl=brE(bB,bN),bo=1.;
#ifdef BR_SHELL
  vec3 bs=texture2D(uSh,vLu).rgb;float kw=clamp(bw/brE(bA,bG),.55,1.6),kl=clamp(bl/brE(bB,bG),.55,1.6);
  bw=${LMAX.toFixed(1)}*bs.r*bs.r*kw;bl=${LMAX.toFixed(1)}*bs.g*bs.g*kl;bo=bs.b;
#else
  bw/=1.+bw*2.; // gli oggetti bianchi vicini a una lampada non devono bruciarsi
#endif
  irradiance+=(bw+.05*bo)*uW+bl*uL; // .05: luce diffusa minima, così i mobili neri si leggono anche negli angoli
  bo*=clamp(.25+(bw+bl)*1.3,.25,1.);
  radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*bo;
#ifdef USE_CLEARCOAT
  clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*bo;
#endif
`;
  const lit = (m, shell) => {
    m.userData.shell = !!shell; if (shell) m.defines = Object.assign(m.defines || {}, { BR_SHELL: 1 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vBr;\n' + (shell ? 'attribute vec2 lu;varying vec2 vLu;\n' : '') + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvBr=(modelMatrix*vec4(transformed,1.)).xyz;' + (shell ? 'vLu=lu;' : ''));
      s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', () => PARS + ENVP).replace('#include <lights_fragment_maps>', () => MAPS);
    };
    m.customProgramCacheKey = () => 'br' + (shell ? 1 : 0); return m;
  };

  /* ---------- materiali. uvm: metri coperti da una ripetizione della texture; a: riflettanza per il ray tracing ---------- */
  Object.values(tex).forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; });
  [tex.parquet, tex.noce].forEach(t => (t.colorSpace = THREE.SRGBColorSpace));
  const M = (color, roughness, metalness = 0, o = {}) => { const { uvm, a, shell, phys, ...p } = o, m = new THREE[phys ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](Object.assign({ color, roughness, metalness }, p)); m.userData.uvm = uvm; m.userData.a = a; return lit(m, shell); };
  const E = (color, k = 1, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(color).multiplyScalar(k) }, o));
  const mFloor = M(0x38383c, .42, 0, { map: tex.parquet, bumpMap: tex.parquetB, roughnessMap: tex.parquetB, bumpScale: .9, uvm: 2.4, shell: 1, a: .035 });
  const mWall = M(0x1b1b1f, .82, 0, { bumpMap: tex.intonaco, bumpScale: .8, uvm: 1.3, shell: 1 }), mCeil = M(0x202025, .8, 0, { bumpMap: tex.intonaco, bumpScale: 1.2, uvm: 1.7, shell: 1 });
  const mPanel = M(0x141417, .97, 0, { bumpMap: tex.feltro, bumpScale: .9, uvm: .35 }), mSkirt = M(0x17171a, .45), mBlack = M(0x0f0f12, .5, .1), mMatte = M(0x131316, .88), mPlastic = M(0x1b1b1f, .42);
  const mChrome = M(0xe4e7ec, .12, 1, { a: .3 }), mSteel = M(0x9a9fa8, .32, 1, { a: .25 }), mAlu = M(0xb8bdc6, .42, .9, { a: .3 }), mDarkM = M(0x24242a, .38, .85, { a: .08 });
  const mWhite = M(0xe2e3e8, .42), mRubber = M(0x18181b, .8), mNoce = M(0xffffff, .42, 0, { map: tex.noce, bumpMap: tex.noce, bumpScale: .5, uvm: 1.1, a: .09 });
  const mCin = M(0x131316, .95, 0, { bumpMap: tex.ciniglia, bumpScale: 3, uvm: .42 }), mRecl = M(0x121214, .72, 0, { bumpMap: tex.microfibra, bumpScale: 1.1, uvm: .5 }), mSeam = M(0x0e0e10, .95);
  const mRug = M(0x17171a, 1, 0, { bumpMap: tex.pelo, bumpScale: 6, uvm: .5, shell: 1 }), mCurtain = M(0x17171b, .9, 0, { side: THREE.DoubleSide, bumpMap: tex.microfibra, bumpScale: .6, uvm: .4 });
  const mFoam = M(0x3b374a, .95, 0, { side: THREE.DoubleSide, bumpMap: tex.feltro, bumpScale: 1, uvm: .25 }), mDiff = M(0x18181b, .8, 0, { bumpMap: tex.feltro, bumpScale: .8, uvm: .4 });
  const mSpk = M(0x1c1c20, .55, 0, { bumpMap: tex.feltro, bumpScale: .3, uvm: .3 }), mBordeaux = M(0x3b1014, .3, 0, { bumpMap: tex.noce, bumpScale: .3, uvm: .8 }), mCone = M(0x3a3b40, .55, .25), mSurr = M(0x101012, .7);
  const mGlassB = M(0x050507, .06, 0, { a: .02 }), mGloss = M(0x0c0c0f, .1, 0, { a: .02 }), mPadG = M(0x45474e, .8, 0, { bumpMap: tex.feltro, bumpScale: 1, uvm: .12 }), mCym = M(0x3d3f46, .45, .1, { bumpMap: ct(ribC), bumpScale: 1.2 }), mMeshW = M(0xd9dade, .7);
  const mAcoustic = M(0xb87a45, .28, 0, { bumpMap: tex.noce, bumpScale: .15, uvm: .5 }), mAcSide = M(0x5b2a14, .3), mLacca = M(0x0b0b0e, .12), mNeck = M(0x3c2517, .55), mIvory = M(0xe9e6da, .35), mString = M(0xd8d8d8, .3, 1), mGrille = M(0xc4c8d0, .4, .6, { a: .3 });
  const mKeyW = M(0xf0f0ec, .28), mKeyB = M(0x0a0a0c, .3), mDoor = M(0x15161a, .5), mPS = M(0xf0f0f3, .3), mHole = E(0x040404);
  const mFret = M(0x1d120c, .5), mMatte2 = M(0x3a3842, .95, 0, { side: THREE.DoubleSide, bumpMap: tex.feltro, bumpScale: 1, uvm: .2 }), mRecl2 = M(0x202024, .9, 0, { bumpMap: tex.ciniglia, bumpScale: 2, uvm: .3 }), mPS2 = M(0xc4c5cc, .32, 0, { side: THREE.DoubleSide });
  const mGlass = M(0xcfe0ea, .04, 0, { transparent: true, opacity: .16, depthWrite: false }), mMeshBack = M(0x16161a, .8, 0, { transparent: true, opacity: .78, side: THREE.DoubleSide, bumpMap: tex.feltro, bumpScale: 1, uvm: .1 }), mPop = M(0x0a0a0c, .9, 0, { transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false });
  const mLed = E(0xffffff), mBar = E(0xffffff), mHex = E(0xf4f6ff, 2.1), mMeter = E(0x46e08a, 1.4), mRedL = E(0xff2636, 2.2), mBlue = E(0x3a7bff, 2.2), mLcd = E(0x5ab0ff, 1.1);
  const mScreenDaw = E(0xffffff, .95, { map: dawT }), mWallp = E(0xffffff, .62, { map: ct(wallpC) }), mTv = E(0xffffff, .5, { map: ct(tvC) });
  const mLogo = M(0x1d1b1e, .3, .7), mHalo = E(0xfff2e6, 1.5, { map: ct(haloC), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const mFocal = E(0xffffff, .5, { map: txt('FOCAL', 256, 64, '600 40px Montserrat, sans-serif', '#d8d8de'), transparent: true, depthWrite: false });

  /* ---------- aiuti per la geometria ---------- */
  const V = a => new THREE.Vector3(...a), PI = Math.PI;
  const add = (m, p, g, r) => { if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); (g || S).add(m); return m; };
  const mesh = (geo, m, p, g, r) => add(new THREE.Mesh(geo, m), p, g, r);
  const box = (w, h, d, m, p, g, r) => mesh(new THREE.BoxGeometry(w, h, d), m, p, g, r);
  const rbox = (w, h, d, rad, m, p, g, r, s = 3) => mesh(new RoundedBoxGeometry(w, h, d, s, Math.min(rad, w / 2 - .0005, h / 2 - .0005, d / 2 - .0005)), m, p, g, r);
  const cyl = (rt, rb, h, m, p, g, r, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, p, g, r);
  const sph = (rad, m, p, g, seg = 16) => mesh(new THREE.SphereGeometry(rad, seg, Math.max(6, seg >> 1)), m, p, g);
  const tor = (rad, tube, m, p, g, r, arc = PI * 2, s = 40) => mesh(new THREE.TorusGeometry(rad, tube, 10, s, arc), m, p, g, r);
  const plane = (w, h, m, p, g, r) => mesh(new THREE.PlaneGeometry(w, h), m, p, g, r);
  const grp = (p, ry = 0, g) => { const o = new THREE.Group(); o.position.set(p[0], p[1], p[2]); o.rotation.y = ry; (g || S).add(o); return o; };
  const Yv = new THREE.Vector3(0, 1, 0), Xv = new THREE.Vector3(1, 0, 0);
  const rod = (a, b, r, m, g, seg = 12) => { const A = V(a), B = V(b), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), m); c.position.addVectors(A, B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(Yv, B.clone().sub(A).normalize()); (g || S).add(c); return c; };
  const tube = (pts, r, m, g, n = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, r, 8), m, null, g);
  // il profilo va letto dal basso verso l'alto (o dal bordo al centro), se no la superficie guarda all'interno
  const lathe = (pts, m, p, g, r, seg = 36) => { const f = pts[0], l = pts[pts.length - 1]; if ((f[0] < l[0] && f[1] >= l[1]) || (f[0] === l[0] && f[1] > l[1])) pts = [...pts].reverse(); return mesh(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), seg), m, p, g, r); };
  const extr = (s, depth, bev, m, p, g, r) => mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 24 }), m, p, g, r);
  // cuscino: scatola smussata e gonfia, con i bordi fitti; f può spostare i punti (pieghe, cuciture)
  const soft = (w, h, d, r, bulge, m, p, g, rot, f, n = 14) => {
    let geo = new THREE.BoxGeometry(2, 2, 2, n, Math.max(6, n >> 1), n); geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = mergeVertices(geo, 1e-3);
    const q = geo.attributes.position, a = [w / 2, h / 2, d / 2], v = [0, 0, 0], c = [0, 0, 0]; r = Math.min(r, ...a.map(x => x - .001));
    for (let i = 0; i < q.count; i++) {
      const u = [q.getX(i), q.getY(i), q.getZ(i)].map(t => Math.sin(t * PI / 2)); let l = 0;
      for (let k = 0; k < 3; k++) { v[k] = u[k] * a[k]; c[k] = clamp(v[k], -a[k] + r, a[k] - r); l += (v[k] - c[k]) ** 2; } l = Math.sqrt(l) || 1;
      for (let k = 0; k < 3; k++) { v[k] = Math.abs(v[k] - c[k]) > 1e-6 ? c[k] + (v[k] - c[k]) / l * r : v[k]; }
      for (let k = 0; k < 3; k++) { const b = bulge[k]; if (b) v[k] += Math.sign(u[k]) * Math.abs(u[k]) ** 3 * b * (1 - u[(k + 1) % 3] ** 2) * (1 - u[(k + 2) % 3] ** 2); }
      if (f) f(v, u); q.setXYZ(i, v[0], v[1], v[2]);
    }
    geo.computeVertexNormals(); return mesh(geo, m, p, g, rot);
  };
  const rrp = (w, h, r, n = 5) => { const o = []; [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, k]) => { for (let i = 0; i <= n; i++) { const a = (k + i / n) * PI / 2; o.push([sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r]); } }); return o; };
  // arco: un profilo smussato fatto scorrere lungo un cerchio (divano tondo); le estremità si arrotondano
  const sweep = (cx, cz, r0, w, h, y, rad, t0, t1, m, n = 48, hf) => {
    const pos = [], ix = [], len = Math.abs(t1 - t0) * r0, P = rrp(w, h, rad), k = P.length;
    for (let i = 0; i <= n; i++) {
      const u = (1 - Math.cos(i / n * PI)) / 2, d = Math.min(u, 1 - u) * len, e = d < rad ? rad * (1 - Math.sqrt(Math.max(0, 1 - (1 - d / rad) ** 2))) : 0, sx = (w / 2 - e) / (w / 2), sy = (h / 2 - e) / (h / 2), a = t0 + (t1 - t0) * u, hh = hf ? hf(u) : 1;
      P.forEach(([x, Y]) => { const r = r0 + x * sx; pos.push(cx + r * Math.sin(a), y - h / 2 + (Y * sy + h / 2) * hh, cz + r * Math.cos(a)); });
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; ix.push(a, a + k, b, b, a + k, b + k); }
    for (let j = 1; j < k - 1; j++) { ix.push(0, j, j + 1); const q = n * k; ix.push(q, q + j + 1, q + j); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(t1 > t0 ? ix : ix.reverse()); g.computeVertexNormals(); return mesh(g, m);
  };
  // luci: segmenti che bake.mjs campiona. w: 1 bianca, 0 LED; k: potenza al metro
  const emit = (a, b, w, k) => segs.push([...a, ...b, w, k]);
  const strip = (a, b, m = mLed, th = .022, k = 1, w = 0) => { const A = V(a), B = V(b), s = new THREE.Mesh(new THREE.BoxGeometry(A.distanceTo(B), th, th), m); s.position.addVectors(A, B).multiplyScalar(.5); s.quaternion.setFromUnitVectors(Xv, B.clone().sub(A).normalize()); S.add(s); emit(a, b, w, k); return s; };

  /* ---------- guscio: pavimento, soffitto, pareti ---------- */
  const luAt = (k, a, b) => { const r = SHELL[k]; return [(r.x + a / r.L[0] * r.w) / LUCE.W, (r.y + b / r.L[1] * r.h) / LUCE.H]; };
  const face = (k, m) => {
    const r = SHELL[k], o = V(r.o), u = V(r.u), v = V(r.v), n = V(SHELL_N[k]), nu = 1, pos = [], nor = [], uv = [], lu = [], s = m.userData.uvm, flip = u.clone().cross(v).dot(n) < 0;
    [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([a, b], i, L) => { if (flip) [a, b] = L[5 - i]; const A = a * r.L[0], B = b * r.L[1], p = o.clone().addScaledVector(u, A).addScaledVector(v, B); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(k === 'floor' ? B / s : A / s, k === 'floor' ? A / s : B / s); lu.push(...luAt(k, A, B)); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('lu', new THREE.Float32BufferAttribute(lu, 2));
    const q = mesh(g, m); q.userData.uvok = 1; return q;
  };
  face('floor', mFloor); face('ceil', mCeil); ['north', 'south', 'west', 'east', 'offN', 'offW'].forEach(k => face(k, mWall));
  // battiscopa
  const sk = (a, b) => { const A = V(a), B = V(b), L = A.distanceTo(B), s = box(L, .09, .016, mSkirt, [(a[0] + b[0]) / 2, .045, (a[2] + b[2]) / 2]); s.rotation.y = a[0] === b[0] ? PI / 2 : 0; };
  sk([-3.3, 0, -6.592], [3.3, 0, -6.592]); sk([-3.292, 0, -6.6], [-3.292, 0, -1.03]); sk([-3.292, 0, -.07], [-3.292, 0, 2.05]); sk([-3.292, 0, 3.15], [-3.292, 0, 4]); sk([-3.3, 0, 3.992], [.14, 0, 3.992]); sk([.14, 0, .532], [3.3, 0, .532]); sk([.132, 0, .54], [.132, 0, 1.72]); sk([.132, 0, 2.68], [.132, 0, 4]);

  /* ---------- LED: tutt'intorno, dove la parete incontra il soffitto, a terra sul lato ovest, cornice dell'ingresso, tubi verticali ---------- */
  const yl = 2.955, pr = (a, b) => { const A = V(a), B = V(b), L = A.distanceTo(B), v = a[1] !== b[1], s = v ? box(.026, L, .026, mBlack, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]) : box(a[0] === b[0] ? .012 : L, .03, a[0] === b[0] ? L : .012, mAlu, [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2]); return s; };
  [[[-3.27, yl, -6.58], [3.27, yl, -6.58]], [[-3.28, yl, -6.57], [-3.28, yl, 3.97]], [[3.27, yl, -6.57], [3.27, yl, .52]], [[-3.27, yl, 3.98], [.11, yl, 3.98]], [[.17, yl, .52], [3.27, yl, .52]], [[.12, yl, .56], [.12, yl, 3.97]],
    [[-3.28, .11, -6.3], [-3.28, .11, -1.1]], [[-3.28, .11, .0], [-3.28, .11, 1.95]],
    [[-3.28, .03, 2.05], [-3.28, 2.32, 2.05]], [[-3.28, .03, 3.15], [-3.28, 2.32, 3.15]], [[-3.28, 2.32, 2.05], [-3.28, 2.32, 3.15]]].forEach(([a, b]) => strip(a, b));
  const ledBar = (x, z, y0 = 0) => { rbox(.15, .02, .15, .006, mBlack, [x, .01, z]); box(.03, 1.24, .02, mBlack, [x, .64, z - .012]); strip([x, .05, z + .006], [x, 1.24, z + .006], mBar, .022, 1.1); };
  [[3.08, -6.4], [2.95, .4]].forEach(p => ledBar(...p));
  // tubo cromato della canna fumaria nell'angolo della batteria
  cyl(.085, .085, H, mChrome, [-3.12, H / 2, -6.42], S, null, 40); [.75, 1.6, 2.45].forEach(y => cyl(.09, .09, .05, mChrome, [-3.12, y, -6.42], S, null, 40));

  /* ---------- luci esagonali: profili con snodi, come nella foto ---------- */
  const hr = .42, hx = 1.25, hz = -1.7, hc = [[0, 0]], done = new Set(); [0, 2, 3, 5].forEach(k => { const a = PI / 6 + k * PI / 3; hc.push([Math.cos(a) * hr * Math.sqrt(3), Math.sin(a) * hr * Math.sqrt(3)]); });
  hc.forEach(([cx, cz]) => { for (let k = 0; k < 6; k++) {
    const a0 = k * PI / 3, a1 = a0 + PI / 3, p = [hx + cx + Math.cos(a0) * hr, hz + cz + Math.sin(a0) * hr], q = [hx + cx + Math.cos(a1) * hr, hz + cz + Math.sin(a1) * hr], key = ((p[0] + q[0]) * 50 | 0) + '_' + ((p[1] + q[1]) * 50 | 0); if (done.has(key)) continue; done.add(key);
    const d = [(q[0] - p[0]) * .06, (q[1] - p[1]) * .06]; strip([p[0] + d[0], H - .05, p[1] + d[1]], [q[0] - d[0], H - .05, q[1] - d[1]], mHex, .026, 1.25, 1);
    const b = box(hr * .9, .02, .032, mBlack, [(p[0] + q[0]) / 2, H - .026, (p[1] + q[1]) / 2]); b.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    [p, q].forEach(c => { const kk = 'c' + (c[0] * 50 | 0) + '_' + (c[1] * 50 | 0); if (!done.has(kk)) { done.add(kk); cyl(.026, .026, .045, mPlastic, [c[0], H - .035, c[1]], S, null, 14); } });
  } });
  tube([[hx - .8, H - .012, hz], [hx - 1.3, H - .008, hz - .1], [-3.27, H - .008, hz - .2]], .005, mBlack);
  // riempimento: la luce diffusa che nelle foto arriva dal resto della stanza
  emit([-2, 1.95, -4.3], [2.2, 1.95, -4.3], 1, .5); emit([-1.6, 1.95, -2.2], [-1.6, 1.95, 2.8], 1, .5); emit([-1.1, 1.12, -5.62], [.3, 1.12, -5.62], 1, .2); emit([2.0, 1.5, -4.1], [2.95, 1.5, -4.1], 1, 1.3); emit([.4, 2.5, -1.2], [2.2, 2.5, -1.2], 1, .5);

  /* ---------- parete nord: pannelli in feltro 5 × 3 e logo scuro retroilluminato ---------- */
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) rbox(1.27, .56, .055, .012, mPanel, [-2.6 + i * 1.3, .64 + j * .585, -6.57]);
  { const [est, ...fori] = LOGO_V.map(c => Array.from({ length: c.length / 2 }, (_, i) => new THREE.Vector2((c[i * 2] - 384) / 640, (296.5 - c[i * 2 + 1]) / 640))), s = new THREE.Shape(est); s.holes = fori.map(f => new THREE.Path(f)); extr(s, .022, .004, mLogo, [-.4, 2.4, -6.524]).userData.ombra = 0; } // 0: la luce del logo nasce dietro, le lettere non devono coprirla nel calcolo
  plane(1.2 / .6, 1.2 / .6 * 640 / 768, mHalo, [-.4, 2.4, -6.532]); emit([-.75, 2.4, -6.53], [-.05, 2.4, -6.53], 1, .5);
  [[1.45, 2.55], [-2.05, 2.55]].forEach(([x, y]) => { rbox(.07, .07, .05, .01, mPadG, [x, y, -6.58]); sph(.026, mBlack, [x, y - .01, -6.55]); }); // telecamere

  /* ---------- regia ---------- */
  const dk = grp([-.4, 0, -6.02]), ds = new THREE.Shape(); // piano in noce con il fronte sagomato
  ds.moveTo(-1.12, .38); ds.lineTo(1.12, .38); ds.lineTo(1.12, -.12); ds.quadraticCurveTo(1.1, -.3, .86, -.36); ds.quadraticCurveTo(0, -.5, -.86, -.36); ds.quadraticCurveTo(-1.1, -.3, -1.12, -.12); ds.closePath();
  extr(ds, .026, .003, mNoce, [0, .755, 0], dk, [-PI / 2, 0, 0]);
  [[-1.02, -.28], [1.02, -.28], [-.98, .12], [.98, .12], [-.42, .3], [.42, .3]].forEach(([x, z]) => cyl(.024, .024, z > .2 ? .62 : .74, mSteel, [x, z > .2 ? .44 : .38, z], dk));
  box(1.96, .022, .5, mNoce, [0, .13, .06], dk); [[-.92, -.16], [.92, -.16], [-.92, .28], [.92, .28]].forEach(([x, z]) => { cyl(.032, .032, .024, mRubber, [x, .034, z], dk, [PI / 2, 0, .4], 18); box(.03, .05, .03, mSteel, [x, .085, z], dk); });
  [-1, 1].forEach(s => { rbox(.62, .022, .3, .006, mNoce, [s * .8, .98, -.2], dk); [-.27, .27].forEach(k => cyl(.014, .014, .2, mSteel, [s * .8 + k, .88, -.28], dk)); });
  // schermi
  const bend = (w, h, Rr) => { const g = new THREE.PlaneGeometry(w, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 / (2 * Rr)); g.computeVertexNormals(); return g; };
  mesh(bend(.84, .3675, 1.6), mScreenDaw, [0, 1.13, -.045], dk);
  { const g = new THREE.BoxGeometry(.858, .386, .022, 24, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) ** 2 / 3.2); g.computeVertexNormals(); mesh(g, mBlack, [0, 1.13, -.058], dk); }
  rbox(.05, .24, .03, .008, mDarkM, [0, .92, -.09], dk); rbox(.28, .012, .18, .005, mDarkM, [0, .79, -.07], dk);
  [-1, 1].forEach(s => { const m = grp([s * .77, 1.215, -.2], -s * .24, dk); plane(.544, .318, mWallp, [0, .004, .0125], m); rbox(.56, .34, .022, .005, mBlack, [0, 0, 0], m); rbox(.05, .1, .02, .006, mDarkM, [0, -.18, -.015], m); rbox(.2, .01, .14, .004, mDarkM, [0, -.219, 0], m); });
  // tastiera, mouse, controller, scheda audio, preamplificatore
  { const k = grp([-.02, .785, .22], 0, dk); rbox(.44, .016, .135, .006, mDarkM, [0, .008, 0], k); for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { if (r === 4 && c > 3 && c < 10) continue; rbox(.0245, .009, .0215, .003, mPlastic, [-.196 + c * .028, .019, -.05 + r * .025], k, null, 1); } rbox(.165, .009, .0215, .003, mPlastic, [-.014, .019, .05], k, null, 1); }
  rbox(.24, .003, .2, .0014, mMatte, [.42, .786, .22], dk); soft(.062, .034, .108, .016, [0, .005, 0], mPlastic, [.41, .803, .21], dk);
  { const c = grp([-.72, .79, .12], .22, dk); rbox(.4, .035, .2, .008, mDarkM, [0, .02, 0], c, [.1, 0, 0]); for (let i = 0; i < 8; i++) { cyl(.0085, .0095, .016, mBlack, [-.165 + i * .047, .048, -.06], c, [.1, 0, 0], 14); rbox(.034, .008, .026, .003, i < 2 ? mRedL : mPlastic, [-.165 + i * .047, .0415, -.015], c, [.1, 0, 0], 1); rbox(.034, .008, .026, .003, mPlastic, [-.165 + i * .047, .0375, .022], c, [.1, 0, 0], 1); box(.004, .003, .05, mBlack, [-.165 + i * .047, .037, .064], c, [.1, 0, 0]); } }
  const knob = (r, h, x, y, z, g, m = mBlack) => { lathe([[0, h], [r * .82, h], [r * .92, h * .9], [r, 0]], m, [x, y, z], g, null, 24); box(.0015, .001, r * .7, mWhite, [x, y + h + .0004, z - r * .4], g); };
  { const c = grp([-.3, .782, -.06], .1, dk); rbox(.2, .05, .13, .004, mAlu, [0, .028, 0], c); box(.186, .036, .003, mBlack, [0, .028, .0655], c); [-.07, -.035].forEach(x => cyl(.0095, .0095, .012, mBlack, [x, .03, .071], c, [PI / 2, 0, 0], 16)); cyl(.017, .017, .018, mAlu, [.055, .03, .074], c, [PI / 2, 0, 0], 24); [0, 1, 2, 3].forEach(i => box(.004, .004, .002, i < 3 ? mMeter : mRedL, [.004 + i * .009, .04, .0675], c)); }
  { const c = grp([.36, .782, -.02], -.12, dk); rbox(.15, .042, .1, .004, mMatte, [0, .023, 0], c); for (let i = 0; i < 4; i++) knob(.0095, .017, -.052 + i * .025, .044, .015, c); cyl(.0022, .0022, .002, mMeter, [.055, .045, -.02], c); const e = grp([.03, 0, -.13], .1, c); rbox(.19, .05, .12, .005, mMatte, [0, .028, 0], e); knob(.027, .02, -.02, .053, .005, e, mAlu); knob(.013, .024, .05, .053, -.005, e); }
  // cuffie: padiglioni con cuscinetti in velluto, archetto imbottito e forcelle in metallo
  const phones = (g, p, r, s = 1) => {
    const h = grp(p, 0, g); if (r) h.rotation.set(...r); h.scale.setScalar(s);
    [-1, 1].forEach(k => { const c = grp([k * .082, -.095, 0], k * PI / 2, h); lathe([[0, .036], [.026, .035], [.04, .028], [.045, .014], [.045, 0], [.03, -.002]], mBlack, [0, 0, 0], c, [PI / 2, 0, 0], 32); tor(.033, .0145, mGreyV, [0, 0, -.01], c, null, PI * 2, 32); mesh(new THREE.CircleGeometry(.03, 24), mMatte, [0, 0, -.012], c, [0, PI, 0]); tor(.05, .0032, mSteel, [0, .003, .012], c, [0, 0, 0], PI, 24); });
    tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return [Math.cos(a) * .086, Math.sin(a) * .088 - .035, 0]; }), .0042, mSteel, h, 36);
    const b = tube(Array.from({ length: 11 }, (_, i) => { const a = (.14 + i / 10 * .72) * PI; return [Math.cos(a) * .083, Math.sin(a) * .086 - .036, 0]; }), .009, mMatte, h, 30); b.scale.z = 1.8; return h;
  };
  const mGreyV = M(0x6d6d74, .95, 0, { bumpMap: tex.microfibra, bumpScale: 1, uvm: .06 });
  phones(dk, [.72, .83, .16], [-PI / 2 + .12, 0, .5]);
  tube([[.72, .8, .24], [.6, .786, .3], [.5, .786, .1], [.42, .79, .02]], .0025, mRubber, dk);
  // computer e cestino sotto il piano, cavi che scendono
  { const c = grp([.62, .142, .1], 0, dk); rbox(.21, .45, .44, .008, mMatte, [0, .23, 0], c); box(.19, .43, .003, mGloss, [0, .23, .2215], c); [0, 1].forEach(i => box(.004, .004, .002, mBlue, [.07, .42 - i * .02, .2235], c)); }
  rbox(.42, .3, .4, .008, mMatte, [-.55, .295, .06], dk); [0, 1, 2].forEach(i => { box(.4, .082, .006, mDarkM, [-.55, .195 + i * .095, .262], dk); [-1, 1].forEach(s => cyl(.012, .012, .014, mAlu, [-.55 + s * .15, .195 + i * .095, .27], dk, [PI / 2, 0, 0], 16)); box(.05, .006, .002, mMeter, [-.55, .21 + i * .095, .2655], dk); });
  lathe([[.0, 0], [.1, 0], [.105, .01], [.115, .34], [.11, .34], [.1, .02]], mDarkM, [1.28, 0, -5.95]);
  [[-.3, -.1], [.1, .15], [.35, -.05]].forEach(([x, w], i) => tube([[x, .77, -.3], [x + w, .5, -.36], [x + w * .5, .2, -.38], [x + .2, .02, -.42], [x + .7, .012, -.46]], .0045, mRubber, dk));
  // Focal Twin in orizzontale sulle aste: due woofer, tweeter a cupola invertita, fianchi in noce rosso
  const focal = (p, ry, hh = 1.0) => {
    const g = grp(p, ry); rbox(.34, .022, .34, .006, mBlack, [0, .011, 0], g); cyl(.026, .026, hh * .55, mDarkM, [0, hh * .275, 0], g); cyl(.02, .02, hh, mDarkM, [0, hh * .5, 0], g); cyl(.034, .034, .05, mBlack, [0, hh * .55, 0], g); rod([.03, hh * .55, 0], [.07, hh * .55, 0], .006, mBlack, g); sph(.013, mBlack, [.075, hh * .55, 0], g); rbox(.32, .014, .26, .005, mBlack, [0, hh, 0], g);
    const c = grp([0, hh + .137, 0], 0, g); rbox(.47, .25, .33, .01, mSpk, [0, 0, 0], c); [-1, 1].forEach(s => rbox(.018, .25, .33, .006, mBordeaux, [s * .243, 0, 0], c)); box(.468, .248, .004, mPlastic, [0, 0, .166], c);
    [-1, 1].forEach(s => { const w = grp([s * .142, .008, .168], 0, c); w.rotation.x = PI / 2; lathe([[.084, 0], [.084, .005], [.08, .0065], [.075, .004], [.073, .001], [.0685, .0065], [.064, .001], [.06, -.001], [.022, -.026], [.02, -.022], [.012, -.017], [0, -.0155]], mCone, [0, 0, 0], w, null, 44); tor(.0685, .0055, mSurr, [0, .002, 0], w, [PI / 2, 0, 0], PI * 2, 44); tor(.081, .003, mAlu, [0, .004, 0], w, [PI / 2, 0, 0], PI * 2, 44); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3; cyl(.003, .003, .003, mAlu, [Math.cos(a) * .081, .007, Math.sin(a) * .081], w, null, 8); } });
    { const w = grp([0, .066, .168], 0, c); w.rotation.x = PI / 2; lathe([[.036, 0], [.036, .004], [.026, .005], [.018, 0], [.0125, -.004], [.011, -.001], [.006, -.0045], [0, -.0055]], mAlu, [0, 0, 0], w, null, 32); }
    [-1, 1].forEach(s => rbox(.1, .02, .004, .0018, mHole, [s * .135, -.105, .167], c, null, 1)); plane(.07, .0175, mFocal, [0, -.1, .1695], c); cyl(.003, .003, .002, mMeter, [0, -.075, .169], c, [PI / 2, 0, 0]);
    tube([[0, .02, -.16], [0, -.1, -.24], [-.03, -.6, -.06], [-.03, -1.05, -.05], [-.1, -1.12, -.3]], .004, mRubber, c); return g;
  };
  focal([-1.86, 0, -6.0], .34); focal([1.06, 0, -6.0], -.34);

  // sedia da ufficio con schienale in rete e braccioli ad anello
  const chair = (p, ry) => {
    const g = grp(p, ry);
    for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5 + .3, c = Math.cos(a), s = Math.sin(a), q = [c * .3, .075, s * .3]; tube([[c * .03, .13, s * .03], [c * .16, .11, s * .16], q], .015, mDarkM, g, 10); cyl(.027, .027, .018, mRubber, [q[0] - s * .012, .028, q[2] + c * .012], g, [PI / 2, 0, a], 18); cyl(.027, .027, .018, mRubber, [q[0] + s * .012, .028, q[2] - c * .012], g, [PI / 2, 0, a], 18); }
    cyl(.026, .026, .2, mBlack, [0, .2, 0], g); cyl(.016, .016, .16, mChrome, [0, .36, 0], g); rbox(.2, .04, .22, .01, mBlack, [0, .435, 0], g);
    soft(.5, .085, .48, .035, [0, .018, 0], mFab, [0, .485, .01], g, null, (v, u) => { if (u[2] > .5) v[1] -= (u[2] - .5) * .035; });
    const bk = (u, t) => { const x = u * .235 * (1 - .12 * Math.abs(t * 2 - 1) ** 3), y = .56 + t * .56; return [x, y, -.245 - .05 * Math.sin(t * PI) + (u * u) * .055 - .07 * t]; };
    const bg = new THREE.PlaneGeometry(1, 1, 14, 16), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setXYZ(i, ...bk(bp.getX(i) * 2, bp.getY(i) + .5)); bg.computeVertexNormals(); mesh(bg, mMeshBack, null, g);
    const loop = []; for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, c = Math.cos(a), s = Math.sin(a), q = Math.max(Math.abs(c), Math.abs(s)) ** .72; loop.push(bk(clamp(c / q, -1, 1), clamp(s / q, -1, 1) * .5 + .5)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop.map(V), true), 80, .0125, 8, true), mBlack, null, g);
    tube([[0, .43, -.12], [0, .45, -.27], [0, .62, -.34], [0, .85, -.365]], .018, mBlack, g, 20); [0.3, .36].forEach(t => tube([-1, -.5, 0, .5, 1].map(u => { const q = bk(u, t); q[2] -= .012; return q; }), .007, mBlack, g, 16));
    [-1, 1].forEach(s => { tube([[s * .22, .45, .08], [s * .3, .5, .09], [s * .305, .66, .12], [s * .3, .695, .02], [s * .295, .68, -.14], [s * .29, .54, -.13], [s * .23, .46, -.06]], .0125, mBlack, g, 40); rbox(.055, .022, .23, .01, mRubber, [s * .3, .703, 0], g); }); return g;
  };
  const mFab = M(0x1a1a1f, .92, 0, { bumpMap: tex.feltro, bumpScale: 1.2, uvm: .25 });
  chair([-.35, 0, -5.2], PI + .12);
  { // sgabello con scocca, accanto al desk come nella foto
    const g = grp([-1.35, 0, -5.28], PI - .5); lathe([[0, .035], [.02, .035], [.03, .022], [.2, .012], [.21, 0]], mChrome, [0, 0, 0], g, null, 44); cyl(.024, .024, .3, mChrome, [0, .19, 0], g); cyl(.017, .017, .2, mChrome, [0, .4, 0], g); rbox(.16, .02, .16, .005, mBlack, [0, .5, 0], g);
    const q = new THREE.PlaneGeometry(1, 1, 20, 24), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5, a = clamp((t - .5) * 2.6, 0, 1), e = a * a * (3 - 2 * a), wd = .225 * (1 - .25 * Math.abs(t * 2 - 1) ** 4); p.setXYZ(i, u * wd, .525 + e * .3 * clamp((t - .45) / .55, 0, 1) + u * u * (.045 + .02 * e) * (1 - e * .4), .2 - Math.min(t, .62) / .62 * .38 - Math.max(0, t - .62) * .16 + u * u * .06 * e); } q.computeVertexNormals(); const m = mesh(q, M(0x141417, .5, 0, { side: THREE.DoubleSide }), null, g);
  }

  /* ---------- postazione voce ---------- */
  const rug = (w, d, x, z, ry = 0) => {
    const g = new RoundedBoxGeometry(w, .03, d, 2, .012), m = mesh(g, mRug, [x, .016, z], S, [0, ry, 0]); m.updateMatrixWorld(true); m.userData.rug = 1;
    const p = g.attributes.position, lu = [], v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); lu.push(...luAt('floor', v.x + 3.3, v.z + 6.6)); } g.setAttribute('lu', new THREE.Float32BufferAttribute(lu, 2)); return m;
  };
  rug(1.6, 1.3, 1.7, -4.95);
  const stand = (p, hh, ry = 0) => { const g = grp(p, ry); for (let k = 0; k < 3; k++) { const a = k * PI * 2 / 3 + .5; rod([Math.cos(a) * .02, .24, Math.sin(a) * .02], [Math.cos(a) * .3, .012, Math.sin(a) * .3], .008, mBlack, g); sph(.013, mRubber, [Math.cos(a) * .3, .013, Math.sin(a) * .3], g, 10); } cyl(.022, .022, .07, mBlack, [0, .25, 0], g); cyl(.0125, .0125, hh * .55, mDarkM, [0, .1 + hh * .275, 0], g); cyl(.0095, .0095, hh, mSteel, [0, hh / 2 + .02, 0], g); cyl(.02, .02, .06, mBlack, [0, .1 + hh * .55, 0], g); return g; };
  const vg = stand([1.7, 0, -5.0], 1.52);
  // microfono capovolto nella sospensione elastica
  cyl(.0265, .0265, .1, mAlu, [0, 1.6, 0], vg, null, 32); lathe([[.0265, 0], [.0275, .005], [.0275, .075], [.022, .095], [.01, .104], [0, .105]], mGrille, [0, 1.65, 0], vg, null, 32); tor(.027, .0022, mAlu, [0, 1.652, 0], vg, [PI / 2, 0, 0]); tor(.0276, .0012, mDarkM, [0, 1.69, 0], vg, [PI / 2, 0, 0]);
  lathe([[0, 0], [.012, 0], [.022, .02], [.0265, .03]], mDarkM, [0, 1.52, 0], vg); cyl(.0095, .0095, .05, mSteel, [0, 1.5, 0], vg);
  [1.565, 1.632].forEach(y => tor(.052, .0045, mBlack, [0, y, 0], vg, [PI / 2, 0, 0])); for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI / 8; rod([Math.cos(a) * .05, i % 2 ? 1.565 : 1.632, Math.sin(a) * .05], [Math.cos(b) * .028, 1.6, Math.sin(b) * .028], .0016, mRubber, vg, 6); rod([Math.cos(a) * .052, 1.565, Math.sin(a) * .052], [Math.cos(a) * .052, 1.632, Math.sin(a) * .052], .0028, mBlack, vg, 6); }
  { const g = grp([0, 1.67, .15], 0, vg); tor(.076, .0055, mBlack, [0, 0, 0], g); mesh(new THREE.CircleGeometry(.075, 40), mPop, [0, 0, 0], g); plane(.07, .0175, E(0xffffff, .3, { map: txt('AKG', 256, 64, '700 54px Montserrat, sans-serif', '#d8d8de'), transparent: true, depthWrite: false }), [0, 0, .002], g); tube([[0, -.076, 0], [.02, -.13, -.01], [.05, -.2, -.05], [.03, -.23, -.12], [.012, -.2, -.15]], .0048, mDarkM, g); }
  tube([[0, 1.49, 0], [.03, 1.44, -.03], [.02, 1.2, .015], [-.015, .8, -.014], [.012, .4, .014], [.03, .1, .02], [.16, .038, .1], [.3, .036, -.2], [.1, .036, -.55], [-.3, .012, -.8]], .0035, mRubber, vg, 90);
  // schermo acustico: guscio in gommapiuma a coste
  { const g = new THREE.SphereGeometry(1, 48, 64, PI, PI, .42, PI - .84), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .29 + .011 * Math.sin(y * 34); p.setXYZ(i, x * k, y * k * 1.12, z * k * .9); } g.computeVertexNormals(); mesh(g, mFoam, [0, 1.67, -.03], vg); const g2 = g.clone(); g2.scale(.9, .94, .9); mesh(g2, mMatte2, [0, 1.67, -.028], vg); tor(.282, .013, mFoam, [0, 1.67, -.03], vg, [0, 0, 0]).scale.y = 1.1; rod([0, 1.45, 0], [0, 1.4, -.2], .008, mBlack, vg); rod([0, 1.4, -.2], [0, 1.5, -.26], .008, mBlack, vg); }
  phones(vg, [.06, 1.3, .02], [0, PI / 2, .1]);

  /* ---------- divano tondo in ciniglia davanti al desk ---------- */
  rug(3.0, 2.3, -.35, -3.95);
  const cx = -.35, cz = -5.8, A = .62, tall = u => 1 - .3 * (Math.abs(u * 2 - 1) ** 3.5);
  sweep(cx, cz, 2.2, .8, .34, .2, .07, -A, A, mCin, 60);
  [-1, 0, 1].forEach(k => sweep(cx, cz, 2.1, .68, .16, .41, .07, (k - .485) * .385, (k + .485) * .385, mCin, 26));
  sweep(cx, cz, 2.55, .25, .68, .37, .11, -A - .05, A + .05, mCin, 70, tall);
  for (let i = -4; i <= 4; i++) { const a = i * .14; cyl(.025, .02, .04, mBlack, [cx + (i % 2 ? 1.9 : 2.5) * Math.sin(a), .02, cz + (i % 2 ? 1.9 : 2.5) * Math.cos(a)]); }
  [[-.4, .15], [-.08, -.12], [.33, .1]].forEach(([a, t], i) => { const g = grp([cx + 2.36 * Math.sin(a), .66, cz + 2.36 * Math.cos(a)], a + PI + t); soft(.54, .4, .13, .055, [0, 0, .055], i === 1 ? mRecl2 : mCin, [0, 0, 0], g, [-.3, 0, i * .05]); });

  /* ---------- divano reclinabile grigio verso la TV ---------- */
  const rs = grp([1.3, 0, -1.7]);
  rbox(2.14, .12, .8, .02, mSeam, [0, .1, 0], rs);
  [-.68, 0, .68].forEach(x => {
    soft(.675, .24, .74, .06, [0, .035, .01], mRecl, [x, .41, .1], rs, null, (v, u) => { v[1] -= .012 * Math.exp(-((u[2] - .1) ** 2) * 60) * (u[1] > 0 ? 1 : 0); });
    soft(.67, .3, .1, .045, [0, 0, .02], mRecl, [x, .24, .44], rs, [-.06, 0, 0]);
    soft(.67, .34, .24, .085, [0, .01, .05], mRecl, [x, .66, -.29], rs, [-.16, 0, 0], (v, u) => { v[2] -= .014 * Math.exp(-(u[1] ** 2) * 40) * (u[2] > 0 ? 1 : 0); });
    soft(.66, .27, .23, .1, [0, .015, .045], mRecl, [x, .93, -.35], rs, [-.1, 0, 0]);
  });
  soft(2.06, .86, .1, .04, [0, 0, .015], mRecl, [0, .55, -.45], rs, [-.13, 0, 0]);
  [-1, 1].forEach(s => { soft(.23, .56, .98, .085, [.02, .012, .01], mRecl, [s * 1.14, .33, .02], rs, null, null, 18); soft(.25, .13, .9, .06, [.006, .022, .01], mRecl, [s * 1.14, .6, .04], rs, null, null, 18); lathe([[0, .01], [.03, .009], [.034, 0]], mBlack, [s * 1.273, .36, .2], rs, [0, 0, -s * PI / 2]); rbox(.012, .02, .06, .004, mSteel, [s * 1.284, .36, .215], rs); [-.38, .38].forEach(z => cyl(.02, .017, .06, mBlack, [s * 1.0, .03, z], rs)); });

  /* ---------- tappeto sotto il divano TV e tavolino nero ---------- */
  rug(2.9, 2.35, 1.3, -1.14);
  { const g = grp([1.3, .03, -.55]); rbox(.95, .035, .48, .01, mGloss, [0, .36, 0], g); rbox(.85, .018, .38, .006, mMatte, [0, .13, 0], g); [-1, 1].forEach(x => [-1, 1].forEach(z => rbox(.035, .345, .035, .005, mBlack, [x * .43, .1725, z * .195], g))); }

  /* ---------- controller sul mobile TV ---------- */
  const pad = (p, ry, m) => {
    const g = grp(p, ry); g.rotation.order = 'YXZ'; g.rotation.x = .12; soft(.11, .036, .062, .017, [0, .003, 0], m, [0, 0, 0], g, null, null, 12); [-1, 1].forEach(s => { soft(.044, .034, .098, .0165, [0, .002, 0], m, [s * .058, -.007, .022], g, [.22, s * -.32, 0], null, 10); cyl(.011, .0125, .008, mMatte, [s * .026, .019, .022], g); cyl(.004, .004, .012, mBlack, [s * .026, .024, .022], g); lathe([[0, .001], [.007, .0015], [.0085, .003], [.0085, 0]], mRubber, [s * .026, .029, .022], g, null, 20); rbox(.026, .012, .02, .005, mMatte, [s * .054, .004, -.031], g, null, 1); });
    rbox(.044, .003, .026, .0014, mMatte, [0, .0195, -.012], g, null, 1); for (let i = 0; i < 4; i++) { const a = i * PI / 2; cyl(.0042, .0042, .004, mPlastic, [.055 + Math.cos(a) * .011, .0185, -.005 + Math.sin(a) * .011], g, null, 12); rbox(.007, .004, .007, .0012, mPlastic, [-.055 + Math.cos(a) * .009, .0185, -.005 + Math.sin(a) * .009], g, null, 1); } box(.04, .002, .0015, mBlue, [0, .0205, -.026], g);
  };
  pad([.44, .443, .2], PI - .3, mWhite); pad([.61, .443, .19], PI + .25, mPlastic);

  /* ---------- parete TV ---------- */
  { const g = grp([1.3, 0, .3]); rbox(1.95, .36, .42, .008, mGloss, [0, .24, 0], g); box(1.7, .06, .34, mMatte, [0, .03, .02], g); [-.64, 0, .64].forEach(x => { rbox(.62, .31, .012, .003, x ? mGloss : mGlassB, [x, .24, -.213], g); }); [-.32, .32].forEach(x => box(.004, .32, .014, mHole, [x, .24, -.212], g)); strip([1.05, .3, .12], [1.55, .3, .12], mLcd, .004, 0); rbox(.92, .055, .085, .02, mMatte, [-.15, .448, -.11], g); }
  rbox(1.69, .965, .03, .006, mBlack, [1.3, 1.22, .485]); rbox(.7, .5, .05, .01, mBlack, [1.3, 1.15, .52]); plane(1.665, .937, mTv, [1.3, 1.222, .4685], S, [0, PI, 0]); box(1.69, .012, .004, mDarkM, [1.3, .743, .469]);
  { // PS5: due gusci bianchi bombati attorno al corpo nero
    const g = grp([2.02, .43, .3], -PI / 2); rbox(.23, .36, .07, .01, mGloss, [0, .19, 0], g); [-1, 1].forEach(s => { const q = new THREE.PlaneGeometry(.26, .39, 12, 16), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .13, y = p.getY(i) / .195; p.setZ(i, .045 + .006 * x * x + .005 * y * y - .012 * (Math.abs(y) > .92 ? 1 : 0)); } q.computeVertexNormals(); const m = mesh(q, mPS2, [0, .2, 0], g, [0, s > 0 ? 0 : PI, 0]); }); box(.003, .3, .002, mBlue, [-.118, .2, .037], g); lathe([[0, .012], [.07, .01], [.075, 0]], mBlack, [0, 0, 0], g); }
  tube([[2.1, .5, .46], [2.15, .4, .52], [1.9, .5, .525], [1.6, .9, .525]], .004, mRubber);

  /* ---------- chitarre ---------- */
  const guitar = (p, ry, ac) => {
    const g = grp(p, ry), t = grp([0, 0, 0], 0, g); t.rotation.x = -.2; const by = .42, s = new THREE.Shape(), dp = ac ? .085 : .03;
    if (ac) { s.moveTo(0, -.25); s.bezierCurveTo(.13, -.25, .205, -.2, .2, -.1); s.bezierCurveTo(.197, -.03, .125, -.02, .125, .045); s.bezierCurveTo(.125, .1, .152, .11, .148, .17); s.bezierCurveTo(.145, .235, .07, .25, 0, .245); s.bezierCurveTo(-.07, .25, -.145, .235, -.148, .17); s.bezierCurveTo(-.152, .11, -.125, .1, -.125, .045); s.bezierCurveTo(-.125, -.02, -.197, -.03, -.2, -.1); s.bezierCurveTo(-.205, -.2, -.13, -.25, 0, -.25); }
    else { s.moveTo(.01, -.22); s.bezierCurveTo(.12, -.23, .17, -.17, .155, -.09); s.bezierCurveTo(.145, -.04, .115, -.02, .118, .03); s.bezierCurveTo(.12, .09, .165, .13, .14, .19); s.bezierCurveTo(.125, .215, .1, .19, .085, .15); s.bezierCurveTo(.07, .115, .05, .11, .03, .115); s.lineTo(-.03, .115); s.bezierCurveTo(-.06, .11, -.075, .13, -.09, .18); s.bezierCurveTo(-.105, .24, -.14, .25, -.15, .21); s.bezierCurveTo(-.165, .14, -.12, .09, -.12, .03); s.bezierCurveTo(-.12, -.03, -.165, -.05, -.165, -.11); s.bezierCurveTo(-.165, -.19, -.1, -.215, .01, -.22); }
    if (ac) { extr(s, dp - .008, .004, mAcSide, [0, by, -dp / 2 + .004], t); const q = extr(s, .002, .001, mAcoustic, [0, by, dp / 2 + .001], t); q.scale.set(.985, .985, 1); mesh(new THREE.CircleGeometry(.047, 40), mHole, [0, by + .06, dp / 2 + .0048], t); [.051, .056, .059].forEach((r, i) => tor(r, .0012, i === 1 ? mIvory : mBlack, [0, by + .06, dp / 2 + .0042], t, null, PI * 2, 48)); }
    else extr(s, dp - .016, .008, mLacca, [0, by, -dp / 2 + .008], t);
    const f = dp / 2 + (ac ? .004 : .002), n0 = by + (ac ? .125 : .07), n1 = by + .69, nl = n1 - n0;
    { const q = new THREE.CylinderGeometry(.021, .027, nl - .1, 20, 1, false, PI / 2, PI); q.scale(1, 1, .8); mesh(q, mNeck, [0, (n0 + n1) / 2 + .05, f + .001], t, [0, 0, 0]); } box(.05, nl, .006, mFret, [0, (n0 + n1) / 2, f + .003], t);
    const sc = ac ? .62 : .6; for (let i = 1; i < 21; i++) { const y = n1 - sc * (1 - 2 ** (-i / 12)); if (y > n0) { box(.049, .0016, .0016, mString, [0, y, f + .0066], t); if ([3, 5, 7, 9, 12, 15, 17].includes(i)) mesh(new THREE.CircleGeometry(.003, 12), mIvory, [0, y + .012, f + .0063], t); } }
    rbox(.048, .005, .008, .001, mIvory, [0, n1, f + .005], t, null, 1); { const h = new THREE.Shape(); h.moveTo(-.026, 0); h.lineTo(-.037, .05); h.lineTo(-.034, .17); h.quadraticCurveTo(0, .15, .034, .17); h.lineTo(.037, .05); h.lineTo(.026, 0); const q = extr(h, .01, .002, ac ? mNeck : mLacca, [0, n1, f - .012], t, [-.16, 0, 0]); }
    for (let k = 0; k < 6; k++) { const sx = k < 3 ? -1 : 1, y = n1 + .045 + (k % 3) * .042; cyl(.0045, .0045, .012, mChrome, [sx * .02, y, f - .002 - (y - n1) * .16], t, [PI / 2, 0, 0], 12); rbox(.02, .011, .007, .003, mChrome, [sx * .052, y, f - .012 - (y - n1) * .16], t, null, 1); const x = (k - 2.5) * .0076, yb = by + (ac ? -.1 : -.105); rod([x * 1.25, yb, f + .012], [x * .8, n1, f + .008], .0004 + (5 - k) * .00009, mString, t, 5); }
    if (ac) { const b = new THREE.Shape(); b.moveTo(-.08, -.008); b.quadraticCurveTo(-.04, -.022, 0, -.022); b.quadraticCurveTo(.04, -.022, .08, -.008); b.quadraticCurveTo(.08, .012, .03, .012); b.lineTo(-.03, .012); b.quadraticCurveTo(-.08, .012, -.08, -.008); extr(b, .006, .001, mFret, [0, by - .105, f], t); rbox(.072, .003, .008, .001, mIvory, [0, by - .1, f + .009], t, null, 1); for (let k = 0; k < 6; k++) sph(.003, mIvory, [(k - 2.5) * .0105, by - .115, f + .008], t, 8); const pg = new THREE.Shape(); pg.moveTo(.052, .1); pg.quadraticCurveTo(.095, .06, .1, -.03); pg.quadraticCurveTo(.06, -.05, .03, .018); pg.quadraticCurveTo(.055, .04, .052, .1); extr(pg, .0008, .0002, mGlassB, [0, by, f + .0005], t); }
    else { [.045, -.025].forEach(y => { rbox(.076, .034, .009, .003, mBlack, [0, by + y, f + .004], t); for (let k = 0; k < 6; k++) cyl(.0022, .0022, .002, mChrome, [(k - 2.5) * .0105, by + y, f + .009], t, [PI / 2, 0, 0], 8); }); rbox(.078, .02, .01, .003, mChrome, [0, by - .1, f + .006], t); [0, 1, 2].forEach(k => lathe([[0, .012], [.0095, .012], [.0115, 0]], mBlack, [.088 + k * .012, by - .075 - k * .036, f], t, [PI / 2, 0, 0], 20)); cyl(.0022, .0022, .03, mChrome, [.09, by - .015, f + .012], t, [PI / 2 - .4, 0, 0], 8); }
    const L = [[-.15, .13], [.15, .13], [0, -.2]]; L.forEach(([x, z]) => { rod([0, .3, -.05], [x, .012, z], .007, mBlack, g); sph(.011, mRubber, [x, .012, z], g, 10); }); rod([0, .3, -.05], [0, .84, -.165], .008, mBlack, g); [-1, 1].forEach(q => tube([[0, .15, -.02], [q * .07, .14, .0], [q * .08, .14, .1], [q * .08, .165, .115]], .007, mRubber, g, 16)); rod([-.03, .84, -.15], [-.03, .84, -.09], .006, mRubber, g); rod([.03, .84, -.15], [.03, .84, -.09], .006, mRubber, g);
  };
  guitar([1.95, 0, -2.72], PI + .3, true); guitar([2.55, 0, -2.72], PI + .5, false);

  /* ---------- tenda su tutta la parete est: pieghe profonde, anelli e bastone ---------- */
  { const L = 6.95, nf = 43, fold = (u, t) => { const k = u * nf * PI * 2 / L, d = .045 + .012 * Math.sin(u * 3.1) + .008 * Math.sin(u * 7.7 + 2); return Math.sin(k + .35 * Math.sin(u * 5.3) * t) * d * (.72 + .28 * t) + .012 * Math.sin(u * 2.1 + t * 2.5) * t; }, g = new THREE.PlaneGeometry(L, 2.78, 720, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), t = .5 - p.getY(i) / 2.78; p.setX(i, u + .012 * Math.sin(u * 9 + t * 3) * t); p.setZ(i, fold(u, t)); }
    g.computeVertexNormals(); mesh(g, mCurtain, [3.15, 1.42, -3.02], S, [0, -PI / 2, 0]).userData.uvok = 0;
    cyl(.013, .013, L, mBlack, [3.15, 2.75, -3.02], S, [PI / 2, 0, 0]); for (let i = 0; i < nf * 2; i++) { const u = -L / 2 + (i + .25) * L / nf / 2; if (u < L / 2) tor(.021, .0045, mSteel, [3.15 - fold(u, 0) * .15, 2.75, -3.02 + u], S, [0, (i % 2 ? 1 : -1) * .55, 0], PI * 2, 20); } [-6.4, -3.0, .3].forEach(z => rbox(.14, .02, .02, .004, mBlack, [3.23, 2.75, z], S)); }
  const stars = (n, sd) => { seed = sd; const pos = []; for (let i = 0; i < n; i++) pos.push(3.085, .15 + rnd() * 2.5, -6.3 + rnd() * 6.6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .016, map: ct(dotC), color: new THREE.Color(0xe8edff).multiplyScalar(1.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(p); return p; };
  const starsA = stars(170, 11), starsB = stars(170, 23);

  /* ---------- master keyboard ---------- */
  const kb = grp([-2.9, 0, -2.5], PI / 2);
  [-.34, .34].forEach(x => { [1, -1].forEach(s => rbox(.03, 1.04, .03, .004, mBlack, [x + s * .017, .45, 0], kb, [s * .56, 0, 0], 1)); cyl(.02, .02, .09, mSteel, [x, .45, 0], kb, [0, 0, PI / 2], 18); [-1, 1].forEach(s => { rbox(.1, .025, .035, .008, mRubber, [x, .012, s * .28], kb); }); rbox(.04, .03, .36, .006, mRubber, [x, .885, 0], kb); });
  rod([-.34, .2, .15], [.34, .2, .15], .012, mBlack, kb);
  rbox(1.0, .075, .29, .012, mPlastic, [0, .94, 0], kb); box(.838, .02, .15, mHole, [.06, .972, .073], kb);
  { const n = 36, kw = .832 / n; for (let i = 0; i < n; i++) rbox(kw - .0012, .018, .146, .002, mKeyW, [.06 - .416 + (i + .5) * kw, .976, .073], kb, null, 1); for (let i = 0; i < n - 1; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) { const k = rbox(.0115, .018, .092, .003, mKeyB, [.06 - .416 + (i + 1) * kw, .99, .046], kb, [.03, 0, 0], 1); } }
  for (let i = 0; i < 8; i++) knob(.0095, .015, .05 + i * .05, .9775, -.085, kb); for (let i = 0; i < 8; i++) rbox(.03, .006, .03, .003, i === 2 || i === 5 ? mRedL : mRubber, [-.24 + (i % 4) * .036, .979, -.11 + (i >> 2) * .036], kb, null, 1);
  box(.07, .002, .03, mLcd, [-.38, .979, -.09], kb); [0, 1].forEach(k => cyl(.028, .028, .012, mRubber, [-.45 + k * .032, .972, .06], kb, [0, 0, PI / 2], 24));
  tube([[-.2, .94, -.145], [-.2, .8, -.22], [-.1, .3, -.24], [.1, .012, -.3], [.7, .012, -.34]], .004, mRubber, kb);

  /* ---------- muro ovest: diffusori a rombo, condizionatore ---------- */
  [[-3.265, 1.6, -1.95], [-3.265, 1.62, -3.15], [-3.265, 1.6, 1.0], [-3.265, 1.62, -5.5]].forEach(p => { const g = grp(p); g.rotation.x = PI / 4; rbox(.05, .62, .62, .01, mDiff, [0, 0, 0], g); [-1, 1].forEach(a => [-1, 1].forEach(b => rbox(.045, .27, .27, .02, mDiff, [.02, a * .148, b * .148], g))); });
  { const g = grp([-3.19, 2.6, -3.35]); soft(.21, .29, .92, .05, [.01, 0, 0], mWhite, [0, 0, 0], g); box(.12, .012, .82, mHole, [.05, -.139, 0], g); rbox(.09, .008, .8, .003, mWhite, [.075, -.142, 0], g, [0, 0, -.35]); box(.002, .002, .84, mSkirt, [.109, -.06, 0], g); box(.003, .008, .024, mMeter, [.108, -.09, .33], g); }
  [[-3.293, .32, -3.9], [-3.293, .32, -.95 - 1.2], [-3.293, 1.12, 1.75]].forEach(p => { rbox(.01, .08, .12, .003, mPlastic, p); [-.03, 0, .03].forEach(z => cyl(.004, .004, .002, mHole, [p[0] + .0055, p[1], p[2] + z], S, [0, 0, PI / 2], 10)); });

  /* ---------- batteria Roland: struttura cromata, pad in gomma, piatti rigati ---------- */
  const dg = grp([-2.5, 0, -4.6], -PI / 2);
  const clampJ = (p, r) => { const g = grp(p, 0, dg); if (r) g.rotation.set(...r); rbox(.05, .05, .055, .008, mSteel, [0, 0, 0], g); rod([.03, 0, 0], [.055, 0, 0], .005, mChrome, g); rbox(.012, .034, .014, .004, mChrome, [.06, 0, 0], g, null, 1); };
  [[-.62, .1], [-.5, .42], [.5, .42], [.62, .1]].forEach(([x, z]) => { cyl(.019, .019, .98, mChrome, [x, .5, z], dg); cyl(.024, .021, .03, mRubber, [x, .015, z], dg); });
  rod([-.62, .82, .1], [-.5, .82, .42], .019, mChrome, dg); rod([-.5, .9, .42], [.5, .9, .42], .019, mChrome, dg); rod([.5, .82, .42], [.62, .82, .1], .019, mChrome, dg); rod([-.62, .35, .1], [-.5, .35, .42], .016, mChrome, dg); rod([.5, .35, .42], [.62, .35, .1], .016, mChrome, dg);
  [[-.62, .82, .1], [-.5, .9, .42], [.5, .9, .42], [.62, .82, .1], [-.18, .9, .42], [.2, .9, .42]].forEach(p => clampJ(p));
  const dpad = (r, p, tl, m = mPadG, from) => { const g = grp(p, 0, dg); g.rotation.x = tl; lathe([[0, -.03], [r * .8, -.03], [r * .96, -.018], [r, 0], [r, .014], [r * .95, .021], [r * .9, .018]], mRubber, [0, 0, 0], g, null, 44); lathe([[0, .017], [r * .9, .017]], m, [0, 0, 0], g, null, 44); if (m === mMeshW) { tor(r * .97, .006, mChrome, [0, .017, 0], g, [PI / 2, 0, 0], PI * 2, 48); for (let i = 0; i < 6; i++) { const a = i * PI / 3; rod([Math.cos(a) * r, .02, Math.sin(a) * r], [Math.cos(a) * r, -.03, Math.sin(a) * r], .004, mChrome, g, 8); } } if (from) { const e = [p[0], p[1] - .03, p[2]]; rod(from, [(from[0] + e[0]) / 2, from[1] + .02, (from[2] + e[2]) / 2], .009, mChrome, dg); rod([(from[0] + e[0]) / 2, from[1] + .02, (from[2] + e[2]) / 2], e, .009, mChrome, dg); sph(.017, mSteel, [(from[0] + e[0]) / 2, from[1] + .02, (from[2] + e[2]) / 2], dg); } };
  dpad(.15, [-.16, .66, .02], -.12, mMeshW, [-.6, .7, .13]); dpad(.125, [-.2, .92, .26], -.45, mPadG, [-.18, .9, .42]); dpad(.125, [.14, .92, .27], -.45, mPadG, [.2, .9, .42]); dpad(.14, [.42, .66, .06], -.2, mPadG, [.6, .7, .13]);
  rbox(.3, .44, .07, .02, mDarkM, [.02, .24, .34], dg, [.08, 0, 0]); lathe([[0, .02], [.085, .018], [.09, 0]], mPadG, [.02, .3, .3], dg, [-PI / 2 + .08, 0, 0]); rbox(.09, .012, .26, .004, mSteel, [.02, .045, .12], dg, [.14, 0, 0]); rbox(.12, .012, .1, .004, mBlack, [.02, .008, .27], dg); rod([.02, .05, .24], [.02, .27, .22], .005, mChrome, dg); sph(.02, mWhite, [.02, .28, .25], dg);
  const cym = (r, base, top, tl, rz = 0) => { rod(base, [base[0] + (top[0] - base[0]) * .5, top[1] - .16, base[2] + (top[2] - base[2]) * .5], .011, mChrome, dg); rod([base[0] + (top[0] - base[0]) * .5, top[1] - .16, base[2] + (top[2] - base[2]) * .5], top, .008, mChrome, dg); sph(.02, mSteel, [base[0] + (top[0] - base[0]) * .5, top[1] - .16, base[2] + (top[2] - base[2]) * .5], dg); const g = grp(top, 0, dg); g.rotation.set(tl, 0, rz); lathe([[0, .022], [r * .16, .019], [r * .24, .008], [r * .6, 0], [r * .97, -.012], [r, -.015], [r * .97, -.017], [r * .3, 0], [0, .004]], mCym, [0, .005, 0], g, null, 56); cyl(.012, .014, .02, mRubber, [0, .035, 0], g); cyl(.005, .005, .035, mChrome, [0, .045, 0], g); };
  cym(.16, [-.62, .85, .1], [-.5, 1.04, -.02], .06); cym(.185, [-.5, .9, .42], [-.52, 1.32, .33], -.36, -.12); cym(.21, [.5, .9, .42], [.54, 1.26, .3], -.34, .14);
  { const g = grp([.05, 0, -.45], 0, dg); [0, 1, 2].forEach(k => { const a = k * PI * 2 / 3 + .4; rod([0, .26, 0], [Math.cos(a) * .24, .012, Math.sin(a) * .24], .009, mChrome, g); sph(.014, mRubber, [Math.cos(a) * .24, .014, Math.sin(a) * .24], g, 10); }); cyl(.014, .014, .34, mChrome, [0, .35, 0], g); soft(.34, .1, .34, .048, [0, .012, 0], mFab, [0, .56, 0], g, null, v => { const l = Math.hypot(v[0], v[2]), q = Math.max(Math.abs(v[0]), Math.abs(v[2])); if (l > 1e-4) { v[0] *= q / l * 1.04; v[2] *= q / l * 1.04; } }); }
  rbox(.23, .15, .05, .012, mBlack, [-.68, 1.0, .2], dg, [-.35, .5, 0]); { const g = grp([-.68, 1.0, .2], 0, dg); g.rotation.set(-.35, .5, 0); g.scale.z = -1; }
  tube([[-.16, .62, .04], [-.3, .45, .2], [-.5, .4, .4], [-.6, .7, .25], [-.68, .95, .22]], .004, mRubber, dg); tube([[.42, .62, .08], [.4, .45, .3], [0, .8, .43], [-.45, .85, .43], [-.68, .95, .22]], .004, mRubber, dg);
  [-.02, .02].forEach((o, i) => rod([-.3 + o, .69, .0], [.02 + o * 3, .7, -.08 + i * .03], .0065, mAcoustic, dg, 10)); // bacchette

  /* ---------- porte: ingresso con cornice LED, bagno nero, ufficio ---------- */
  const leaf = (p, ry, w, h) => { const g = grp(p, ry); rbox(w, h, .04, .004, mDoor, [0, h / 2, 0], g); [-1, 1].forEach(s => rbox(.07, h + .06, .06, .006, mBlack, [s * (w / 2 + .037), h / 2 + .03, 0], g)); rbox(w + .144, .07, .06, .006, mBlack, [0, h + .037, 0], g); [[.3, .72], [1.12, .82]].forEach(([y, q]) => { if (y + q < h) { box(w - .24, .006, .004, mHole, [0, y, .0205], g); box(w - .24, .006, .004, mHole, [0, y + q, .0205], g); [-1, 1].forEach(s => box(.006, q, .004, mHole, [s * (w / 2 - .12), y + q / 2, .0205], g)); } }); rbox(.04, .16, .008, .003, mSteel, [w / 2 - .07, 1.03, .024], g); tube([[w / 2 - .07, 1.05, .025], [w / 2 - .07, 1.05, .06], [w / 2 - .09, 1.05, .068], [w / 2 - .19, 1.05, .068]], .0085, mSteel, g, 24); cyl(.006, .006, .004, mHole, [w / 2 - .07, .985, .029], g, [PI / 2, 0, 0], 12); return g; };
  leaf([-3.285, 0, 2.6], PI / 2, .86, 2.1); leaf([-3.285, 0, -.55], PI / 2, .8, 2.08); 
  { // ufficio: al posto della porta una tenda nera
    const L = 1.15, g = new THREE.PlaneGeometry(L, 2.34, 160, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), t = .5 - p.getY(i) / 2.34; p.setZ(i, Math.sin(u * 48 + .5 * Math.sin(u * 6) * t) * (.026 + .01 * t) + .008 * Math.sin(u * 5 + t * 2)); } g.computeVertexNormals(); mesh(g, mCurtain, [.07, 1.185, 2.2], S, [0, -PI / 2, 0]);
    cyl(.012, .012, L + .16, mBlack, [.07, 2.33, 2.2], S, [PI / 2, 0, 0]); for (let i = 0; i < 10; i++) tor(.019, .004, mSteel, [.07, 2.33, 2.2 - L / 2 + (i + .5) * L / 10], S, [0, (i % 2 ? 1 : -1) * .5, 0], PI * 2, 18); [-1, 1].forEach(s => { sph(.02, mBlack, [.07, 2.33, 2.2 + s * (L / 2 + .09)]); rbox(.07, .018, .018, .004, mBlack, [.105, 2.33, 2.2 + s * (L / 2 + .05)]); });
  }

  /* ---------- UV in metri, poi unisco le geometrie per materiale: poche chiamate di disegno ---------- */
  const geoOf = m => {
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), s = m.material.userData.uvm, sc = m.getWorldScale(new THREE.Vector3());
    if (s && !m.userData.uvok) { // proiezione per triangolo dal lato dominante, in coordinate dell'oggetto
      const p = g.attributes.position, uv = new Float32Array(p.count * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.copy(b).sub(a).cross(c.sub(a)); const X = Math.abs(n.x), Y = Math.abs(n.y), Z = Math.abs(n.z), [q, r] = Y >= X && Y >= Z ? [0, 2] : X >= Z ? [2, 1] : [0, 1]; for (let k = 0; k < 3; k++) { const o = p.array, j = (i + k) * 3; uv[(i + k) * 2] = o[j + q] / s; uv[(i + k) * 2 + 1] = o[j + r] / s; } }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k) && !(k === 'lu' && m.material.userData.shell)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.morphAttributes = {}; g.applyMatrix4(m.matrixWorld);
    if (m.matrixWorld.determinant() < 0) { const p = g.attributes; for (const k in p) { const A2 = p[k], z = A2.itemSize; for (let i = 0; i < A2.count; i += 3) for (let q = 0; q < z; q++) { const x = A2.array[(i + 1) * z + q]; A2.array[(i + 1) * z + q] = A2.array[(i + 2) * z + q]; A2.array[(i + 2) * z + q] = x; } } }
    return g;
  };
  S.updateMatrixWorld(true);
  const byMat = new Map(); S.traverse(o => { if (o.isMesh) { if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(o); } });
  /*__BAKE__*/
  for (const [mat, list] of byMat) {
    const gs = list.map(geoOf), g = gs.length > 1 ? mergeGeometries(gs, false) : gs[0]; if (!g) throw new Error('unione geometrie');
    list.forEach(m => m.removeFromParent()); S.add(new THREE.Mesh(g, mat)); if (gs.length > 1) gs.forEach(x => x.dispose());
  }

  /* ---------- riflessi: la stanza stessa, catturata dal centro ---------- */
  const pmrem = new THREE.PMREMGenerator(R), crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false }), cubeCam = new THREE.CubeCamera(.05, 30, crt); cubeCam.position.copy(U.uEP.value);
  let envRT = pmrem.fromCubemap(crt.texture); S.environment = envRT.texture; // vuota: stessi shader della cattura, niente doppia compilazione
  const buildEnv = () => { cubeCam.update(R, S); const rt = pmrem.fromCubemap(crt.texture); S.environment = rt.texture; envRT.dispose(); envRT = rt; };
  const applyLed = c => { led.copy(c); mLed.color.copy(c).multiplyScalar(4.2); mBar.color.copy(c).multiplyScalar(3.6); U.uL.value.copy(c).multiplyScalar(7); };
  return { S, U, starsA, starsB, drawDaw, buildEnv, applyLed };
}
