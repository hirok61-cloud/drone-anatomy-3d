// O ヤマハ FAZER R AP の検証（public/index.html?model=fazer で開いてから。幅1100px超）
const log = []; const A = (c, ...m) => { if (!c) log.push('FAIL ' + m.join(' ')); };
const d = window.__d; const q = (s) => document.querySelector(s); d.noRender = true; d.step(1, 30);
const F = d.fz, K = 0.2, FLOOR = -0.158, V3 = d.camera.position.constructor, R = Math.PI / 180;
const low = () => d.altLowest(d.D.sg, 2), chip = (id) => q(`#fzChips [data-fz=${id}]`).click();
A(document.body.classList.contains('fazer') && document.body.classList.contains('alt'), 'body class');
A(d.D.motors.length === 1 && d.body.mult.length === 1, 'one main rotor', d.D.motors.length);
A(q('#modelName').textContent === 'FAZER R AP', 'model name', q('#modelName').textContent);
A(window.LIST_ORDER.length === 50, 'part kinds 50', window.LIST_ORDER.length);
for (const t of ['use', 'mishap', 'expert']) A(getComputedStyle(q(`#tabs [data-tab=${t}]`)).display === 'none', 'tab hidden', t);
A(getComputedStyle(q('#fzChips')).display !== 'none' && getComputedStyle(q('#wtChips').closest('.dock-group')).display === 'none', 'chips per model');
// 寸法（公式: ローター3,115・テール550・全長3,665・機体長2,823・ランナー長872・全幅770・全高1,078 mm）
const aliveWas = d.S.alive; d.S.alive = false; if (d.S.power > 0) q('#powerBtn').click(); d.step(6, 30); d.D.motors[0].angle = 0; d.D.motors[0].rpm = 0; d.step(0.1, 30);
{ d.D.root.updateMatrixWorld(true); const v = new V3(); const ext = (keys, ax) => { let a = 1e9, b = -1e9; for (const p of d.D.parts) if (!keys || keys.includes(p.key)) for (const m of p.meshes) { const g = m.geometry.attributes.position; for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld); a = Math.min(a, v[ax]); b = Math.max(b, v[ax]); } } return [a / K * 1000, b / K * 1000]; };
  const len = (keys, ax) => { const e = ext(keys, ax); return e[1] - e[0]; }, near = (x, want, tol, n) => A(Math.abs(x - want) <= tol, n, x.toFixed(0), 'want', want);
  near(d.D.rotor.R / K * 2000, 3115, 1, 'rotor dia'); near(len(['blade'], 'z'), 3115, 12, 'blade tip to tip');
  near(len(['skid', 'wheel'], 'z'), 872, 14, 'runner length'); near(len(['skid', 'leaf'], 'x'), 770, 14, 'width');
  const H = ext(['head', 'stabilizer'], 'y')[1] + 0.158 / K * 1000; near(H, 1078, 25, 'height');
  const front = ext(['blade'], 'z')[0], tg = new V3(); d.D.tr.getWorldPosition(tg); near(tg.z / K * 1000 + 275 - front, 3665, 25, 'overall length');
  near(ext(['radarR', 'tailFin'], 'z')[1] - ext(['cowl', 'grille'], 'z')[0], 2823, 45, 'body length');
  const up = new V3(0, 1, 0).transformDirection(d.D.motors[0].group.matrixWorld); A(up.x > 0 && Math.abs(Math.asin(up.x) / R - 2.5) < 0.25, 'mast leans right 2.5 deg', (Math.asin(up.x) / R).toFixed(2)); A(tg.x > 0, 'tail rotor on the right'); }
