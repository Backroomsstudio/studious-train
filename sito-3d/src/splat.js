/* Visore Gaussian Splatting: lo studio vero, ricostruito dal video del tour e dalle foto.
   Dati in window.BR_SPLAT (file BRS1 in base64, vedi splat/splatpack.py) e window.BR_TOUR (tappe e punti). */
function decodeBRS1(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x31535242) throw new Error('file splat non valido');
  const n = dv.getUint32(4, true), h = new Float32Array(buf.slice(8, 40));
  let o = 40;
  const P = new Uint16Array(buf, o, n * 3); o += n * 6;
  const L = new Uint8Array(buf, o, n * 3); o += n * 3;
  const Q = new Uint8Array(buf, o, n * 4); o += n * 4;
  const C = new Uint8Array(buf, o, n * 4);
  return { n, h, P, L, Q, C };
}

// 3 texel RGBA32F a splat: (centro, c00) (c01, c02, c11, c12) (c22, rgb impacchettato, alfa, -)
function splatTexture(d, count) {
  const TW = 2048, rows = Math.ceil(count * 3 / TW), tex = new Float32Array(TW * rows * 4), centers = new Float32Array(count * 3);
  const [x0, y0, z0, x1, y1, z1, l0, l1] = d.h, ls = (l1 - l0) / 255;
  for (let i = 0; i < count; i++) {
    const p = i * 3, q = i * 4, k = i * 12;
    const cx = x0 + d.P[p] / 65535 * (x1 - x0), cy = y0 + d.P[p + 1] / 65535 * (y1 - y0), cz = z0 + d.P[p + 2] / 65535 * (z1 - z0);
    const sx = Math.exp(l0 + d.L[p] * ls), sy = Math.exp(l0 + d.L[p + 1] * ls), sz = Math.exp(l0 + d.L[p + 2] * ls);
    let w = d.Q[q] / 127.5 - 1, x = d.Q[q + 1] / 127.5 - 1, y = d.Q[q + 2] / 127.5 - 1, z = d.Q[q + 3] / 127.5 - 1;
    const qn = Math.hypot(w, x, y, z) || 1; w /= qn; x /= qn; y /= qn; z /= qn;
    const m00 = (1 - 2 * (y * y + z * z)) * sx, m01 = 2 * (x * y - w * z) * sy, m02 = 2 * (x * z + w * y) * sz;
    const m10 = 2 * (x * y + w * z) * sx, m11 = (1 - 2 * (x * x + z * z)) * sy, m12 = 2 * (y * z - w * x) * sz;
    const m20 = 2 * (x * z - w * y) * sx, m21 = 2 * (y * z + w * x) * sy, m22 = (1 - 2 * (x * x + y * y)) * sz;
    tex[k] = cx; tex[k + 1] = cy; tex[k + 2] = cz; tex[k + 3] = m00 * m00 + m01 * m01 + m02 * m02;
    tex[k + 4] = m00 * m10 + m01 * m11 + m02 * m12; tex[k + 5] = m00 * m20 + m01 * m21 + m02 * m22; tex[k + 6] = m10 * m10 + m11 * m11 + m12 * m12; tex[k + 7] = m10 * m20 + m11 * m21 + m12 * m22;
    tex[k + 8] = m20 * m20 + m21 * m21 + m22 * m22; tex[k + 9] = d.C[q] * 65536 + d.C[q + 1] * 256 + d.C[q + 2]; tex[k + 10] = d.C[q + 3] / 255;
    centers[p] = cx; centers[p + 1] = cy; centers[p + 2] = cz;
  }
  const t = new THREE.DataTexture(tex, TW, rows, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return { t, centers };
}

// ordinamento dal più lontano al più vicino (counting sort a 16 bit) in un worker, così la pagina resta fluida
const SORT_WORKER = `let pos,n;onmessage=e=>{if(e.data.pos){pos=e.data.pos;n=pos.length/3;return}const m=e.data.m,d=new Float32Array(n);let lo=1e9,hi=-1e9;
for(let i=0;i<n;i++){const v=-(m[2]*pos[3*i]+m[6]*pos[3*i+1]+m[10]*pos[3*i+2]+m[14]);d[i]=v;if(v<lo)lo=v;if(v>hi)hi=v}
const s=65535/((hi-lo)||1),c=new Uint32Array(65536),k=new Uint16Array(n);for(let i=0;i<n;i++){k[i]=65535-((d[i]-lo)*s|0);c[k[i]]++}
for(let i=1;i<65536;i++)c[i]+=c[i-1];const st=new Uint32Array(65536);st.set(c.subarray(0,65535),1);const o=new Float32Array(n);
for(let i=0;i<n;i++)o[st[k[i]]++]=i;postMessage({o},[o.buffer])}`;

const SPLAT_VS = `precision highp float;precision highp sampler2D;
uniform sampler2D uData;uniform vec2 uFocal;uniform vec2 uView;uniform vec3 uLed;uniform float uLedOn;uniform vec3 uCa,uCb;
in float aIdx;out vec4 vCol;out vec2 vPos;
ivec2 tc(int k){return ivec2(k%2048,k/2048);}
void main(){
  int i=int(aIdx)*3;vec4 t0=texelFetch(uData,tc(i),0),t1=texelFetch(uData,tc(i+1),0),t2=texelFetch(uData,tc(i+2),0);
  vec4 c=modelViewMatrix*vec4(t0.xyz,1.);float z=-c.z;
  if(z<.08){gl_Position=vec4(0,0,2,1);return;}
  vec4 p=projectionMatrix*c;vec2 nd=p.xy/p.w;
  if(abs(nd.x)>1.3||abs(nd.y)>1.3){gl_Position=vec4(0,0,2,1);return;}
  mat3 W=mat3(modelViewMatrix);mat3 V=mat3(t0.w,t1.x,t1.y,t1.x,t1.z,t1.w,t1.y,t1.w,t2.x);mat3 M=W*V*transpose(W);
  vec3 J0=vec3(uFocal.x/z,0.,uFocal.x*c.x/(z*z)),J1=vec3(0.,uFocal.y/z,uFocal.y*c.y/(z*z));
  vec3 m0=M*J0,m1=M*J1;float a=dot(J0,m0)+.3,b=dot(J0,m1),d=dot(J1,m1)+.3;
  float mid=.5*(a+d),r=length(vec2(.5*(a-d),b)),l1=mid+r,l2=max(mid-r,.1);
  vec2 e1=abs(b)<1e-6?(a>=d?vec2(1,0):vec2(0,1)):normalize(vec2(b,l1-a));
  vec2 ax1=min(sqrt(l1),512.)*e1,ax2=min(sqrt(l2),512.)*vec2(e1.y,-e1.x);
  float pk=t2.y,R=floor(pk/65536.),G=floor((pk-R*65536.)/256.),B=pk-R*65536.-G*256.;vec3 col=clamp(vec3(R,G,B)/255.*uCa+uCb,0.,1.);
  if(uLedOn>0.){float mx=max(col.r,max(col.g,col.b)),mn=min(col.r,min(col.g,col.b)),s=(mx-mn)/max(mx,1e-4);
    float red=step(col.g,col.r)*step(col.b,col.r)*smoothstep(.35,.65,s)*smoothstep(.04,.12,mx);
    col=mix(col,mx*uLed,red*uLedOn);}
  vCol=vec4(col,t2.z);vPos=position.xy;
  gl_Position=vec4(nd+(position.x*ax1+position.y*ax2)*2./uView,0.,1.);
}`;
const SPLAT_FS = `precision highp float;in vec4 vCol;in vec2 vPos;out vec4 oCol;
void main(){float A=dot(vPos,vPos);if(A>9.)discard;float a=vCol.a*exp(-.5*A);if(a<.004)discard;oCol=vec4(vCol.rgb*a,a);}`;

function buildSplat(buf, tour) {
  const d = decodeBRS1(buf), count = coarse ? Math.min(d.n, 450000) : d.n; // sul telefono solo gli splat più importanti
  const { t, centers } = splatTexture(d, count);
  // tappe e punti di zoom dalle pose reali delle foto
  (tour.stops || []).forEach((s, i) => { if (STOPS[i]) { STOPS[i].c = s.c; STOPS[i].l = s.l; STOPS[i].fov = s.fov; STOPS[i].cc = s.cc; } });
  // null = oggetto che nessuna foto inquadra: niente punto, meglio che un punto nel posto sbagliato
  (tour.hots || []).forEach((hs, i) => { if (STOPS[i]) STOPS[i].h = STOPS[i].h.filter((h, j) => hs[j] && (h.a = hs[j].a)); });
  if (tour.hide) tour.hide.forEach(i => STOPS[i] && (STOPS[i].h = []));

  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.setClearColor(0x030304, 1);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .05, 200);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-3, -3, 0, 3, -3, 0, 3, 3, 0, -3, 3, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const idx = new THREE.InstancedBufferAttribute(new Float32Array(count).map((_, i) => i), 1); idx.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aIdx', idx); geo.instanceCount = count;
  const uni = { uData: { value: t }, uFocal: { value: new THREE.Vector2() }, uView: { value: new THREE.Vector2() }, uLed: { value: new THREE.Vector3(1, .12, .15) }, uLedOn: { value: 0 }, uCa: { value: new THREE.Vector3(1, 1, 1) }, uCb: { value: new THREE.Vector3() } };
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: uni, vertexShader: SPLAT_VS, fragmentShader: SPLAT_FS, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; S.add(mesh);

  const worker = new Worker(URL.createObjectURL(new Blob([SORT_WORKER], { type: 'text/javascript' })));
  worker.postMessage({ pos: centers });
  let sorting = false, lastSort = new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  worker.onmessage = e => { idx.array.set(e.data.o); idx.needsUpdate = true; sorting = false; };
  const sortIfMoved = () => {
    if (sorting) return;
    const a = cam.matrixWorldInverse.elements, b = lastSort.elements;
    let diff = 0; for (let i = 0; i < 16; i++) diff += Math.abs(a[i] - b[i]);
    if (diff < .002) return;
    lastSort.copy(cam.matrixWorldInverse); sorting = true; worker.postMessage({ m: Array.from(a) });
  };

  let W = 1, Hh = 1, baseFov = 60, maxDpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
  const size = () => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
    R.setPixelRatio(Math.min(maxDpr, Math.sqrt((coarse ? 2.2e6 : 4.2e6) / (W * Hh)))); R.setSize(W, Hh, false);
    cam.aspect = W / Hh; baseFov = cam.aspect < .8 ? 74 : cam.aspect < 1.25 ? 66 : 60; cam.fov = baseFov / zoom; cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas); size();

  // comandi: trascina per guardarti intorno, pizzica o rotella per lo zoom (come nel tour precedente)
  const ptr = new Map(); let pinch0 = 0, zoom0 = 1;
  const pd = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  canvas.addEventListener('pointerdown', e => { if (!touring) return; canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 2) { pinch0 = pd(); zoom0 = zoomT; } hint.style.opacity = 0; });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) { ptr.delete(e.pointerId); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) { const k = e.pointerType === 'touch' ? .006 : .0045; yawT = clamp(yawT + dx * k, -.9, .9); pitchT = clamp(pitchT + dy * k, -.45, .45); }  // oltre, si esce da ciò che le foto hanno visto e diventa sfocato
    else if (ptr.size === 2) zoomT = clamp(zoom0 * pd() / pinch0, 1, 3);
  });
  const up = e => ptr.delete(e.pointerId);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!touring) return; e.preventDefault(); zoomT = clamp(zoomT * Math.exp(-e.deltaY * .0012), 1, 3); }, { passive: false });

  const V = a => new THREE.Vector3(...a), Y = new THREE.Vector3(0, 1, 0);
  const pC = new THREE.CatmullRomCurve3(STOPS.map(s => V(s.c)), false, 'centripetal');
  const lC = new THREE.CatmullRomCurve3(STOPS.map(s => V(s.l)), false, 'centripetal');
  const hero = STOPS[tour.hero ?? 2], P = new THREE.Vector3(), L = new THREE.Vector3(), cpos = V(hero.c), clook = V(hero.l), dv = new THREE.Vector3(), rv = new THREE.Vector3();
  let T = 0;
  // campo visivo della foto della tappa (grandangolo del telefono): dal punto esatto dello scatto il 3D coincide con la foto
  const fovNow = () => {
    const u = touring ? prog : (tour.hero ?? 2), a = Math.floor(u), b = Math.min(N - 1, a + 1), t = u - a;
    const fa = STOPS[a] && STOPS[a].fov, fb = STOPS[b] && STOPS[b].fov;
    if (!fa || !fb) return baseFov;
    const h = (fa + (fb - fa) * t) * Math.PI / 360;
    return clamp(2 * Math.atan(Math.tan(h) / cam.aspect) * 180 / Math.PI, 45, 105);
  };
  // bilanciamento colore della foto della tappa (in addestramento ogni foto ha il suo): c' = a*c + b, sfumato tra le tappe
  const ccNow = () => {
    const u = touring ? prog : (tour.hero ?? 2), a = Math.floor(u), t = u - a, I = [[1, 1, 1], [0, 0, 0]];
    const p = (STOPS[a] && STOPS[a].cc) || I, q = (STOPS[Math.min(N - 1, a + 1)] && STOPS[Math.min(N - 1, a + 1)].cc) || I, m = (k, j) => p[k][j] + (q[k][j] - p[k][j]) * t;
    uni.uCa.value.set(m(0, 0), m(0, 1), m(0, 2)); uni.uCb.value.set(m(1, 0), m(1, 1), m(1, 2));
  };
  // tra una tappa e l'altra niente volo: lo spazio in mezzo nessuno l'ha ripreso e si vedrebbero solo strisce.
  // Si sfuma al nero, si salta nel punto della foto successiva e si riapre.
  let fade = 0;
  const pose = dt => {
    let hold = false, snap = false;
    if (touring) {
      if (tw) {
        tw.t += dt / tw.d;
        if (tw.t >= .5 && !tw.j) { tw.j = true; prog = tw.b; snap = true; yaw = yawT; pitch = pitchT; }
        fade = tw.t < .5 ? ease(tw.t * 2) : 1 - ease(Math.min(1, tw.t * 2 - 1)); hold = !tw.j;
        if (tw.t >= 1) { tw = null; fade = 0; arrived = true; }
      }
      const u = prog / (N - 1); pC.getPoint(u, P); lC.getPoint(u, L);
      detE += (detT - detE) * (1 - Math.exp(-dt * 4.5));
      if (detE > .001) { const e = ease(clamp(detE, 0, 1)); P.lerp(detPos, e); L.lerp(detLook, e); }
    } else { // in apertura: piccola deriva dal punto di vista della foto della batteria
      fade = 0; const s = reduce ? 0 : 1; P.copy(V(hero.c)); L.copy(V(hero.l)); P.x += Math.sin(T * .17) * .12 * s; L.x += Math.sin(T * .11) * .4 * s; L.y += Math.sin(T * .13) * .08 * s;
      snap = cpos.distanceTo(P) > .6; // uscendo dal tour: taglio netto, non volo attraverso la stanza
    }
    canvas.style.opacity = 1 - fade;
    yaw += (yawT - yaw) * (1 - Math.exp(-dt * 12)); pitch += (pitchT - pitch) * (1 - Math.exp(-dt * 12));
    dv.subVectors(L, P); const dist = dv.length(); dv.normalize(); dv.applyAxisAngle(Y, yaw); rv.crossVectors(dv, Y).normalize(); dv.applyAxisAngle(rv, pitch);
    L.copy(P).addScaledVector(dv, dist);
    const k = hold ? 0 : snap ? 1 : 1 - Math.exp(-dt * (touring ? 7 : 3)); cpos.lerp(P, k); clook.lerp(L, k);
    cam.position.copy(cpos); cam.lookAt(clook); cam.updateMatrixWorld();
    zoom += (zoomT - zoom) * (1 - Math.exp(-dt * 10)); const f = fovNow() / zoom; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); }
  };
  const pv = new THREE.Vector3(), card = $('.stopcard');
  const placeHots = () => {
    const show = touring && arrived && detE < .05;
    for (const o of hots) {
      if (!show) { o.b.style.opacity = 0; o.b.style.pointerEvents = 'none'; continue; }
      pv.copy(o.v).applyMatrix4(cam.matrixWorldInverse); const behind = pv.z > -.05;
      pv.copy(o.v).project(cam); let px = pv.x, py = pv.y; if (behind) { px = -px; py = -py; }
      let x = (px + 1) / 2 * W, y = (1 - py) / 2 * Hh;
      const top = W < 700 ? 150 : 80, bot = W < 700 ? 190 : 110;
      if (behind || x < 30 || x > W - 30 || y < top || y > Hh - bot) { const cx = W / 2, cy = (top + Hh - bot) / 2, ang = Math.atan2(y - cy, x - cx); x = clamp(cx + Math.cos(ang) * W, 30, W - 30); y = clamp(cy + Math.sin(ang) * Hh, top, Hh - bot); }
      if (x < card.offsetLeft + card.offsetWidth + 10 && y < card.offsetTop + card.offsetHeight + 10) y = card.offsetTop + card.offsetHeight + 34;
      o.b.classList.toggle('flip', x > W * .62); o.b.style.left = x + 'px'; o.b.style.top = y + 'px'; o.b.style.opacity = 1; o.b.style.pointerEvents = 'auto';
    }
  };

  let visible = true, last = performance.now(), first = true, acc = 0, cnt = 0, warm = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (touring && e[0].intersectionRatio < .3 && performance.now() - enteredAt > 1500) exitTour(); }, { threshold: [0, .3] }).observe($('#tour'));
  const hsl = {};
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    T += dt;
    if (ledT < 1) { ledT = Math.min(1, ledT + dt / .6); led.lerpColors(ledFrom, ledTo, ease(ledT)); }
    ledTo.getHSL(hsl); // rosso = colori veri della ripresa; altri colori = LED ricolorati
    uni.uLedOn.value += ((ledTo.getHex() === LEDS[0] ? 0 : 1) - uni.uLedOn.value) * Math.min(1, dt * 4);
    uni.uLed.value.set(led.r, led.g, led.b).divideScalar(Math.max(led.r, led.g, led.b, 1e-4));
    pose(dt); ccNow(); placeHots(); sortIfMoved();
    const pe = cam.projectionMatrix.elements, bw = R.domElement.width, bh = R.domElement.height;
    uni.uView.value.set(bw, bh); uni.uFocal.value.set(pe[0] * bw / 2, pe[5] * bh / 2);
    R.render(S, cam);
    if (first) { first = false; loader.classList.add('off'); }
    warm += dt; if (warm > 2.5 && maxDpr > 1) { acc += dt; if (++cnt >= 90) { if (acc / cnt > .024) { maxDpr = Math.max(1, maxDpr - .35); size(); } acc = cnt = 0; } }
  };
  requestAnimationFrame(frame);
}
