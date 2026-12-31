// ===== ヤマハ FAZER R AP（産業用無人ヘリコプター）の手続き生成 =====
// 寸法: 公式の図面（ローター径3,115・テールローター径550・全長3,665・全幅770・全高1,078・機体長2,823・ランナー長872 mm）と、
// 同じ図面の側面・正面から読んだ形、公式写真、ヤマハ技報 No.49 のCAD図（内部の並び）。読み取りの控えは docs/reference/2026-12-31-fazerrap-shape.md。
// 座標は mm（x=右・y=地面からの高さ・z=後ろ。マストの軸を z=0 に置く）。fzP() で m に直し、縮尺 FZ_K の入れ物 sg の中に作る。
const fzP = (x, y, z) => V3(x / 1000, y / 1000, z / 1000);
// 側面の塗り分け（側面図の z, y）。上の赤と青の帯の境 U、帯と白の境 L
const FZ_U = [[-800, 566], [-770, 572], [-720, 578], [-680, 596], [-640, 615], [-600, 631], [-560, 648], [-520, 662], [-480, 676], [-440, 688], [-400, 698], [-360, 706], [-320, 713], [-280, 720], [-240, 725], [-200, 730], [-160, 735], [-120, 740], [-80, 745], [0, 752], [80, 756], [160, 760], [240, 763], [320, 764], [400, 762], [440, 758], [480, 753], [520, 747], [560, 741], [610, 733]];
const FZ_L = [[-800, 540], [-770, 545], [-720, 550], [-680, 572], [-640, 594], [-600, 611], [-560, 628], [-520, 643], [-480, 655], [-440, 668], [-400, 678], [-360, 688], [-320, 696], [-280, 703], [-240, 709], [-200, 715], [-160, 720], [-120, 724], [-80, 727], [0, 729], [80, 726], [120, 722], [160, 714], [200, 703], [240, 694], [320, 682], [400, 670], [440, 662], [480, 654], [530, 664], [570, 690], [610, 714]];
function fzCowlArt(flip) {   // 左の側面（flip=false）と右の側面（flip=true）。右は文字だけ裏返して描くと、見る側から正しく読める
  return pd6bCanvas(2048, 640, (g, W, H) => {
    const sans = '-apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif';
    g.fillStyle = '#eceef0'; g.fillRect(0, 0, W, H);
    g.setTransform(W / 1550, 0, 0, -H / 430, 790 * W / 1550, 850 * H / 430);   // ここから mm（z, y）で描く
    const poly = (pts, fill) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = fill; g.fill(); };
    const line = (pts, col, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
    // 前のパネルの下半分はわずかに沈んだ色（稜線の下）
    poly([[-800, 470], [-800, 545], [-646, 566], [-240, 652], [-160, 640], [-205, 460]], '#dfe2e6');
    // 青の帯（上の縁は濃紺へ）
    const gr = g.createLinearGradient(-780, 0, 600, 0); gr.addColorStop(0, '#1657a6'); gr.addColorStop(0.35, '#0f3f86'); gr.addColorStop(0.7, '#1a64b4'); gr.addColorStop(1, '#17579f');
    poly([...FZ_U, ...FZ_L.slice().reverse()], gr);
    poly([[-800, 860], ...FZ_U, [620, 860]], gr);
    // 赤い上面と、赤と青の間の細い白線
    const red = FZ_U.filter(p => p[0] >= -320 && p[0] <= 560).map(([z, y]) => [z, y + 13]);
    poly([[-345, 716], ...red, [545, 760], [545, 860], [-345, 860]], '#c8202c');
    line([[-345, 712], ...FZ_U.filter(p => p[0] >= -320 && p[0] <= 240).map(([z, y]) => [z, y + 9])], '#f2f3f5', 6);
    // 前のパネルの細長い吸気口と縁どり
    line([[-646, 577], [-240, 652]], '#7d96b5', 4); line([[-632, 584], [-300, 645]], '#b9c3cf', 3);
    poly([[-646, 575], [-254, 629], [-324, 598], [-593, 538], [-624, 549]], '#cfd4da');
    poly([[-626, 567], [-390, 611], [-300, 622], [-385, 600], [-558, 545], [-602, 545]], '#0d0f12');
    line([[-600, 540], [-324, 600], [-262, 626]], '#2d6fb8', 5);
    // 三角の小穴・後ろの上のルーバー・後ろの下の青い弧・三角の排気口
    poly([[-107, 684], [-20, 680], [-12, 672], [-45, 654], [-72, 649], [-86, 656]], '#0d0f12');
    poly([[150, 737], [532, 715], [534, 708], [462, 668], [440, 668]], '#0a0b0d');
    for (let k = 0; k < 7; k++) line([[178 + k * 8, 731 - k * 9.6], [528 - k * 11, 709 - k * 6.2]], '#1d4f8f', 3.2);
    { g.beginPath(); g.moveTo(118, 479); g.quadraticCurveTo(300, 560, 588, 569); g.quadraticCurveTo(390, 556, 326, 526); g.quadraticCurveTo(296, 508, 330, 503); g.lineTo(465, 497); g.closePath(); g.fillStyle = '#1a62b2'; g.fill(); }
    line([[84, 468], [180, 520], [340, 558], [500, 575], [640, 576]], '#c6cbd2', 3);
    poly([[487, 484], [619, 556], [553, 480]], '#0d0f12');
    // パネルの合わせ目とねじ
    line([[-44, 733], [160, 700], [555, 610], [640, 560]], '#c3c9d0', 2.4);
    for (const [z, y] of [[-54, 652], [-12, 667], [127, 735], [537, 712], [468, 662], [-103, 738], [-58, 741]]) { g.beginPath(); g.arc(z, y, 4, 0, Math.PI * 2); g.fillStyle = '#5c636c'; g.fill(); }
    // 文字（見る側から読める向きに）
    const text = (s, z, y, h, w, rot, draw) => { g.save(); g.translate(z, y); g.rotate(rot); g.scale(flip ? -1 : 1, -1); draw(g, h, w); g.restore(); };
    text('', -372, 634, 34, 316, 0.143, (c, h, w) => {   // 斜体の「FAZER R」（FAZERは青・Fの上の横棒だけ赤・Rは赤）
      if (flip) c.rotate(0); c.font = `italic 900 ${h}px ${sans}`; c.textBaseline = 'middle';
      const a = c.measureText('FAZER').width, k = (w * 0.76) / a, r = c.measureText('R').width; c.save(); c.translate(-w / 2, 0); c.scale(k, 1); c.fillStyle = '#17579f'; c.textAlign = 'left'; c.fillText('FAZER', 0, 0);
      c.fillStyle = '#c8202c'; c.beginPath(); c.moveTo(5, -h * 0.37); c.lineTo(h * 0.74, -h * 0.37); c.lineTo(h * 0.70, -h * 0.23); c.lineTo(2, -h * 0.23); c.closePath(); c.fill(); c.restore();
      c.save(); c.translate(w * 0.29, 0); c.scale(w * 0.21 / r, 1.18); c.fillStyle = '#c8202c'; c.fillText('R', 0, 0); c.restore(); });
    text('', 52, 776, 27, 126, 0, (c, h, w) => { c.font = `900 ${h}px ${sans}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const k = w / c.measureText('YAMAHA').width; c.scale(k, 1); c.fillStyle = '#f6f6f4'; c.fillText('YAMAHA', 0, 0); });
    text('', -232, 482, 9, 60, 0, (c, h) => { c.font = `700 ${h}px ${sans}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#d9772b'; c.fillText('YACS III', 0, 0); });
  });
}
function fzMaterials(M) {
  const phy = (o) => new THREE.MeshPhysicalMaterial(o), std = (o) => new THREE.MeshStandardMaterial(o);
  const sans = '-apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif';
  const paintOf = (c) => phy({ map: canvasTex(c, { wrap: false }), roughness: 0.3, metalness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.12 });
  const decal = (c) => std({ map: canvasTex(c, { wrap: false }), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const decalT = (c) => std({ map: canvasTex(c, { wrap: false }), roughness: 0.4, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  // テールボディ: 白地に、後ろから前へ細る青と赤の帯（側面の投影で描く。z 560〜1960、y 440〜650）
  const boom = pd6bCanvas(1400, 256, (g, W, H) => { g.fillStyle = '#e9ebee'; g.fillRect(0, 0, W, H); g.setTransform(1, 0, 0, -H / 210, -560, 650 * H / 210);
    const poly = (p, f) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = f; g.fill(); };
    poly([[1960, 575], [1440, 572], [1130, 553], [1440, 530], [1960, 520]], '#17579f'); poly([[1960, 596], [1440, 592], [1180, 566], [1440, 580], [1960, 583]], '#c8202c');
    g.fillStyle = '#b9bec5'; g.fillRect(1500, 440, 3, 210); });
  const mesh2 = pd6bCanvas(256, 256, (g, W, H) => { g.fillStyle = '#7f858c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3e4349'; g.lineWidth = 3; for (let x = -4; x < W + 8; x += 16) { g.beginPath(); for (let y = 0; y <= H; y += 8) g.lineTo(x + ((y / 8) % 2 ? 7 : 0), y); g.stroke(); } });   // ラジエーターのひだ
  const scale = pd6bCanvas(96, 384, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#2c3a4a'; g.lineWidth = 3; g.font = `600 34px ${sans}`; g.textBaseline = 'middle'; [[15, 40], [10, 150], [5, 265]].forEach(([t, y]) => { g.beginPath(); g.moveTo(4, y); g.lineTo(34, y); g.stroke(); g.fillText(t, 42, y); }); for (let y = 40; y < 372; y += 22.5) { g.beginPath(); g.moveTo(4, y); g.lineTo(18, y); g.stroke(); } });
  const leds = pd6bCanvas(128, 256, (g, W, H) => { g.fillStyle = '#0c0f0d'; g.fillRect(0, 0, W, H); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) { const x = 28 + c * 36, y = 26 + r * 29; const q = g.createRadialGradient(x, y, 1, x, y, 12); q.addColorStop(0, '#d6ffe0'); q.addColorStop(0.4, '#25e06a'); q.addColorStop(1, 'rgba(20,120,60,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } });
  const mark = pd6bCanvas(128, 128, (g) => { g.strokeStyle = '#f4f4f2'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 42, 0, 7); g.stroke(); g.fillStyle = '#f4f4f2'; g.beginPath(); g.arc(64, 64, 15, 0, 7); g.fill(); });   // 尾翼の丸い印（位置だけを示す簡略の図）
  const finArt = pd6bCanvas(520, 150, (g, W, H) => { g.fillStyle = '#17579f'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8202c'; g.beginPath(); [[0, 0], [0, 62], [100, 40], [300, 30], [520, 20], [520, 0]].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); g.strokeStyle = '#eef0f2'; g.lineWidth = 3; g.beginPath(); [[0, 62], [100, 40], [300, 30], [520, 20]].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); });
  const reg = pd6bCanvas(512, 96, (g, W, H) => { g.fillStyle = '#17181b'; g.font = `bold 72px "SF Mono", Menlo, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JU 1234 5678', W / 2, H / 2 + 4); });
  const flat = (o) => Object.assign(phy(o), { userData: { flatTint: true } });
  return {
    cowlL: paintOf(fzCowlArt(false)), cowlR: paintOf(fzCowlArt(true)), inner: std({ color: 0x25282c, roughness: 0.85, side: THREE.BackSide }), boom: paintOf(boom), finCover: paintOf(finArt),
    red: phy({ color: 0xc8202c, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12 }), blue: phy({ color: 0x17579f, roughness: 0.28, metalness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
    white: phy({ color: 0xe9ebee, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    black: phy({ color: 0x17191c, roughness: 0.5, metalness: 0.05, clearcoat: 0.25, clearcoatRoughness: 0.5 }), rubber: std({ color: 0x101113, roughness: 0.85 }),
    blade: flat({ color: 0xffffff, vertexColors: true, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }), paddle: flat({ color: 0x17191c, roughness: 0.45, clearcoat: 0.3, side: THREE.DoubleSide }),
    gold: std({ color: 0xb8842b, metalness: 0.85, roughness: 0.34 }), titan: phy({ color: 0x9a9084, metalness: 0.88, roughness: 0.44, iridescence: 0.06, iridescenceIOR: 1.5 }), pipe: std({ color: 0x5b5a5e, metalness: 0.85, roughness: 0.38 }),
    cast: std({ color: 0xa4a8ad, metalness: 0.75, roughness: 0.42 }), castDark: std({ color: 0x6e7379, metalness: 0.7, roughness: 0.45 }), silver: std({ color: 0xc4c8cc, metalness: 0.9, roughness: 0.28 }),
    core: std({ map: canvasTex(mesh2, { repeat: [3, 5] }), metalness: 0.5, roughness: 0.55 }),
    tank: phy({ color: 0xf1f3ee, roughness: 0.42, transparent: true, opacity: 0.62, depthWrite: false, clearcoat: 0.4, clearcoatRoughness: 0.3 }), liquid: phy({ color: 0xcfe3d2, roughness: 0.2, transparent: true, opacity: 0.6, depthWrite: false }), grain: std({ color: 0xb9a37a, roughness: 0.95 }),
    fuelTank: phy({ color: 0x7c7a74, roughness: 0.5, clearcoat: 0.2 }), fuel: phy({ color: 0xe0a531, roughness: 0.15, transparent: true, opacity: 0.8 }), hose: phy({ color: 0xe8ecef, roughness: 0.35, transparent: true, opacity: 0.85 }),
    green: phy({ color: 0x0f9d58, roughness: 0.45 }), yellow: phy({ color: 0xf2c012, roughness: 0.45 }),
    lampR: std({ color: 0x5a1114, roughness: 0.25, emissive: 0xff2a20, emissiveIntensity: 0 }), lampY: std({ color: 0x5c4a10, roughness: 0.25, emissive: 0xffc21a, emissiveIntensity: 0 }), lampB: std({ color: 0x14264f, roughness: 0.25, emissive: 0x2a74ff, emissiveIntensity: 0 }),
    ledPanel: std({ map: canvasTex(leds, { wrap: false }), roughness: 0.3, emissive: 0xffffff, emissiveMap: canvasTex(leds, { wrap: false }), emissiveIntensity: 0.25 }),
    scale: decalT(scale), mark: decalT(mark), regLabel: decalT(reg), caution: decal(pd6bCanvas(256, 128, (g, W, H) => { g.fillStyle = '#f3f3f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8792b'; g.fillRect(0, 0, 34, H); g.fillStyle = '#6b7280'; for (let k = 0; k < 4; k++) g.fillRect(48, 20 + k * 26, k === 3 ? 110 : 188, 11); })),
    wave: new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide }), waveDown: new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide }),
  };
}

function buildFazer(M) {
  const K = FZ_K, P = fzP, mm = (v) => v / 1000;
  const root = new THREE.Group(); root.name = 'drone';
  const sg = new THREE.Group(); sg.name = 'fazer'; const KF = 1.033; sg.scale.set(K, K * KF, K * KF); sg.position.y = -0.158; root.add(sg);   // y=0 が地面
  // KF: 側面図の形は「ローター3,115」を物差しに読んだが、図のローターは約3%長く描かれている。ランナー長872・機体長2,823・全高1,078・テール550 で割り戻した倍率（ローターの径は公称値のまま）
  const parts = [], pick = [], wires = [], motors = [];
  const X = fzMaterials(M), G = motorGeometries(), idxCount = {};
  function reg(obj, key, explode, opts = {}) {   // 分解の量は見た目の m（縮尺前）で書く
    const idx = (idxCount[key] = (idxCount[key] || 0) + 1) - 1;
    const p = { key, idx, obj, home: obj.position.clone(), homeQuat: obj.quaternion.clone(), explode: explode.clone().divideScalar(K), meshes: [], coarse: !!opts.coarse, label: opts.label || null, hidden: false, anim: null };
    obj.userData.part = p;
    obj.traverse(m => { if (m.isMesh && !m.userData.noPart) { p.meshes.push(m); if (!m.userData.fine) m.userData.fine = p; if (opts.coarse) m.userData.coarse = p; if (!m.userData.noPick) pick.push(m); } });
    parts.push(p); return p;
  }
  const noPart = (o) => { o.traverse(c => { c.userData.noPart = true; c.userData.noPick = true; c.userData.noAO = true; c.castShadow = false; }); return o; };
  const grp = () => new THREE.Group();
  const atP = (o, x, y, z) => { o.position.copy(P(x, y, z)); return o; };
  const box = (w, h, d, r, mat, x, y, z) => atP(mesh(rboxGeo(mm(w), mm(h), mm(d), mm(r)), mat), x, y, z);
  const cyl = (rt, rb, h, seg, mat, x, y, z, ax) => { const g = cylGeo(mm(rt), mm(rb), mm(h), seg); if (ax === 'x') g.rotateZ(Math.PI / 2); else if (ax === 'z') g.rotateX(Math.PI / 2); return atP(mesh(g, mat), x, y, z); };
  const tube = (pts, r, mat, seg = 40, rad = 10) => mesh(tubeGeo(pts.map(p => P(...p)), mm(r), seg, rad), mat);
  const rod = (a, b, r, mat, seg = 10) => tubeBetween(P(...a), P(...b), mm(r), mat, seg);
  const plane = (w, h, mat) => { const m = mesh(new THREE.PlaneGeometry(mm(w), mm(h)), mat, { cast: false }); m.userData.noPick = true; return m; };
  // 輪を順につないだ立体（mm）。面の向きは体積の符号で自動でそろえる
  function solid(rings, capA = true, capB = true) {
    const n = rings[0].length, pos = [], idx = []; for (const r of rings) for (const p of r) pos.push(p[0], p[1], p[2]);
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
    const cap = (k, rev) => { const r = rings[k], c = [0, 0, 0]; r.forEach(p => p.forEach((v, i) => c[i] += v / n)); const base = pos.length / 3; pos.push(...c); for (const p of r) pos.push(...p); for (let j = 0; j < n; j++) { const a = base + 1 + j, b = base + 1 + (j + 1) % n; if (rev) idx.push(base, b, a); else idx.push(base, a, b); } };
    if (capA) cap(0, true); if (capB) cap(rings.length - 1, false);
    let vol = 0; for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3]; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
    if (vol < 0) for (let t = 0; t < idx.length; t += 3) { const q = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = q; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const toM = (g) => g.scale(0.001, 0.001, 0.001);
  const crs = (S, u) => { const n = S.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(u))), t = u - i, p0 = S[Math.max(0, i - 1)], p1 = S[i], p2 = S[i + 1], p3 = S[Math.min(n, i + 2)];
    return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)); };
  const superE = (n, e, f) => { const r = []; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); r.push(f(Math.sign(c) * Math.abs(c) ** (2 / e), Math.sign(s) * Math.abs(s) ** (2 / e))); } return r; };
  // z に沿う胴（[z, 半幅, 上, 下]）と、y に沿うつぼ（[y, 半幅x, 半幅z]）
  const podZ = (S, e = 2.4, sub = 5, n = 40) => { const R = [], N = (S.length - 1) * sub; for (let k = 0; k <= N; k++) { const [z, w, t, b] = crs(S, k / sub); R.push(superE(n, e, (c, s) => [c * w, (t + b) / 2 + s * (t - b) / 2, z])); } return solid(R); };
  const podY = (S, e = 2.8, sub = 5, n = 40) => { const R = [], N = (S.length - 1) * sub; for (let k = 0; k <= N; k++) { const [y, hx, hz] = crs(S, k / sub); R.push(superE(n, e, (c, s) => [c * hx, y, s * hz])); } return solid(R); };
  const slab = (pts, t, r = 0, holes = []) => {   // 側面図の (z, y) の輪郭を x の向きに厚み t で起こす
    const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(mm(-z), mm(y)))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(([z, y]) => new THREE.Vector2(mm(-z), mm(y)))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: mm(t) - 2 * mm(r), bevelEnabled: r > 0, bevelSize: mm(r), bevelThickness: mm(r), bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -(mm(t) - 2 * mm(r)) / 2); g.rotateY(Math.PI / 2); return g; };   /* (−z, y, 0) → 面が ±x を向く */

  // ---------- カウル（左右の半分ずつ。前のパネルの折れ線と、タンクが収まる段つき） ----------
  // 1列 = 上の中心 P0 / 肩 P1 / いちばん張り出した稜線 P2 / 下の角 P3 / 下の縁 P4（x は右半分）
  const CW = [
    [[0, 560, -766], [64, 558, -764], [104, 549, -752], [100, 505, -736], [78, 473, -715]],
    [[0, 587, -690], [102, 579, -690], [152, 556, -688], [142, 494, -690], [112, 471, -690]],
    [[0, 646, -540], [142, 632, -535], [208, 590, -525], [194, 489, -525], [160, 468, -525]],
    [[0, 703, -360], [168, 690, -360], [258, 630, -345], [236, 489, -350], [195, 467, -350]],
    [[0, 756, -225], [178, 737, -232], [292, 658, -176], [255, 497, -212], [208, 462, -222]],
    [[0, 768, -186], [176, 745, -206], [286, 655, -156], [250, 497, -192], [206, 452, -204]],
    [[0, 784, -140], [168, 754, -160], [232, 652, -112], [225, 500, -158], [192, 445, -165]],
    [[0, 797, -70], [152, 764, -70], [224, 655, -60], [221, 502, -70], [188, 442, -70]],
    [[0, 814, 95], [140, 772, 95], [218, 662, 95], [214, 505, 95], [180, 445, 95]],
    [[0, 800, 150], [134, 766, 160], [212, 658, 160], [208, 506, 160], [177, 447, 160]],
    [[0, 774, 250], [124, 752, 255], [200, 650, 255], [198, 508, 255], [168, 451, 255]],
    [[0, 756, 400], [104, 732, 405], [168, 640, 400], [172, 520, 395], [142, 455, 385]],
    [[0, 726, 580], [74, 706, 582], [118, 620, 560], [128, 540, 530], [104, 460, 470]],
    [[0, 720, 596], [68, 699, 596], [112, 616, 578], [122, 538, 546], [99, 459, 484]],
    [[0, 676, 602], [60, 662, 606], [98, 606, 604], [110, 532, 572], [90, 458, 510]],
    [[0, 634, 732], [54, 621, 728], [80, 570, 692], [80, 505, 628], [54, 460, 572]],
  ];
  const TW = [1, 0.62, 0.30, 0.45, 1];   // 列ごとの丸み（小さいほど角が立つ）
  const cowlGeo = (sx) => {
    const nj = [8, 9, 9, 6], sub = 9, rows = [], NR = (CW.length - 1) * sub;
    for (let k = 0; k <= NR; k++) { const C = CW[0].map((_, c) => crs(CW.map(r => r[c]), k / sub)), row = [];
      const at0 = (i) => i < 0 ? [-C[1][0], C[1][1], C[1][2]] : C[Math.min(4, i)];
      for (let s = 0; s < 4; s++) for (let j = 0; j < nj[s]; j++) { const t = j / nj[s], t2 = t * t, t3 = t2 * t, a = C[s], b = C[s + 1], pa = at0(s - 1), pb = at0(s + 2);
        const h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = -2 * t3 + 3 * t2, h4 = t3 - t2;
        row.push(a.map((v, i) => { const ma = (b[i] - pa[i]) / 2 * TW[s] + (b[i] - a[i]) * (1 - TW[s]), mb = (pb[i] - a[i]) / 2 * TW[s + 1] + (b[i] - a[i]) * (1 - TW[s + 1]); return h1 * v + h2 * ma + h3 * b[i] + h4 * mb; })); }
      row.push(C[4].slice()); rows.push(row); }
    const n = rows[0].length, pos = [], uv = [], idx = [];
    for (const r of rows) for (const p of r) { pos.push(sx * p[0], p[1], p[2]); uv.push((p[2] + 790) / 1550, (p[1] - 420) / 430); }
    const hole = (x, z) => (z > -652 && z < -196 && Math.abs(x) < 104 + (z + 652) * 0.035) || Math.hypot(x, z) < 74;   // 吸気グリルとマストの開口（縁は別の部品が覆う）
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1;
      for (const t of [[a, b, c], [b, d, c]]) { let mx = 0, mz = 0; for (const v of t) { mx += pos[v * 3] / 3; mz += pos[v * 3 + 2] / 3; } if (hole(mx, mz) && j < nj[0] + 2) continue; if (sx > 0) idx.push(t[0], t[2], t[1]); else idx.push(t[0], t[1], t[2]); } }
    { const c = pos.length / 3; pos.push(0, 520, -768); uv.push(22 / 1550, 0.20); for (let j = 0; j < n - 1; j++) { if (sx > 0) idx.push(c, j, j + 1); else idx.push(c, j + 1, j); } idx.push(...(sx > 0 ? [c, n - 1, pos.length / 3] : [c, pos.length / 3, n - 1])); pos.push(0, 473, -722); uv.push(68 / 1550, 53 / 430); }   // 機首の前の面
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    { const nr = g.attributes.normal, seam = (v) => { nr.setX(v, 0); const l = Math.hypot(nr.getY(v), nr.getZ(v)) || 1; nr.setY(v, nr.getY(v) / l); nr.setZ(v, nr.getZ(v) / l); }; for (let i = 0; i < rows.length; i++) seam(i * n); }   // 左右の合わせ目で陰がつながるように
    return toM(g); };
  const cowls = [];
  for (const sx of [-1, 1]) { const c = grp(), g = cowlGeo(sx); c.add(mesh(g, sx < 0 ? X.cowlL : X.cowlR)); const inn = mesh(g, X.inner, { cast: false }); inn.userData.noPick = true; c.add(inn);
    for (const [z, y] of [[143, 806], [290, 770], [545, 736]]) c.add(cyl(9, 11, 9, 14, X.black, sx * 34, y, z));   // 黒いつまみねじ
    c.add(cyl(8, 10, 8, 14, X.black, sx * 60, 792, -118)); c.add(cyl(6, 6, 20, 12, X.black, sx * 14, 522, -772, 'z'));
    sg.add(c); cowls.push(reg(c, 'cowl', V3(sx * 0.17, 0.02, 0), { label: sx < 0 ? P(-215, 640, 60) : null })); }

  // ---------- 吸気グリル（黒い枠・縦の桟・後ろの庇）と、前の立ち上がったフラップ ----------
  const grille = grp();
  { const top = (z) => { const T = [[-660, 604], [-600, 636], [-500, 676], [-400, 712], [-376, 724], [-300, 775], [-247, 806], [-176, 792]]; for (let i = 0; i < T.length - 1; i++) if (z <= T[i + 1][0]) { const t = (z - T[i][0]) / (T[i + 1][0] - T[i][0]); return lerp(T[i][1], T[i + 1][1], clamp(t, 0, 1)); } return 792; };
    const wAt = (z) => 112 + (z + 655) * 0.035;
    for (const sx of [1, -1]) { const R = []; for (let k = 0; k <= 24; k++) { const z = lerp(-662, -190, k / 24), w = sx * wAt(z), t = top(z) - (z > -330 ? (z + 330) * 0.10 : 0), b = lerp(566, 722, clamp((z + 660) / 440, 0, 1)); R.push([[w + sx * 9, b, z], [w + sx * 7, t - 6, z], [w - sx * 2, t + 2, z], [w - sx * 12, t - 5, z], [w - sx * 14, b - 34, z]]); } grille.add(mesh(toM(solid(R)), X.black)); }
    { const R = []; for (let k = 0; k <= 10; k++) { const z = lerp(-318, -168, k / 10), T = top(z), w = wAt(z) + 4 - Math.max(0, z + 250) * 0.08; const r = []; for (let j = 0; j <= 16; j++) { const a = j / 16 * 2 - 1; r.push([a * w, T + 3 - 26 * Math.abs(a) ** 3.2, z]); } for (let j = 16; j >= 0; j--) { const a = j / 16 * 2 - 1; r.push([a * (w - 6), T - 4 - 26 * Math.abs(a) ** 3.2, z]); } R.push(r); } grille.add(mesh(toM(solid(R)), X.black)); }   // 庇
    grille.add(box(196, 62, 5, 2, X.rubber, 0, 742, -196)); for (const x of [-62, 0, 62]) grille.add(box(7, 70, 96, 2, X.black, x, 744, -246));   // 庇の奥の口と仕切り
    for (let k = 0; k < 6; k++) { const x = (k - 2.5) * 36; const g = box(6, 24, 372, 2, X.black, x, 640, -478); g.rotation.x = -Math.atan2(128, 350); grille.add(g); }
    grille.add(box(214, 10, 16, 3, X.black, 0, 592, -660)); { const r = box(206, 8, 20, 3, X.black, 0, 700, -326); grille.add(r); }
    { const R = []; for (let k = 0; k <= 12; k++) { const t = k / 12, z = lerp(-646, -774, t), y = lerp(604, 690, t ** 0.85), w = lerp(100, 121, t), r = []; for (let j = 0; j <= 14; j++) { const a = j / 14 * 2 - 1; r.push([a * w, y + 15 * a * a * (0.4 + t), z + 14 * a * a * t]); } for (let j = 14; j >= 0; j--) { const a = j / 14 * 2 - 1; r.push([a * (w - 2), y - 7 + 15 * a * a * (0.4 + t), z + 5 + 14 * a * a * t]); } R.push(r); } grille.add(mesh(toM(solid(R)), X.black)); }   // フラップ
    for (const sx of [1, -1]) grille.add(at(mesh(slab([[-690, 588], [-762, 684], [-640, 612], [-628, 598]], 5), X.black), sx * mm(108), 0, 0)); }
  { const ring = lathe([[96, 778], [94, 800], [86, 811], [72, 818], [62, 818], [57, 812], [57, 780]].map(([r, y]) => [mm(r), mm(y)]), 56); grille.add(mesh(ring, X.black)); }   // マストの穴のゴムの縁
  sg.add(grille); const grillePart = reg(grille, 'grille', V3(0, 0.05, -0.17), { label: P(0, 704, -430) });
  const radiator = grp(); { const g = grp(); g.add(box(212, 34, 330, 6, X.core, 0, 0, 0)); g.add(box(222, 40, 16, 5, X.cast, 0, 0, -172)); g.add(box(222, 40, 16, 5, X.cast, 0, 0, 172)); atP(g, 0, 596, -512); g.rotation.x = -Math.atan2(128, 350); radiator.add(g);
    radiator.add(tube([[50, 520, -650], [80, 470, -640], [95, 440, -560], [90, 452, -470], [84, 470, -400]], 13, X.rubber)); radiator.add(tube([[-70, 648, -340], [-88, 660, -300], [-92, 640, -262]], 12, X.rubber)); }
  sg.add(radiator); reg(radiator, 'radiator', V3(0, 0.10, -0.14), { label: P(60, 560, -560) });

  // ---------- エンジン（水平対向2気筒。クランク軸は前後、シリンダーは左右へ寝る） ----------
  const engine = grp(); atP(engine, 0, 520, -290);
  const cover = grp(); { const S = [[-112, 62, 86, -92], [-100, 84, 104, -112], [-40, 94, 112, -120], [50, 92, 110, -118], [104, 84, 96, -104], [116, 60, 74, -84]]; cover.add(mesh(toM(podZ(S, 2.9)), X.cast)); cover.add(cyl(52, 58, 20, 36, X.castDark, 8, 22, -118, 'z')); cover.add(cyl(24, 24, 8, 24, X.silver, 8, 22, -131, 'z')); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; cover.add(cyl(5, 5, 8, 8, X.silver, 8 + 66 * Math.cos(a), 22 + 66 * Math.sin(a), -112, 'z')); } cover.add(cyl(20, 20, 26, 24, X.castDark, 58, -72, -100, 'z')); }
  const barrels = grp();
  for (const sx of [1, -1]) { const g = lathe([[33, 0], [50, 0], [52, 10], [52, 66], [60, 68], [60, 78], [33, 78], [33, 0]].map(([r, y]) => [mm(r), mm(y)]), 40); g.rotateZ(-sx * Math.PI / 2); g.translate(sx * mm(82), 0, mm(10)); barrels.add(mesh(g, X.cast));
    barrels.add(box(26, 118, 128, 14, X.cast, sx * 173, 0, 10)); barrels.add(box(22, 92, 104, 18, X.castDark, sx * 193, 0, 10)); for (const [y, z] of [[36, 42], [-36, 42], [36, -42], [-36, -42]]) barrels.add(cyl(5, 5, 6, 8, X.silver, sx * 206, y, z + 10, 'x')); }
  engine.add(cover); engine.add(barrels);
  const crank = grp(); atP(crank, 0, 0, 10); { crank.add(cyl(13, 13, 196, 20, X.silver, 0, 0, 0, 'z')); for (const s of [1, -1]) { crank.add(cyl(11, 11, 24, 16, M.steel, s * 27, 0, s * 13, 'z')); for (const dz of [-16, 16]) crank.add(box(70, 34, 8, 6, X.castDark, s * 8, 0, s * 13 + dz)); } }
  engine.add(crank); reg(crank, 'crank', V3(0, 0, 0));
  const pistons = [1, -1].map(s => { const g = grp(); g.add(cyl(32.4, 32.4, 34, 36, X.silver, 0, 0, 0, 'x')); for (const dx of [6, 11]) g.add(cyl(32.8, 32.8, 1.6, 36, X.castDark, s * dx, 0, 0, 'x')); atP(g, s * 118, 0, 10 + s * 13); const rodM = mesh(rboxGeo(mm(92), mm(11), mm(9), mm(3)), M.steel); engine.add(rodM); engine.add(g); return { g, rod: rodM, s }; });
  for (const p of pistons) { const w = grp(); engine.remove(p.g); engine.remove(p.rod); w.add(p.g); w.add(p.rod); engine.add(w); p.w = w; reg(w, 'piston', V3(p.s * 0.07, 0, 0)); }
  const setCrank = (a) => { crank.rotation.z = a; for (const p of pistons) { const cx = p.s * 27 * Math.cos(a), cy = p.s * 27 * Math.sin(a), px = cx + p.s * Math.sqrt(92 * 92 - cy * cy); p.g.position.x = mm(px); p.rod.position.set(mm((cx + px) / 2), mm(cy / 2), mm(10 + p.s * 13)); p.rod.rotation.z = Math.atan2(-cy, px - cx); } };
  setCrank(0.6);
  reg(barrels, 'cylinder', V3(0, 0, 0), { label: P(-195, 30, 0) });
  sg.add(engine); const enginePart = reg(engine, 'engine', V3(0, -0.02, -0.16), { coarse: true, label: P(0, 40, -120) });
  // 切って見るとき: 前半分を落として、前の右上から見る
  const cutArm = grp(); cutArm.rotation.y = Math.PI / 2; engine.add(cutArm); const cutAt = grp(); atP(cutAt, 0, 0, 10); engine.add(cutAt);

  // 排気管とマフラー（チタン）
  const muf = grp();
  { const g = lathe([[0, -130], [44, -130], [57, -122], [59, -112], [59, 112], [57, 122], [44, 130], [0, 130]].map(([r, y]) => [mm(r), mm(y)]), 40); g.rotateZ(Math.PI / 2); muf.add(atP(mesh(g, X.titan), 0, 291, -271)); for (const x of [-116, 116]) muf.add(atP(mesh(new THREE.TorusGeometry(mm(59), mm(2.2), 8, 40).rotateY(Math.PI / 2), X.pipe), x, 291, -271));
    for (const sx of [1, -1]) muf.add(tube([[sx * 176, 492, -345], [sx * 184, 470, -362], [sx * 184, 400, -345], [sx * 180, 330, -300], [sx * 168, 296, -276], [sx * 126, 291, -271]], 14, X.pipe));
    muf.add(cyl(12, 12, 52, 20, X.pipe, 150, 262, -262, 'x')); }
  sg.add(muf); reg(muf, 'muffler', V3(0, -0.04, -0.20), { label: P(0, 352, -271) });
  // 両脇の保護板（窓あき）
  const guards = grp(); for (const sx of [1, -1]) guards.add(at(mesh(slab([[-376, 412], [-262, 404], [-222, 262], [-230, 252], [-296, 256], [-308, 268], [-380, 402]], 10, 2, [[[-334, 384], [-300, 386], [-250, 290], [-262, 278], [-282, 282]]]), X.black), sx * mm(208), 0, 0));

  // ---------- 吸気箱・ミッション・燃料タンク・操作パネル ----------
  const air = grp(); air.add(box(150, 150, 104, 18, X.black, 0, 676, -118)); air.add(tube([[0, 640, -160], [0, 610, -190], [30, 590, -215]], 24, X.rubber, 20, 16)); air.add(cyl(30, 30, 8, 24, X.castDark, -78, 690, -118, 'x')); sg.add(air); reg(air, 'airbox', V3(0, 0.30, -0.03), { label: P(0, 752, -118) });
  const trans = grp(); { trans.add(mesh(toM(podZ([[-60, 60, 560, 478], [-44, 72, 596, 462], [40, 72, 596, 462], [74, 52, 580, 480]], 3)), X.castDark)); trans.add(cyl(40, 48, 168, 32, X.cast, 0, 676, 0)); for (let k = 0; k < 6; k++) trans.add(cyl(52, 52, 5, 32, X.castDark, 0, 606 + k * 14, 0)); trans.add(cyl(20, 20, 124, 20, X.pipe, 0, 540, -112, 'z')); }
  sg.add(trans); reg(trans, 'transmission', V3(0, 0, 0), { label: P(52, 640, 0) });
  const tankF = grp(); atP(tankF, 0, 670, 218);
  { const S = [[-104, 34, 40, -46], [-92, 72, 70, -76], [-50, 92, 94, -100], [12, 96, 100, -104], [62, 88, 72, -98], [88, 60, 40, -72], [94, 30, 14, -44]]; tankF.add(mesh(toM(podZ(S, 3)), X.fuelTank)); const S2 = S.map(([z, w, t, b]) => [z * 0.95, w * 0.95, Math.min(t * 0.95, 22), b * 0.95]); tankF.add(mesh(toM(podZ(S2, 3)), X.fuel)); }
  sg.add(tankF); const capF = grp(); { const g = lathe([[0, 0], [38, 0], [38, 4], [36, 6], [36, 26], [33, 30], [12, 30], [11, 44], [0, 44]].map(([r, y]) => [mm(r), mm(y)]), 36); capF.add(mesh(g, X.black)); for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; capF.add(cyl(2, 2, 18, 6, X.black, 36.5 * Math.cos(a), 16, 36.5 * Math.sin(a))); } atP(capF, 0, 778, 224); }
  sg.add(capF); reg(capF, 'fuelCap', V3(0, 0.12, 0.02), { label: P(0, 46, 0) });
  const fuelPart = reg(tankF, 'fuelTank', V3(0, 0.06, 0.02), { label: P(98, 0, 0) });
  const panel = grp(); { const g = grp(); g.add(box(92, 14, 74, 4, X.black, 0, 0, 0)); g.add(cyl(11, 13, 24, 20, X.red, -24, 16, 8)); g.add(cyl(8, 8, 16, 16, X.silver, 18, 14, 10)); g.add(box(24, 4, 12, 2, M.ledBlue, 14, 8, -20)); atP(g, 0, 766, 364); g.rotation.x = 0.10; panel.add(g); }
  sg.add(panel); reg(panel, 'panel', V3(0, 0.12, 0.05), { label: P(0, 790, 364) });

  // ---------- フレーム（レール・縦の金具・黒い箱・斜めの突っ張り） ----------
  const frame = grp();
  { for (const sx of [1, -1]) { frame.add(box(18, 20, 562, 4, X.silver, sx * 112, 401, 48)); frame.add(box(14, 12, 470, 3, X.silver, sx * 108, 330, 66));
      for (const z of [-162, 30, 293]) { frame.add(box(8, 142, 26, 3, X.silver, sx * 121, 362, z)); for (const y of [420, 398, 372, 340, 310]) frame.add(cyl(4, 4, 6, 8, M.steelBlack, sx * 127, y, z, 'x')); }
      frame.add(box(6, 62, 448, 2, X.black, sx * 104, 364, 66)); for (const [a, b] of [[[-150, 398], [-60, 470]], [[300, 318], [292, 660]], [[292, 650], [452, 452]], [[120, 440], [286, 560]]]) frame.add(rod([sx * 96, a[1], a[0]], [sx * 88, b[1], b[0]], 6, X.silver));
      frame.add(rod([sx * 74, 367, -532], [sx * 74, 367, -170], 8, X.silver)); }
    frame.add(box(208, 6, 470, 2, X.black, 0, 326, 66)); frame.add(box(200, 60, 5, 2, X.black, 0, 364, -160)); for (let k = 0; k < 7; k++) frame.add(box(16, 7, 88 - (k === 0 || k === 6 ? 26 : 0), 1.5, M.aluDark, -130, 314 + k * 12, -59)); frame.add(box(12, 60, 80, 3, M.aluDark, -120, 350, -58));   // 左側の冷却フィンのついた箱
    frame.add(box(180, 14, 20, 3, X.silver, 0, 470, 452)); frame.add(box(150, 90, 8, 3, X.black, 0, 500, 470));
    // 載っている物を支える金具（技報のCAD図の並びから。形は簡略）: テールボディの受け・エンジンとミッションの架・小さな箱の台・操作パネルの腕・リモートIDの台
    for (const sx of [1, -1]) { frame.add(at(mesh(slab([[446, 446], [446, 520], [540, 596], [612, 604], [612, 512], [552, 486]], 6), X.black), sx * mm(58), 0, 0));
      frame.add(box(14, 60, 40, 3, X.silver, sx * 74, 396, -300)); frame.add(rod([sx * 112, 405, -222], [sx * 78, 446, -250], 7, X.silver)); frame.add(box(12, 66, 24, 2, X.silver, sx * 58, 440, 8)); frame.add(rod([sx * 112, 408, 8], [sx * 56, 412, 8], 6, X.silver));
      for (const z of [180, 244]) frame.add(box(6, 50, 14, 1, X.silver, sx * 92, 432, z)); frame.add(box(6, 44, 14, 1, X.silver, sx * 94, 428, 320)); frame.add(rod([sx * 88, 650, 294], [sx * 38, 760, 352], 5, X.black)); }
    for (const z of [180, 244]) frame.add(box(190, 6, 16, 1, X.silver, 0, 452, z)); frame.add(box(194, 6, 66, 1, X.silver, 0, 446, 336)); frame.add(box(70, 20, 50, 2, X.black, 0, 336, -92)); frame.add(box(130, 12, 180, 2, X.black, 0, 334, 172));
    frame.add(box(40, 5, 150, 1, X.black, 40, 629, 512)); frame.add(box(30, 26, 20, 2, X.black, 34, 616, 578)); }
  sg.add(frame); reg(frame, 'frame', V3(0, 0, 0), { label: P(120, 400, 180) });
  sg.add(guards); reg(guards, 'guard', V3(0, -0.02, -0.10), { label: P(-210, 330, -300) });
  const cbox = grp(); cbox.add(box(178, 52, 230, 6, M.aluDark, 0, 364, 172)); cbox.add(box(150, 4, 190, 2, X.black, 0, 391, 172)); for (const x of [-60, -20, 20, 60]) cbox.add(box(26, 18, 14, 3, M.connector, x, 364, 52)); sg.add(cbox); reg(cbox, 'controlBox', V3(0, -0.06, 0.02), { label: P(0, 338, 172) });
  const ecu = grp(); ecu.add(box(104, 40, 78, 6, M.aluDark, 0, 364, -92)); ecu.add(box(60, 16, 14, 3, M.connector, 0, 364, -48)); sg.add(ecu); reg(ecu, 'ecu', V3(0, -0.06, -0.04), { label: P(0, 344, -92) });
  const sctl = grp(); sctl.add(box(150, 40, 112, 6, M.aluBrushDark, 0, 474, 212)); for (const x of [-48, -16, 16, 48]) sctl.add(box(22, 14, 12, 2, M.connector, x, 474, 272)); sg.add(sctl); reg(sctl, 'servoCtrl', V3(0, 0.02, 0.14), { label: P(0, 495, 212) });
  const startBat = grp(); startBat.add(box(96, 68, 74, 5, X.black, 0, 482, 336)); startBat.add(box(90, 18, 1.5, 0.5, X.caution, 0, 484, 374)); startBat.add(cyl(6, 6, 10, 12, X.gold, -30, 520, 336)); startBat.add(cyl(6, 6, 10, 12, X.silver, 30, 520, 336)); sg.add(startBat); reg(startBat, 'startBat', V3(0, 0.14, 0.12), { label: P(0, 518, 336) });

  // ---------- 降着装置: リーフ（板ばね）2組・ランナー・前輪 ----------
  const leafPath = [[0, 327], [90, 324], [165, 304], [240, 258], [298, 194], [332, 126], [350, 66], [361, 14]];
  const legs = [];
  for (const z0 of [-162, 293]) { const L = grp(), R = [], T = 9, N = 44, full = [...leafPath.slice(1).reverse().map(([x, y]) => [-x, y]), ...leafPath].map(([x, y]) => V3(x, y, 0)), c = new THREE.CatmullRomCurve3(full);
    for (let k = 0; k <= N; k++) { const p = c.getPointAt(k / N), t = c.getTangentAt(k / N), nx = -t.y, ny = t.x; const q = [[1, -14], [1, 14], [-1, 14], [-1, -14]].map(([s, w]) => [p.x + s * nx * T / 2, p.y + s * ny * T / 2, z0 + w]); R.push(q.flatMap(c => [c, c.slice()])); }   /* 角を二重にして、長さの向きはなめらか・角ははっきり見せる */
   
    const g = toM(solid(R)); g.computeVertexNormals(); L.add(mesh(g, X.black)); for (const sx of [1, -1]) { L.add(box(16, 30, 34, 3, X.silver, sx * 345, 124, z0)); L.add(box(14, 38, 32, 3, X.silver, sx * 366, 24, z0)); }
    sg.add(L); reg(L, 'leaf', V3(0, 0, z0 > 0 ? 0.05 : -0.05), { label: z0 > 0 ? P(-262, 246, z0) : null }); legs.push(L); }
  for (const sx of [1, -1]) { const s = grp(), xAt = (y) => sx * lerp(374, 357, (y - 10) / 116), pts = [[126, -176], [126, -262], [122, -290], [100, -308], [74, -308], [46, -297], [25, -277], [13, -252], [10.5, -222], [10.5, 80], [10.5, 380], [15, 405], [29, 423], [52, 431], [80, 426], [107, 412], [122, 394], [126, 370], [126, 300]];
    s.add(tube(pts.map(([y, z]) => [xAt(y), y, z]), 10.5, X.gold, 150, 14)); s.add(at(mesh(slab([[-300, 92], [-306, 46], [-352, 52], [-370, 62], [-352, 74]], 5), X.gold), xAt(62) / 1000, 0, 0)); sg.add(s); reg(s, 'skid', V3(sx * 0.07, 0, 0), { label: sx < 0 ? P(xAt(20), 24, 120) : null }); }
  for (const sx of [1, -1]) { const w = grp(); atP(w, sx * 379, 62, -366); w.add(mesh(new THREE.TorusGeometry(mm(37.5), mm(6.5), 12, 40).rotateY(Math.PI / 2), X.rubber)); w.add(cyl(11, 11, 15, 20, X.black, 0, 0, 0, 'x')); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, b = mesh(rboxGeo(mm(8), mm(30), mm(7), mm(2)), X.black); b.rotation.x = a; b.position.set(0, Math.cos(a) * mm(21), Math.sin(a) * mm(21)); w.add(b); } sg.add(w); reg(w, 'wheel', V3(sx * 0.07, 0, -0.06), { label: sx < 0 ? P(0, 44, 0) : null }); }

  // ---------- テール: 白いテールボディ・尾翼・ドライブシャフト・ギアケース・テールスキッド ----------
  const uvSide = (g) => { const p = g.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push((p.getZ(i) - 560) / 1400, (p.getY(i) - 440) / 210); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
  const boom = grp(); boom.add(mesh(toM(uvSide(podZ([[560, 68, 628, 484], [760, 65, 621, 488], [1100, 58, 618, 499], [1450, 51, 616, 511], [1720, 45, 612, 522]], 2.05, 8, 48))), X.boom)); boom.add(tube([[0, 470, 560], [0, 481, 760], [0, 503, 1400], [0, 512, 1700]], 6, X.black, 30, 8)); boom.add(box(44, 22, 83, 4, X.black, 0, 492, 1142));
  { const c = plane(82, 34, X.caution); c.rotation.y = -Math.PI / 2; atP(c, -53, 583, 1330); boom.add(c); const c2 = plane(82, 34, X.caution); c2.rotation.y = Math.PI / 2; atP(c2, 53, 583, 1330); boom.add(c2); }
  sg.add(boom); const boomPart = reg(boom, 'tailBoom', V3(0, 0, 0.10), { label: P(0, 620, 850) });
  const shaftT = grp(); shaftT.add(cyl(11, 11, 1130, 20, M.carbonMast || X.black, 0, 554, 1170, 'z')); for (const z of [640, 1060, 1440]) { shaftT.add(cyl(20, 20, 16, 24, X.gold, 0, 554, z, 'z')); shaftT.add(mesh(new THREE.TorusGeometry(mm(44), mm(3), 8, 32), X.castDark).translateY(mm(554)).translateZ(mm(z))); } shaftT.add(cyl(11, 11, 500, 20, M.carbonMast || X.black, 0, 548, 340, 'z')); shaftT.add(cyl(24, 24, 46, 24, X.castDark, 0, 552, 596, 'z'));
  sg.add(shaftT); reg(shaftT, 'driveShaft', V3(0, 0.12, 0.10), { label: P(0, 556, 980) });
  const fin = grp();
  { const low = podZ([[1424, 50, 616, 512], [1440, 55, 622, 504], [1520, 56, 625, 500], [1700, 50, 621, 512], [1820, 40, 616, 528], [1905, 16, 612, 566]], 2.3, 8, 48); const p = low.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push((p.getZ(i) - 1400) / 520, (p.getY(i) - 490) / 150); low.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fin.add(mesh(toM(low), X.finCover));
    const F = [[600, 1512, 1812, 50], [618, 1540, 1796, 44], [650, 1590, 1782, 33], [690, 1650, 1796, 27], [735, 1720, 1833, 23], [775, 1780, 1868, 19], [800, 1818, 1893, 15], [808, 1836, 1899, 9]], R = [], n = 28; for (let k = 0; k <= (F.length - 1) * 4; k++) { const [y, le, te, t] = crs(F, k / 4), r = []; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, u = 0.5 - 0.5 * Math.cos(a); r.push([Math.sin(a) * t / 2 * (1.15 - 0.5 * u), y, lerp(le, te, u)]); } R.push(r); } fin.add(mesh(toM(solid(R)), X.red));
    for (const sx of [1, -1]) { const m = plane(48, 48, X.mark); m.rotation.y = sx * Math.PI / 2; atP(m, sx * 15.5, 686, 1722); fin.add(m); const w = plane(34, 30, X.caution); w.rotation.y = sx * Math.PI / 2; atP(w, sx * 53.5, 556, 1620); fin.add(w); } }
  sg.add(fin); const finPart = reg(fin, 'tailFin', V3(0, 0.08, 0.14), { label: P(0, 800, 1850) });
  const tGear = grp(); tGear.add(box(54, 84, 72, 8, X.cast, 0, 528, 1768)); tGear.add(cyl(19, 19, 84, 24, X.castDark, 52, 573, 1773, 'x')); tGear.add(box(40, 30, 56, 5, X.black, 34, 512, 1740)); tGear.add(rod([46, 520, 1748], [84, 556, 1752], 4, X.silver)); sg.add(tGear); reg(tGear, 'tailGear', V3(0, -0.04, 0.14), { label: P(0, 484, 1768) });
  const tSkid = grp(); tSkid.add(tube([[0, 492, 1772], [0, 440, 1798], [0, 330, 1858], [0, 300, 1878], [0, 284, 1900], [0, 292, 1922]], 9, X.black)); sg.add(tSkid); reg(tSkid, 'tailSkid', V3(0, -0.05, 0.12), { label: P(0, 320, 1862) });

  // ---------- 航法・通信 ----------
  for (const z of [993, 1332]) { const g = grp(); const d = mesh(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), X.black); d.scale.set(mm(52), mm(27), mm(62)); atP(d, 0, 633, z); g.add(d); g.add(cyl(50, 50, 6, 36, X.black, 0, 631, z)); for (const sx of [1, -1]) g.add(box(4, 26, 96, 1.5, X.silver, sx * 46, 614, z)); g.add(tube([[0, 634, z - 52], [0, 628, z - 90], [0, 624, z - 230]], 5, X.black, 16, 8)); sg.add(g); reg(g, 'gnss', V3(0, 0.08, 0.10), { label: z < 1100 ? P(0, 662, z) : null }); }
  const rF = grp(); { rF.add(box(152, 74, 40, 16, X.black, 0, 343, -648)); rF.add(box(140, 62, 30, 12, X.rubber, 0, 343, -624)); for (const sx of [1, -1]) rF.add(box(6, 48, 92, 2, X.silver, sx * 74, 356, -572)); } sg.add(rF); reg(rF, 'radarF', V3(0, -0.03, -0.24), { label: P(0, 384, -648) });
  const rR = grp(); rR.add(box(122, 70, 44, 14, X.black, 0, 520, 1928)); rR.add(box(110, 60, 34, 10, X.rubber, 0, 520, 1896)); for (const sx of [1, -1]) rR.add(box(5, 42, 100, 2, X.silver, sx * 34, 520, 1846)); sg.add(rR); reg(rR, 'radarR', V3(0, -0.02, 0.24), { label: P(0, 560, 1928) });
  const rA = grp(); rA.add(box(112, 34, 154, 6, X.black, -98, 219, 394)); rA.add(box(102, 40, 134, 5, X.rubber, -98, 250, 394)); rA.add(box(92, 5, 164, 2, X.silver, -98, 276, 388)); for (const sx of [-40, 40]) rA.add(rod([-98 + sx, 320, 300], [-98 + sx, 278, 456], 5, X.silver)); sg.add(rA); reg(rA, 'radarAlt', V3(-0.03, -0.035, 0.08), { label: P(-98, 204, 394) });
  { const a1 = grp(); a1.add(rod([-40, 600, 1795], [-40, 1036, 1850], 2.6, X.silver, 8)); a1.add(rod([-40, 1022, 1848], [-40, 1056, 1852], 7, X.black, 12)); sg.add(a1); reg(a1, 'antenna', V3(-0.03, 0.10, 0.14), { label: P(-40, 900, 1833) });
    const a2 = grp(); a2.add(rod([-44, 478, 1734], [-44, 252, 1350], 2.6, X.silver, 8)); a2.add(rod([-44, 260, 1364], [-44, 240, 1330], 7, X.black, 12)); a2.add(rod([-44, 480, 1738], [-44, 452, 1690], 6, X.black, 10)); a2.add(box(26, 20, 28, 3, X.black, -36, 489, 1744)); sg.add(a2); reg(a2, 'antenna', V3(-0.03, -0.03, 0.10)); }
  const rid = grp(); rid.add(box(46, 18, 62, 3, M.plasticGray, 40, 640, 470)); sg.add(rid); reg(rid, 'remoteId', V3(0.02, 0.18, 0.10), { label: P(40, 650, 470) });
  const rm = grp(); for (const sx of [1, -1]) { const m = plane(260, 49, X.regLabel); m.rotation.y = sx * Math.PI / 2; m.rotation.order = 'YXZ'; atP(m, sx * 64.5, 560, 900); rm.add(m); m.userData.noPick = false; } sg.add(rm); reg(rm, 'regMark', V3(0, 0, 0.10), { label: P(-65, 560, 900) });

  // ---------- 灯火: ワーニングランプ（赤・黄・青）と、後ろのリーフの内側の自動フライトランプ ----------
  const warn = grp(); { warn.add(mesh(toM(podZ([[332, 96, 404, 330], [360, 98, 406, 328], [480, 92, 404, 330], [538, 78, 396, 338]], 5)), X.black)); [[-1, X.lampR], [0, X.lampY], [1, X.lampB]].forEach(([k, m]) => warn.add(box(36, 40, 28, 7, m, k * 37, 366, 550))); warn.add(box(130, 8, 34, 3, X.black, 0, 393, 550)); }
  sg.add(warn); const warnPart = reg(warn, 'warnLamp', V3(0, 0.02, 0.16), { label: P(0, 366, 568) });
  for (const sx of [1, -1]) { const f = grp(); atP(f, sx * 262, 150, 326); f.rotation.z = -sx * 0.22; f.add(box(62, 112, 24, 4, X.black, 0, 0, 0)); const l = plane(46, 92, X.ledPanel); l.userData.noPick = false; atP(l, 0, 0, 13); f.add(l); f.add(box(34, 12, 18, 2, X.silver, sx * 40, 22, -8)); sg.add(f); reg(f, 'flightLamp', V3(sx * 0.02, 0, 0.10), { label: sx < 0 ? P(0, 60, 14) : null }); }

  // ---------- 散布装置: 液剤（16Lタンク×2・ポンプの箱・ブームとノズル）／粒剤（15kgホッパー×2・円盤） ----------
  const liq = [], tanks = [];
  const TZ = 43;   // タンクの前後の中心（写真 z −118〜204）
  const pipeFrame = (g, sx) => {   // 銀の管: 胴の側に立つ取っ手（そのまま脚になる）と、外側の低い脚
    g.add(tube([[sx * 246, 232, TZ - 128], [sx * 244, 420, TZ - 128], [sx * 242, 640, TZ - 126], [sx * 240, 748, TZ - 116], [sx * 239, 784, TZ - 84], [sx * 239, 790, TZ - 40], [sx * 239, 790, TZ + 40], [sx * 239, 784, TZ + 84], [sx * 240, 748, TZ + 116], [sx * 242, 640, TZ + 126], [sx * 244, 420, TZ + 128], [sx * 246, 232, TZ + 128]], 9, X.silver, 120, 12));
    g.add(tube([[sx * 452, 222, TZ - 98], [sx * 434, 290, TZ - 88], [sx * 412, 352, TZ - 74], [sx * 398, 370, TZ - 46], [sx * 396, 372, TZ], [sx * 398, 370, TZ + 46], [sx * 412, 352, TZ + 74], [sx * 434, 290, TZ + 88], [sx * 452, 222, TZ + 98]], 9, X.silver, 70, 12)); for (const z of [-128, 128]) { g.add(box(16, 34, 30, 3, X.silver, sx * 246, 470, TZ + z)); g.add(box(24, 22, 26, 4, X.black, sx * 238, 450, TZ + z)); } };
  for (const sx of [1, -1]) { const t = grp(); const S = [[284, 40, 52], [292, 62, 78], [326, 82, 118], [400, 92, 146], [480, 95, 161], [560, 95, 160], [622, 92, 149], [652, 86, 122], [664, 82, 100], [676, 84, 96]]; const wall = mesh(toM(podY(S, 3.6, 5, 56)), X.tank); atP(wall, sx * 326, 0, TZ); wall.renderOrder = 3; t.add(wall);
    const lg = podY(S.slice(0, 7).map(([y, a, b]) => [y - 270 + 2, a - 4, b - 5]), 3.6, 5, 56); const lq = mesh(toM(lg), X.liquid, { cast: false }); atP(lq, sx * 326, 272, TZ); lq.renderOrder = 2; lq.userData.noPick = true; t.add(lq); liq.push(lq);
    const cap = hardLathe([[0, 0], [103, 0], [108, 3], [106, 27], [98, 32], [90, 32], [84, 24], [24, 24], [22, 30], [0, 30]].map(([r, y]) => [mm(r), mm(y)]), 48); t.add(atP(mesh(cap, X.red), sx * 330, 672, TZ)); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, b = box(9, 24, 20, 3, X.red, sx * 330 + 106 * Math.cos(a), 687, TZ + 106 * Math.sin(a)); b.rotation.y = -a; t.add(b); } for (let k = 0; k < 4; k++) { const b = box(176, 6, 8, 2, X.red, sx * 330, 699, TZ); b.rotation.y = k * Math.PI / 4; t.add(b); }
    { const m = plane(46, 200, X.scale); m.rotation.y = sx * Math.PI / 2; atP(m, sx * 422, 490, TZ + 88); m.renderOrder = 4; t.add(m); } pipeFrame(t, sx); sg.add(t); tanks.push(reg(t, 'tankL', V3(sx * 0.14, 0, 0), { label: sx < 0 ? P(-422, 560, TZ) : null })); }
  const pump = grp(); { pump.add(box(230, 74, 250, 34, X.black, 0, 238, 30)); pump.add(box(200, 20, 214, 26, X.black, 0, 198, 30)); for (const sx of [1, -1]) { pump.add(box(6, 34, 330, 2, X.silver, sx * 96, 292, 30)); pump.add(cyl(38, 30, 26, 28, X.black, sx * 240, 272, TZ)); pump.add(box(130, 10, 40, 3, X.silver, sx * 160, 286, TZ)); pump.add(cyl(22, 22, 44, 24, X.black, sx * 240, 242, TZ)); pump.add(tube([[sx * 240, 222, TZ], [sx * 196, 204, TZ], [sx * 124, 214, 40]], 9, X.hose, 20, 10)); } pump.add(tube([[-96, 270, 130], [-40, 290, 170], [60, 288, 172], [116, 262, 120]], 7, X.hose, 30, 10)); pump.add(box(34, 40, 30, 5, X.black, 92, 262, -118)); pump.add(cyl(9, 9, 5, 16, M.ledRed, 92, 284, -118)); }
  sg.add(pump); const pumpPart = reg(pump, 'pump', V3(0, -0.02, -0.02), { label: P(0, 196, -90) });
  const nozzleAt = (g, x, y, z, m) => { g.add(cyl(6, 6, 86, 12, X.black, x, y + 67, z)); g.add(cyl(12, 12, 34, 14, X.black, x, y + 26, z, 'z')); g.add(cyl(13, 13, 20, 16, X.black, x, y + 14, z)); g.add(cyl(14, 9, 18, 12, m, x, y - 4, z)); g.add(box(4, 10, 24, 1, m, x, y - 12, z)); };
  const booms = grp(), nozzles = [];
  { const B = (sx, z) => { booms.add(rod([-sx * 130, 296, z], [sx * 250, 298, z], 11, X.black, 14)); booms.add(rod([sx * 250, 298, z], [sx * 717, 338, z], 10, X.black, 14)); booms.add(box(46, 26, 26, 4, X.black, sx * 262, 299, z)); nozzleAt(booms, sx * 717, 226, z, X.green); nozzles.push(P(sx * 717, 214, z)); booms.add(tube([[sx * 120, 262, z * 0.7], [sx * 300, 262, z], [sx * 520, 270, z], [sx * 711, 256, z]], 5, X.hose, 40, 8)); }; B(1, 128); B(-1, -76); nozzleAt(booms, -40, 160, 128, X.green); nozzles.push(P(-40, 150, 128)); }
  sg.add(booms); const boomP = reg(booms, 'nozzle', V3(0, -0.02, 0.03), { label: P(-717, 206, -76) });
  // 粒剤
  const hoppers = [], spin = grp();
  for (const sx of [1, -1]) { const t = grp(), S = [[286, 44, 60], [318, 50, 72], [396, 90, 146], [420, 95, 151], [600, 96, 152], [640, 94, 150]]; const wall = mesh(toM(podY(S, 7, 5, 56)), X.tank); atP(wall, sx * 326, 0, TZ); wall.renderOrder = 3; t.add(wall); const lg = mesh(toM(podY(S.slice(0, 4).concat([[545, 91, 146]]).map(([y, a, b]) => [y, a - 5, b - 6]), 7, 5, 56)), X.grain); atP(lg, sx * 326, 3, TZ); lg.userData.noPick = true; t.add(lg);
    t.add(box(196, 14, 310, 6, X.tank, sx * 326, 646, TZ)); t.add(box(26, 3, 210, 1, X.blue, sx * 356, 655, TZ)); t.add(box(20, 3, 210, 1, X.yellow, sx * 300, 655, TZ)); for (const z of [-80, 80]) t.add(box(18, 34, 20, 4, X.black, sx * 424, 640, TZ + z)); t.add(box(112, 16, 150, 5, X.silver, sx * 300, 280, TZ)); pipeFrame(t, sx); { const m = plane(66, 20, X.red); m.rotation.y = sx * Math.PI / 2; atP(m, sx * 422.6, 446, TZ + 86); t.add(m); } sg.add(t); hoppers.push(reg(t, 'hopper', V3(sx * 0.14, 0, 0), { label: sx < 0 ? P(-422, 560, TZ) : null })); }
  const gran = grp(); { gran.add(cyl(120, 120, 40, 48, X.black, 0, 250, 20)); gran.add(cyl(152, 152, 10, 60, X.black, 0, 224, 20)); for (const sx of [1, -1]) { gran.add(box(6, 34, 330, 2, X.silver, sx * 96, 292, 20)); gran.add(box(146, 12, 160, 6, X.black, sx * 304, 268, TZ)); gran.add(box(126, 6, 140, 5, X.castDark, sx * 304, 273, TZ)); const c = box(190, 22, 90, 6, X.black, sx * 190, 256, 30); c.rotation.z = sx * 0.25; gran.add(c); }
    atP(spin, 0, 206, 20); spin.add(cyl(150, 150, 5, 60, X.black, 0, 0, 0)); spin.add(cyl(26, 34, 14, 24, X.castDark, 0, 8, 0)); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, b = mesh(rboxGeo(mm(104), mm(12), mm(4), mm(1)), X.castDark); b.position.set(Math.cos(a) * mm(92), mm(-6), Math.sin(a) * mm(92)); b.rotation.y = -a + 0.25; spin.add(b); } gran.add(spin); }
  sg.add(gran); const granPart = reg(gran, 'spreader', V3(0, -0.02, 0), { label: P(0, 204, -140) });

  // ---------- メインローター（上から見て時計回り。軸は右へ2.5°傾く） ----------
  const R_M = 1557.5, RL = R_M / KF;   // RL=縮尺をかける前の半径
  const mg = grp(); mg.name = 'mast'; { const tilt = DEG(2.5), h = 957 - 560; atP(mg, Math.sin(tilt) * h, 560 + Math.cos(tilt) * h, 0); mg.rotation.z = -tilt; mg.scale.x = KF; } sg.add(mg);   // y=0 がブレードの高さ。局所の y = 高さ−957
  const Y = (y) => y - 957, rx = grp(); rx.name = 'prop'; mg.add(rx);
  const boot = (y0, y1, r0, r1, n) => { const p = [[0, y0]]; for (let k = 0; k <= n * 2; k++) p.push([lerp(r0, r1, k / (n * 2)) + (k % 2 ? 3.4 : -1.6), lerp(y0, y1, k / (n * 2))]); p.push([0, y1]); return mesh(hardLathe(p.map(([r, y]) => [mm(r), mm(y)]), 28), X.rubber); };
  // マスト（回る軸とじゃばら）
  const mast = grp(); mast.add(cyl(11, 11, 340, 20, X.silver, 0, Y(840), 0)); mast.add(boot(Y(836), Y(866), 23, 17, 4)); mast.add(boot(Y(868), Y(912), 19, 13, 5)); mast.add(cyl(15, 19, 18, 20, X.castDark, 0, Y(921), 0)); rx.add(mast); reg(mast, 'mast', V3(0, 0.02, 0), { label: P(0, Y(850), 24) });
  // ヘッド（ヨーク・グリップ・リンク）。ブレードは局所の ±z
  const head = grp();
  { head.add(box(46, 62, 74, 8, X.castDark, 0, Y(948), 0)); head.add(box(30, 34, 186, 6, X.black, 0, 0, 0)); head.add(cyl(8, 8, 62, 16, X.silver, 0, Y(933), 0, 'x')); head.add(cyl(8, 8, 56, 16, X.silver, 0, Y(972), 0, 'x'));
    for (const sx of [1, -1]) head.add(box(6, 84, 30, 3, X.black, sx * 26, Y(996), 0));
    { const g = new THREE.TorusGeometry(mm(33), mm(4), 8, 24, Math.PI); head.add(at(mesh(g, X.black), 0, mm(Y(1010)), 0)); head.add(cyl(9, 9, 20, 16, X.castDark, 0, Y(1037), 0)); } }
  rx.add(head); const headPart = reg(head, 'head', V3(0, 0.07, 0), { label: P(30, Y(985), 0) });
  const grips = [], blades = [];
  const bladeGeo = () => {   // 局所の −z へ伸びる1枚。前縁は +x（上から見て時計回り）。根元は細く、322〜387で後縁が張り出し、727〜840でまた絞る（図面）
    const T = [[176, 24, 24, 24], [250, 25, 25, 23], [322, 27, 30, 18], [387, 28, 82, 13], [727, 28, 82, 12], [840, 28, 62, 11], [1200, 28, 62, 9.5], [RL - 56, 28, 62, 8.5], [RL - 12, 27, 58, 7], [RL, 14, 52, 4]], n = 26, R = [], col = [];
    const sub = [6, 6, 7, 10, 8, 8, 6, 4, 3]; const S = []; T.slice(0, -1).forEach((a, i) => { for (let k = 0; k < sub[i]; k++) S.push(a.map((v, q) => lerp(v, T[i + 1][q], k / sub[i]))); }); S.push(T[T.length - 1]);
    for (const [r, le, te, t] of S) { const c = le + te, tw = lerp(0.10, -0.02, (r - 176) / 1380), ring = []; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, u = 0.5 - 0.5 * Math.cos(a), th = (r < 300 ? Math.abs(Math.sin(a)) ** 0.6 : 2.6 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4) * 1.95) * t / 2, x0 = le - u * c, y0 = Math.sign(Math.sin(a)) * th + (r < 300 ? 0 : 0.012 * c * Math.sin(Math.PI * u)); ring.push([x0 * Math.cos(tw) - y0 * Math.sin(tw), x0 * Math.sin(tw) + y0 * Math.cos(tw), -r]); } R.push(ring); }
    return toM(solid(R)); };
  const paintTip = (g, blue) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const tip = blue && p.getZ(i) < -mm(RL - 56); c.push(...(tip ? [0.04, 0.16, 0.42] : [0.86, 0.87, 0.88])); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
  const bg = [paintTip(bladeGeo(), true), paintTip(bladeGeo(), false)];
  for (let b = 0; b < 2; b++) { const hinge = grp(); hinge.rotation.y = b * Math.PI; hinge.rotation.order = 'YXZ'; hinge.rotation.x = DEG(1.7); rx.add(hinge); const fe = grp(); hinge.add(fe);   // hinge=回転の位置と上反、fe=迎え角（フェザリング）
    const gr = grp(); gr.add(box(44, 40, 60, 7, X.black, 0, 0, -120)); for (const z of [-104, -128, -150]) gr.add(box(50, 46, 9, 3, X.rubber, 0, 0, z)); for (const y of [17, -17]) gr.add(box(48, 7, 84, 3, X.black, 0, y, -196)); for (const z of [-183, -215]) { gr.add(cyl(z < -200 ? 9 : 5, z < -200 ? 9 : 5, 58, 14, X.silver, 0, 0, z)); if (z < -200) { gr.add(cyl(10, 10, 9, 6, M.steelBlack, 0, 28, z)); gr.add(cyl(10, 10, 9, 6, M.steelBlack, 0, -28, z)); } } gr.add(box(34, 10, 16, 3, X.castDark, 36, 2, -108)); gr.add(cyl(6, 6, 12, 12, X.silver, 52, 2, -108));
    fe.add(gr); reg(gr, 'grip', V3(0, 0.07, -0.02), { label: b === 0 ? P(0, 28, -130) : null }); const bm = mesh(bg[b], X.blade); fe.add(bm); blades.push(bm); reg(bm, 'blade', V3(0, 0.07, -0.05), { label: b === 0 ? P(0, 8, -900) : null }); grips.push(fe); }
  // スタビライザー（ブレードと直角・シーソー）。左が高く右が低い（図面の置き姿）
  const stab = grp(); atP(stab, 0, Y(1022), 0); const stabMats = X.paddle.clone(); stabMats.userData = { flatTint: true };
  { stab.add(cyl(4.6, 4.6, 920, 14, X.silver, 0, 0, 0, 'x')); stab.add(box(70, 20, 26, 5, X.black, 0, 0, 0)); for (const sx of [1, -1]) { stab.add(cyl(9, 9, 46, 16, X.black, sx * 128, 0, 0, 'x')); stab.add(cyl(8, 8, 40, 16, X.black, sx * 428, 0, 0, 'x'));
      const R = []; for (let k = 0; k <= 16; k++) { const t = k / 16, r = 432 + 208 * t, h = (t < 0.12 ? 0.72 + 0.28 * Math.sin(t / 0.12 * Math.PI / 2) : t > 0.9 ? Math.sqrt(Math.max(0.05, 1 - ((t - 0.9) / 0.1) ** 2 * 0.55)) : 1); R.push(superE(22, 2, (c, s) => [sx * r, s * 6 * (t > 0.95 ? 0.6 : 1), 8 * 0 + c * 52 * h])); } const pd = mesh(toM(solid(R)), stabMats); stab.add(pd); } }
  stab.scale.x = 1 / KF; rx.add(stab); stab.rotation.z = -DEG(2.5); const stabPart = reg(stab, 'stabilizer', V3(0, 0.13, 0), { label: P(-540, 8, 0) });
  // リンク（スワッシュプレート→ミキシングアーム→グリップとスタビライザー）
  const link = grp(); const rods = [];
  { link.add(box(18, 14, 118, 4, X.black, 24, Y(878), 0)); link.add(box(18, 14, 118, 4, X.black, -24, Y(878), 0)); for (const s of [1, -1]) { for (const sx of [1, -1]) { const lo = rod([sx * 26, Y(832), s * 60], [sx * 26, Y(874), s * 54], 4, X.black); const hi = rod([sx * 30, Y(880), s * 40], [sx * 30, Y(1016), s * 42], 3.4, X.black); link.add(lo); link.add(hi); rods.push({ m: lo, s }, { m: hi, s }); } link.add(cyl(7, 7, 10, 12, X.black, 26, Y(878), s * 54, 'x')); } }
  rx.add(link); reg(link, 'link', V3(0, 0.045, 0), { label: P(34, Y(930), 40) });
  // スワッシュプレート: 下（回らない）と上（ローターと回る）。サーボ3本で上下と傾きを作る
  const swash = grp(); atP(swash, 0, Y(827), 0); mg.add(swash); swash.add(cyl(54, 58, 10, 40, X.castDark, 0, -5, 0)); const swUp = grp(); swUp.add(cyl(44, 50, 9, 40, X.silver, 0, 6, 0)); for (const s of [1, -1]) { swUp.add(cyl(5, 5, 26, 12, X.black, 0, 6, s * 56, 'z')); swUp.add(mesh(new THREE.SphereGeometry(mm(8), 16, 12), X.black).translateY(mm(6)).translateZ(mm(s * 66))); } swash.add(swUp);
  const SV = [90, 210, 330].map(DEG), servos = [];   // 後ろ・左前・右前（CADの図では後ろに1本見える。残りは推定）
  for (const a of SV) swash.add(mesh(new THREE.SphereGeometry(mm(8), 16, 12), X.silver).translateX(mm(Math.cos(a) * 62)).translateY(mm(-5)).translateZ(mm(Math.sin(a) * 62)));
  const swashPart = reg(swash, 'swash', V3(0, 0.03, 0), { label: P(0, 0, -60) });
  const pmId = [];
  for (const a of SV) { const s = grp(), x = Math.cos(a) * 70, z = Math.sin(a) * 70; s.add(cyl(15, 15, 116, 24, X.castDark, x, 690, z)); s.add(cyl(17, 17, 12, 24, X.cast, x, 746, z)); s.add(cyl(17, 17, 16, 24, X.black, x, 632, z)); const r = grp(); r.add(cyl(5, 5, 84, 14, X.silver, x, 780, z)); s.add(r); sg.add(s); servos.push({ rod: r, a }); reg(s, 'servo', V3(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07), { label: pmId.length === 0 ? P(x, 700, z + 16) : null }); pmId.push(a); }
  // 残像と回転面
  const both = merged([bg[0].clone().rotateX(DEG(1.7)), bg[1].clone().rotateX(DEG(1.7)).rotateY(Math.PI)]);
  const ghosts = [0, 1].map(() => { const gm = X.blade.clone(); gm.transparent = true; gm.opacity = 0.35; gm.depthWrite = false; const gh = new THREE.Mesh(both, gm); gh.visible = false; gh.userData.noPart = true; gh.userData.noPick = true; rx.add(gh); return gh; });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(mm(RL), 96), M.propDiscCW.clone()); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 5; at(disc, 0, mm(22), 0); Object.assign(disc.userData, { noAO: true, noPart: true, noPick: true }); mg.add(disc);
  const stabDisc = new THREE.Mesh(new THREE.RingGeometry(mm(430 / KF), mm(640 / KF), 72), new THREE.MeshBasicMaterial({ color: 0x2a2d31, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); stabDisc.rotation.x = -Math.PI / 2; at(stabDisc, 0, mm(Y(1022)), 0); Object.assign(stabDisc.userData, { noAO: true, noPart: true, noPick: true }); mg.add(stabDisc);
  const ua = grp(); ua.scale.setScalar(1 / (K * KF)); mg.add(ua);
  motors.push({ group: mg, prop: rx, propMesh: blades[0], blades, hinges: [], ghosts, disc, bell: barrels, mags: cover, shaft: mast, adapter: head, dir: -1, arm: cutArm, id: 'メイン', u: V3(0, 0, 0), part: headPart, arrowAnchor: ua });

  // ---------- テールローター（機体の右側・推力は左向き） ----------
  const tg = grp(); atP(tg, 98, 573, 1773); tg.scale.x = KF; sg.add(tg); const tr = grp(); tg.add(tr); const tFe = [], tMat = X.paddle.clone(); tMat.userData = { flatTint: true };
  tr.add(cyl(13, 13, 30, 20, X.castDark, 0, 0, 0, 'x'));
  for (let b = 0; b < 2; b++) { const h = grp(); h.rotation.x = b * Math.PI; tr.add(h); const f = grp(); h.add(f); const g = cylGeo(mm(12), mm(12), mm(74), 20); f.add(atP(mesh(g, X.gold), 0, 56, 0)); f.add(cyl(13.5, 13.5, 6, 20, X.gold, 0, 34, 0));
    const T = [[88, 10, 10, 9], [112, 12, 14, 8], [140, 20, 30, 6], [275 / KF - 13, 20, 30, 5], [275 / KF, 14, 27, 3]], R = []; for (const [r, le, te, t] of T) R.push(superE(18, 2, (c, s) => [s * t / 2, r, (c + 1) / 2 * (le + te) - te])); f.add(mesh(toM(solid(R)), tMat)); tFe.push(f); }
  reg(tr, 'tailRotor', V3(0.12, 0, 0.14), { label: P(0, 220, 0) });
  const tDisc = new THREE.Mesh(new THREE.CircleGeometry(mm(275 / KF), 60), M.propDiscCW.clone()); tDisc.rotation.y = Math.PI / 2; tDisc.renderOrder = 5; Object.assign(tDisc.userData, { noAO: true, noPart: true, noPick: true }); tDisc.material.opacity = 0; tg.add(tDisc);

  // ---------- 説明用の重ね絵 ----------
  const radarG = grp(); radarG.visible = false; sg.add(radarG);
  { const L = 0.62 / K; const cone = (z, dir, y) => { const g = new THREE.ConeGeometry(Math.tan(DEG(16)) * L, L, 40, 1, true); g.rotateX(dir < 0 ? Math.PI / 2 : -Math.PI / 2); g.translate(0, mm(y), mm(z) + dir * L / 2); const m = new THREE.Mesh(g, X.wave); m.renderOrder = 7; radarG.add(m); }; cone(-670, -1, 343); cone(1950, 1, 520);
    const h = mm(204), g = new THREE.ConeGeometry(mm(120), h, 36, 1, true); g.translate(mm(-98), h / 2, mm(394)); const m = new THREE.Mesh(g, X.waveDown); m.renderOrder = 7; radarG.add(m); noPart(radarG); }

  // ---------- 矢印 ----------
  const arrows = { thrust: [], rot: [], move: null, yaw: null };
  { const mo = motors[0], th = arrowMesh(0xffffff, 0.07, 0.004); th.position.y = 0.03; th.visible = false; mo.arrowAnchor.add(th); arrows.thrust.push(th); const rot = rotationArc(mo.dir, 0.13); rot.position.y = 0.028; rot.visible = false; mo.arrowAnchor.add(rot); arrows.rot.push(rot); }
  const move = arrowMesh(0xef6a2d, 0.13, 0.005); move.visible = false; root.add(move); arrows.move = move;
  const yawA = rotationArc(-1, 0.20); yawA.position.y = 0.075; yawA.visible = false; root.add(yawA); arrows.yaw = yawA;
  // テールの推力（左向き）と、メインローターを回す反動（機体を左へ回そうとする力）
  const tailArrow = arrowMesh(0x3b82f6, 0.05, 0.0034); tailArrow.rotation.z = Math.PI / 2; tailArrow.scale.setScalar(1 / K); atP(tailArrow, 40, 573, 1773); tailArrow.visible = false; sg.add(tailArrow);
  const cgMarker = grp(); cgMarker.visible = false; root.add(cgMarker);

  return { root, sg, halfSpan: 0.30, focusMin: 0.2, parts, pick, wires, motors, legs, arrows, batPart: fuelPart, G, cgMarker, personGroup: null,
    heli: true, tiltLift: 1.0, spinK: 840 / 4500, cutMotor: { group: cutAt, arm: cutArm, bell: barrels, mags: cover }, cutHide: [...cowls, grillePart, ...tanks, ...hoppers, ...parts.filter(p => ['radiator', 'airbox', 'guard', 'blade', 'stabilizer'].includes(p.key))], insideDir: [0.62, 0.42, -0.66],
    cowls, grillePart, enginePart, boomPart, finPart, tanks, hoppers, pumpPart, boomP, granPart, liq, nozzles, spin, swash, swUp, swashPart, servos, grips, stab, stabPart, stabMats, stabDisc, rods, tr, tFe, tMat, tDisc, tailArrow, setCrank, X, radarG, warnPart, headPart, shaftT,
    rotor: { R: mm(R_M) * K, y0: 0 }, moveR: 0.36, moveY: 0.16, rpmScale: 840 / 4500 };
}