A(Math.abs(low() - FLOOR) < 0.002, 'runners on the floor', low());
// 全部品の解説（くわしく）
q('#depthSeg [data-d=full]').click(); d.step(0.2, 30);
for (const k of window.LIST_ORDER) { if (k === 'hopper' || k === 'spreader') continue; A(d.D.parts.some(p => p.key === k), 'part exists', k); const row = q(`#partList .row[data-key="${k}"]`); A(!!row, 'row', k); if (row) { row.click(); A(!q('#detail').hidden && q('#detail h3').textContent.length > 0 && !/undefined/.test(q('#detail').textContent), 'detail', k); } }
q('#inspBack').click(); d.step(0.2, 30);
// 回転数は一定で、上下は羽根の角度（とばす）
q('#tabs [data-tab=fly]').click(); q('#powerBtn').click(); d.step(5, 30); const hov = d.D.motors[0].rpm;
A(d.body.mode === 'free' && d.body.py > 0.04, 'hover', d.body.mode, d.body.py);
for (const f of ['climb', 'pitch', 'roll', 'yaw']) { q(`#flightChips [data-f=${f}]`).click(); let dc = 0, sw = 0, tl = 0; d.step(1.5, 30); for (let i = 0; i < 40; i++) { d.step(0.15, 30); A(Math.abs(d.D.motors[0].rpm - hov) < hov * 0.02, 'constant rpm', f, d.D.motors[0].rpm); dc = Math.max(dc, Math.abs(F.c.coll)); sw = Math.max(sw, Math.abs(F.c.fwd), Math.abs(F.c.right)); tl = Math.max(tl, Math.abs(F.c.tail)); }
  A(f === 'climb' ? dc > 1 && sw < 0.3 : f === 'yaw' ? tl > 0.4 && sw < 0.3 : sw > 1.5 && dc < 0.3, 'control used', f, dc.toFixed(2), sw.toFixed(2), tl.toFixed(2)); A(low() > FLOOR - 0.002, 'above floor', f, low()); q(`#flightChips [data-f=${f}]`).click(); }
q('#powerBtn').click(); d.step(6, 30); q('#tabs [data-tab=see]').click(); d.step(1, 30);
// 羽根の角度: 前へ傾けるときは右側で最大（約90°の遅れ）
chip('swash'); d.step(1, 30); A(F.act && F.act.id === 'swash' && F.lifts.some(l => l.visible), 'swash scene');
{ [...document.querySelectorAll('#noteActions button')].find(b => b.textContent === '前へ').click(); d.step(3, 30); let best = -9, at = null; for (let i = 0; i < 240; i++) { d.step(1 / 30, 30); d.D.root.updateMatrixWorld(true); const p = new V3(0, 0, -0.8).applyMatrix4(d.D.grips[0].parent.matrixWorld); if (F.pitch[0] > best) { best = F.pitch[0]; at = p; } } A(at.x > 0 && Math.abs(at.x) > Math.abs(at.z), 'max pitch on the right for forward', at.x.toFixed(3), at.z.toFixed(3)); }
chip('swash'); d.step(0.5, 30); A(!F.act && !F.lifts.some(l => l.visible), 'swash off');
// テールローター: 力がないと機首が左へ回り、もどすと元の向きへ
chip('torque'); d.step(4, 30); A(d.body.mode === 'theater' && Math.abs(d.body.yaw) < 0.02 && d.D.tailArrow.visible, 'torque balanced', d.body.yaw); d.step(5, 30); A(d.body.yaw > 0.6, 'nose turns left without the tail', d.body.yaw.toFixed(2)); d.step(5, 30); A(Math.abs(d.body.yaw) < 0.05, 'heading restored', d.body.yaw.toFixed(3)); chip('torque'); d.step(2, 30);
// 中を見る
chip('cover'); d.step(3, 30); A(d.D.cowls.every(p => p.anim) && d.D.tanks.every(p => p.anim), 'cover open'); { const a = d.D.tanks.map(p => new V3().setFromMatrixPosition(p.obj.matrixWorld).x); A(d.D.tanks[0].anim.pos.x * d.D.tanks[1].anim.pos.x < 0, 'tanks move apart', a.join()); } A(low() > FLOOR - 0.002, 'cover above floor', low()); chip('cover'); d.step(1, 30); A(d.D.cowls.every(p => !p.anim), 'cover closed');
// 付け替え
chip('load'); d.step(8, 30); A(F.variant === 'gran' && d.D.granPart.obj.visible && !d.D.tanks[0].obj.visible, 'granule fitted', F.variant); for (const k of ['hopper', 'spreader']) { const row = q(`#partList .row[data-key="${k}"]`); A(!!row, 'granule row', k); if (row) { row.click(); A(!q('#detail').hidden, 'granule detail', k); } } q('#inspBack').click(); chip('lamp'); d.step(1, 30); A(F.act && F.act.id === 'lamp', 'lamp'); chip('lamp'); d.step(0.3, 30);
chip('radar'); d.step(0.5, 30); A(d.D.radarG.visible, 'radar on'); chip('size'); d.step(0.5, 30); A(F.person.visible && F.ghost.visible && !d.D.radarG.visible, 'size replaces radar'); chip('size'); d.step(0.5, 30); A(!F.person.visible, 'size off');
// 自動散布: 4回のスワイプ、ターンの間はまかない、離陸した場所へ着陸
chip('auto'); d.step(0.5, 30); A(F.variant === 'liq' && F.act.ph === 'ready', 'auto resets to liquid', F.variant);
{ const seen = new Set(), sw = q('#fzSwipe'); let minY = 9, bad = 0, vmax = 0, swipes = 0; for (let i = 0; i < 900 && F.act; i++) { seen.add(F.act.ph); if (['ready', 'high', 'done', 'over'].includes(F.act.ph) && F.act.u > 0.3) { sw.value = 100; sw.dispatchEvent(new Event('input')); swipes++; } d.step(0.1, 30); if (F.act) { seen.add(F.act.ph); vmax = Math.max(vmax, F.act.spd / K * 3.6); if (F.act.y > 0.001 || F.act.ph === 'stop') minY = Math.min(minY, low()); if (/ターン/.test(q('#fzState').textContent) && q('#fzSpray').textContent === '散布中') bad++; } }
  A(swipes === 4, 'four swipes', swipes); A(!F.act && ['ready', 'spin', 'climb', 'high', 'go', 'spray', 'done', 'home', 'over', 'land', 'stop'].every(p => seen.has(p)), 'all phases', [...seen].join()); A(vmax > 20 && vmax < 31, 'speed', vmax.toFixed(1)); A(minY > FLOOR - 0.002, 'auto above floor', minY); A(bad <= 6, 'no spray in turns', bad); A(Math.hypot(d.body.px, d.body.pz) < 1e-3 && d.body.py === 0, 'back home', d.body.px, d.body.pz, d.body.py); }
A(/着陸/.test(q('#fzState').textContent) && !F.fx.g.visible, 'auto finished, field hidden');
// 待っていてもつまみがひとりでに進む
chip('auto'); d.step(5, 30); A(F.act && F.act.ph !== 'ready', 'auto-advance without a swipe', F.act && F.act.ph); q('#tabs [data-tab=fly]').click(); d.step(0.3, 30); A(!F.act, 'scene stops when leaving the tab'); q('#tabs [data-tab=see]').click(); d.step(3, 30);
// 分解: 部品が床に入らない。断面: カウルを外す
{ const s = q('#explode'); s.value = 100; s.dispatchEvent(new Event('input')); d.step(3, 30); A(low() > FLOOR - 0.001, 'explode above floor', low()); s.value = 0; s.dispatchEvent(new Event('input')); d.step(3, 30); }
q('#modeSeg [data-mode=cut]').click(); d.step(1, 30); A(d.D.cowls.every(p => !p.obj.visible), 'cut hides the cowl'); q('#modeSeg [data-mode=normal]').click(); d.step(0.5, 30); A(d.D.cowls.every(p => p.obj.visible), 'cowl back');
// 点検（2026-12-31）で見つかった不具合の再発防止
{ const ex = (v) => { const s = q('#explode'); s.value = v; s.dispatchEvent(new Event('input')); };
  chip('cover'); d.step(3, 30); chip('cover'); d.step(3, 30); for (const p of d.D.parts) if (p.key === 'tailBoom') for (const m of p.meshes) for (const k of [].concat(m.material)) A(!k.transparent || k.depthWrite, 'boom writes depth after the cover scene');
  q('#tabs [data-tab=fly]').click(); d.step(0.2, 30); if (!d.S.slow) q('.tgl[data-t=slow]').click(); q('#tabs [data-tab=see]').click(); d.step(1, 30); d.S.isolated = 'engine'; chip('auto'); d.step(1, 30);
  A(!d.S.slow && d.S.tsTarget === 1, 'scenes run at normal speed'); A(!d.S.isolated && d.D.cowls.every(p => p.obj.visible), 'scene shows the whole aircraft');
  ex(20); d.step(0.5, 30); A(!F.act, 'explode ends the scene'); ex(0); d.step(3, 30);
  chip('radar'); d.step(0.5, 30); ex(30); d.step(0.5, 30); A(!F.radarOn && !d.D.radarG.visible, 'explode closes the overlay'); ex(0); d.step(3, 30);
  A(!/fzv=/.test(window.__share.shareUrl()), 'liquid is the default in a shared link'); chip('load'); d.step(8, 30); A(/fzv=gran/.test(window.__share.shareUrl()), 'granule kept in a shared link'); chip('load'); d.step(8, 30); A(F.variant === 'liq', 'back to liquid', F.variant);
  const keep = location.href; history.replaceState(null, '', '?model=fazer&mi=propReverse&w=beach&t=mishap'); let err = ''; try { window.__share.applyShare(); d.step(1, 30); } catch (e) { err = e.message; } A(!err && d.S.tab === 'see', 'foreign scenes in a link are ignored', err, d.S.tab); history.replaceState(null, '', keep); }
d.S.alive = aliveWas; d.noRender = false;
log.length ? log : 'O OK';
