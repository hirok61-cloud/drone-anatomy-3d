// ===== FAZER R AP の固有の動き =====
// オートパイロット散布（場面）・揚力と操縦のしくみ・テールローターの役目・中を見る（動力の通り道）・液剤⇔粒剤・ランプ・レーダー・大きさ
// ローターの回転数は一定のまま、羽根の角度（コレクティブ・サイクリック）と尾の羽根の角度で飛ぶ。fz.c がその3つを持ち、stepFz が機体へ写す
const FZ_R = THREE.MathUtils.degToRad;
const fz = { act: null, variant: 'liq', radarOn: false, sizeOn: false, person: null, ghost: null, _sup: false, pendingPower: false, fx: null,
  c: { coll: 0, fwd: 0, right: 0, tail: 0 }, tailA: 0, crankA: 0.6, spinA: 0, lift: 1 };
const FZ_COLL0 = 5, _fzV = new THREE.Vector3(), _fzV2 = new THREE.Vector3(), _fzS = new THREE.Vector3();   // 迎え角の基準（度）。図の例
const fzPortrait = () => narrow() && innerWidth < innerHeight;
const fzText = (id, msg) => { const el = $(id); if (el && el.textContent !== msg) el.textContent = msg; };
const fzFrame = (dir, margin) => pdFrame([D.root], { pull: true, margin: (margin || 1.12) * (fzPortrait() ? 0.92 : narrow() ? 0.86 : 1), dir: new THREE.Vector3(...(dir || [-0.72, 0.34, -0.60])).normalize() });
function fzCamTo(pos, tgt) { controls.maxDistance = Math.max(controls.maxDistance, pos.distanceTo(tgt) * 1.4); if (narrow()) { S.camSpring = null; S.camInertia = null; camera.position.copy(pos); controls.target.copy(tgt); controls.update(); if (!fzPortrait()) { camera.updateMatrixWorld(); const sh = wtCardShift(_fzS); camera.position.add(sh); controls.target.add(sh); controls.update(); } } else flyTo(pos, tgt, 900, false); }
function fzSync() { applyBody(0); D.root.updateMatrixWorld(true); }
function fzSceneClass() { const bc = document.body.classList, was = bc.contains('alt-scene'), on = !!(fz.act && fz.act.id === 'auto'); bc.toggle('alt-scene', on); if (was !== on) setTimeout(() => { syncDockH(); resize(); }, 60); }

// ---------- 状態の問い合わせ ----------
function fzBusy() { return IS_FZ && (!!fz.act || fz.radarOn || fz.sizeOn); }
function fzWide() { return fz.radarOn || fz.sizeOn || !!(fz.act && fz.act.wide); }
function fzShadowExtra() { return fz.sizeOn ? 0.9 : 0; }
function fzHasVariant(v) { return fz.variant === v; }
function fzBlockPower() { if (!IS_FZ) return false; if (fz.act) fzStop(true); if (fz.radarOn || fz.sizeOn) fzOverlays(null, true); return false; }
function fzOnTab(tab) {
  if (!IS_FZ) return; const had = fzWide() || !!fz.act;
  if (fz.act && fz.act.tab !== tab) fzStop(true);
  if (tab !== 'see') { clearTimeout(fz.intro); fzOverlays(null, true); if (($('#noteCard').dataset.kind || '').startsWith('fz-') && !fz.act) renderNote(null); }
  if ((had || (narrow() && !fzPortrait())) && !fz.act) { fzSync(); focusOn([D.root], { pull: true }); }   /* 横向きのスマホは、カードをよけて右へ寄せた枠を真ん中へもどす */
}

// ---------- 動きの入口 ----------
function fzAction(id) {
  if (!IS_FZ) return;
  if (!(id === 'auto' && S.tab === 'fly') && S.tab !== 'see') setTab('see');
  if (id === 'about') { if (fz.act) fzStop(true); fzOverlays(null, true); renderFzAbout(); fzFrame(); return; }
  if (id === 'radar' || id === 'size') { if (fz.act) fzStop(true); const was = id === 'radar' ? fz.radarOn : fz.sizeOn; fzOverlays(was ? null : id); return; }
  fzOverlays(null, true);
  const same = fz.act && fz.act.id === id;
  if (fz.act) fzStop(true);
  if (same) { focusOn([D.root], { pull: true }); return; }
  stopOthers('alt');
  if (S.explode > 0.02) setExplode(0);
  if (S.mode !== 'normal') setMode('normal');
  if (S.power > 0) setPower(0, true);
  if (S.slow) setTimeScale(1);   /* 「ゆっくり」のままだと場面がほとんど進まない */
  if (S.isolated || D.parts.some(p => p.hidden && !(PARTS[p.key] && PARTS[p.key].variant))) { S.isolated = null; fzSetVariant(fz.variant, true); }   /* 1つだけ表示・非表示のまま場面に入らない */
  const a = fz.act = { id, t: 0, tab: S.tab };
  if (id === 'auto') { a.body = a.wide = true; if (fz.variant !== 'liq') fzSetVariant('liq'); }
  else if (id === 'torque') { a.body = a.wide = true; }
  else if (id === 'swash') { a.m = 'coll'; a.auto = true; }
  else if (id === 'load') { a.from = fz.variant; a.to = fz.variant === 'liq' ? 'gran' : 'liq'; }
  syncBodyMode(); renderFzNote(id); syncFzChips(); fzSceneClass();
  if (id === 'auto') fzAutoStart(a);
  else fzSceneFrame(id);
}
function fzTurned() {   // スマホを回したとき: いまの場面の枠を、新しい向きで決め直す
  if (S.mode === 'cut') { setView('inside'); return; } const a = fz.act; if (a && a.id === 'auto') return;
  if (a) fzSceneFrame(a.id); else if (fz.radarOn || fz.sizeOn) fzOverlays(fz.radarOn ? 'radar' : 'size'); else if (S.selected) focusOn(partsOf(S.selected.key).map(p => p.obj), { pull: true }); else { const sp = S.camSpring, dir = sp ? sp.p1.clone().sub(sp.q1) : camera.position.clone().sub(controls.target); fzFrame(dir.toArray(), !fzPortrait() && narrow() && $('#noteCard').hidden ? 1.4 : 1.12); }
}
function fzSceneFrame(id) {
  if (id === 'torque') { frameBox([-0.20, -0.06, -0.24], [0.20, 0.14, 0.40], [-0.46, 0.62, 0.70], fzPortrait() ? 1.02 : 0.92); }
  else if (id === 'swash' && fzPortrait()) frameBox([-0.075, -0.012, -0.075], [0.075, 0.095, 0.075], [-0.62, 0.52, -0.62], 0.84);   /* 縦の画面は、2本の揚力の矢印の先まで入れる */
  else if (id === 'swash' && narrow()) frameBox([-0.075, -0.012, -0.075], [0.075, 0.095, 0.075], [-0.62, 0.42, -0.66], 1.25);
  else if (id === 'swash') frameBox([-0.062, 0.0, -0.062], [0.062, 0.070, 0.062], [-0.62, 0.30, -0.70], innerWidth > 1500 ? 0.92 : 0.62);   /* 広い画面では寄りすぎて矢印が上に切れるので引く */
  else if (id === 'cover') frameBox([-0.16, -0.14, -0.18], [0.16, 0.06, 0.30], [-0.70, 0.46, -0.56], fzPortrait() ? 1.08 : 0.90);
  else if (id === 'load') frameBox([-0.20, -0.16, -0.16], [0.20, 0.06, 0.14], [-0.66, 0.24, -0.70], 1.12);
  else if (id === 'lamp') frameBox([-0.10, -0.155, 0.02], [0.10, -0.03, 0.14], [0.30, 0.24, 0.92], fzPortrait() ? 1.5 : 1.15);
}
function fzEnd(a) {   // 場面の後片付け（止めたときと、終わりまで進んだときで共通）
  for (const mo of D.motors) { mo.rpmTarget = null; mo.rpmRate = null; }
  for (const o of [...D.arrows.thrust, ...D.arrows.rot]) o.userData.forceHide = false;
  for (const p of D.parts) { if (p.anim) { p.anim = null; p.animReset = true; } setTint(p, PD_NEW, 0); }
  D.X.boom.transparent = false; D.X.boom.opacity = 1; D.X.boom.depthWrite = true; D.X.boom.needsUpdate = true;
  D.tailArrow.visible = false; if (fz.react) fz.react.visible = false; if (fz.lifts) for (const l of fz.lifts) l.visible = false; if (fz.fx) fz.fx.g.visible = false;
  for (const m of [D.X.lampR, D.X.lampY, D.X.lampB]) m.emissiveIntensity = 0; D.X.ledPanel.emissiveIntensity = 0.25;
  if (a.id === 'load' && !a.swapped && a.t > 0) fzSetVariant(a.to);
  if (a.body) { body.px = body.py = body.pz = body.tx = body.tz = body.wx = body.wz = body.vx = body.vz = body.vyF = body.yaw = 0; body.v.set(0, 0, 0); }
}
function fzStop(quiet) {
  if (!IS_FZ || !fz.act) return;
  const a = fz.act; fz.act = null; fzEnd(a); syncBodyMode(); syncFzChips();
  if ($('#noteCard').dataset.kind === 'fz-' + a.id) renderNote(null);
  fzSceneClass(); fzSync(); if (!quiet) focusOn([D.root], { pull: true });
}
function fzOverlays(id, quiet) {
  const was = fz.radarOn || fz.sizeOn; fz.radarOn = id === 'radar'; fz.sizeOn = id === 'size';
  D.radarG.visible = fz.radarOn; if (fz.person) fz.person.visible = fz.sizeOn; if (fz.ghost) fz.ghost.visible = fz.sizeOn;
  S.shadowDirty = S.csDirty = S.aoDirty = true; syncFzChips();
  if (id) {
    if (S.explode > 0.02) setExplode(0); if (S.power > 0) setPower(0, true); renderFzNote(id);
    if (id === 'radar') frameBox([-0.22, -0.16, -0.78], [0.22, 0.10, 1.04], [-0.84, 0.36, -0.30], 1.02);
    else { if (fz.person.userData.face) fz.person.userData.face(-0.9, -0.8); pdFrame([D.root, fz.person, fz.ghost], { pull: true, margin: fzPortrait() ? 1.0 : narrow() ? 0.78 : 1.1, dir: new THREE.Vector3(-0.74, 0.28, -0.60).normalize() }); }
  } else { if (['fz-radar', 'fz-size'].includes($('#noteCard').dataset.kind)) renderNote(null); if (!quiet && was) focusOn([D.root], { pull: true }); }
}
// 液剤⇔粒剤。付けていない側の部品は隠す
function fzSetVariant(v, all) {
  fz.variant = v; for (const p of D.parts) if (PARTS[p.key] && PARTS[p.key].variant) p.hidden = PARTS[p.key].variant !== v; else if (all) p.hidden = false;
  if (S.selected && PARTS[S.selected.key].variant && PARTS[S.selected.key].variant !== v) select(null);
  if (S.isolated && PARTS[S.isolated] && PARTS[S.isolated].variant && PARTS[S.isolated].variant !== v) S.isolated = null;
  applyVisibility(); buildList(); syncFzChips();
}
function syncFzChips() {
  for (const b of $$('[data-fz]')) { const id = b.dataset.fz, on = id === 'radar' ? fz.radarOn : id === 'size' ? fz.sizeOn : !!(fz.act && fz.act.id === id);
    if (on && !b.classList.contains('on') && b.offsetParent) { const r = b.parentElement; r.scrollTo({ left: b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' }); }   /* 横に送るボタン列で、いま動いている場面が端に隠れないように */
    b.classList.toggle('on', on); if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(on)); if (id === 'load') b.textContent = fz.variant === 'liq' ? '粒剤に付け替え' : '液剤に付け替え'; }
}

// ---------- 説明カード ----------
const FZ_LINK = (k) => `<a href="${FZ_SRC[k].url}" target="_blank" rel="noopener">${FZ_SRC[k].name}</a>`;
const fzRow = (k, v, src) => `<tr><th>${k}</th><td>${v}${src ? `<small>${src}</small>` : ''}</td></tr>`;
function renderFzAbout() {
  const html = `<p><b>エンジンで飛ぶ、農薬散布などのための産業用無人ヘリコプター。</b>大きなローター1つで浮き、尾の小さなローターで向きを保つ。2022年10月に発表された、自動飛行（オートパイロット）を備える機種（公式）。</p>
    <table class="pd-spec">
      ${fzRow('大きさ', '全長 3,665・全幅 770・全高 1,078 mm', '公式・全長はローターを含む')}${fzRow('ローター', 'メイン 3,115 mm・テール 550 mm', '公式')}
      ${fzRow('エンジン', '4サイクル水平対向2気筒 390 cc・20.6 kW', '公式・レギュラーガソリン')}${fzRow('重さ', '74.8 kg', '公式の取扱重量。燃料・オイル満タンと散布装置 L10 の本体を含み、散布タンクは除く')}
      ${fzRow('積む量', '液剤 16 L×2／粒剤 15 kg×2', '公式')}${fzRow('自動散布', '最高 25 km/h・幅 10 m', '公式・オートパイロットのとき。幅10 mはオプションのキットを付けた場合')}
      ${fzRow('型式認証', '第二種・第9号（令和7年9月12日）', '国土交通省の一覧。夜間・危険物の輸送・物件の投下')}
    </table>
    <h4>550クラスとのちがい</h4>
    <ul class="pd-diff"><li><b>回転数は変えない</b>：ローターはほぼ一定の速さで回り、羽根の角度を変えて上下・前後左右に動く</li><li><b>テールローターが要る</b>：大きなローター1つを回す反動を、尾の横向きの推力で打ち消す</li><li><b>エンジンと燃料</b>：電池ではなくガソリン。給油してすぐ次の飛行に移れる</li><li><b>1台の動力を分ける</b>：1つのエンジンの回転を、歯車と軸でメインとテールの両方へ配る</li><li><b>大きく重い</b>：25 kg以上なので、技能証明や手続きで重い機体の扱いになる</li></ul>
    <p class="caveat">この3Dモデルは、公式の図面・写真と技報のCAD図から起こした教材用の再現です。エンジンの中や配線、リンクのつながり、始動用バッテリーの位置は例や推定を含みます（各部品の解説に記載）。ローターの回る向き（上から見て時計回り）は、写真の羽根の向きなどからの読み取りです。実物の${Math.round(FZ_K * 100)}%の大きさで描いています。</p>
    <details class="pd-src"><summary>出典（${FZ_DATE}）</summary><ul>${['ap', 'news22', 'r', 'ts49', 'tr28', 'blade', 'news25', 'certList', 'motorfan', 'kyosoku'].map(k => `<li>${FZ_LINK(k)}</li>`).join('')}</ul></details>`;
  renderNote({ kind: 'fz-about', title: 'ヤマハ FAZER R AP', html, actions: [{ label: '自動で散布する', primary: true, fn: () => fzAction('auto') }, { label: '飛ぶしくみ', fn: () => fzAction('swash') }, { label: '中を見る', fn: () => fzAction('cover') }] });
}
const FZ_SWIPES = ['離陸', '散布開始', '着陸地点へ移動', '着陸'];
function renderFzNote(id) {
  const again = () => ({ label: 'もう一度', fn: () => { if (fz.act) fzStop(true); fzAction(id); } });
  const back = { label: 'もどす', fn: () => fzOverlays(null) };
  const N = {
    auto: () => ({ title: 'オートパイロットで散布', html: `<div class="wt-top"><ol class="fz-steps">${FZ_SWIPES.map((s, i) => `<li data-i="${i}">${s}</li>`).join('')}</ol><p id="fzState" class="pd-state" aria-live="polite">飛行の準備ができました</p>
      <label class="fz-swipe" id="fzSwipeBox"><span id="fzSwipeLbl">スワイプで離陸</span><input type="range" id="fzSwipe" min="0" max="100" value="0" aria-label="スワイプで次へ進む"></label>
      <div class="wt-hud" aria-live="off"><div><span>速さ</span><b id="fzSpd">0 km/h</b></div><div><span>高さ</span><b id="fzAlt">0 m</b></div><div><span>散布</span><b id="fzSpray">切</b></div><div><span>まいた広さ</span><b id="fzArea">0 a</b></div></div></div>
      <p>飛行中のおもな操作は、タブレットの<b>4回のスワイプ</b>です（公式）。その前に、ほ場を測って線を計画し、高さと速さを決め、段ごとに安全を確かめるのは人の仕事です。この図では、つまみを右へ動かすと進み、待っていても進みます。</p>
      <p>散布は最高 25 km/h・幅 10 m（公式。幅10 mはオプションのキットを付けた場合）。まいた広さの「a（アール）」は、1 a が 10 m 四方です。</p>
      <p class="caveat">田んぼは 30 m × 30 m の例で、端で散布を止めて折り返す形と速さ、エンジンをかける順番、散布の高さ（約2 m）、離陸の高さ（4 m）は図の例です。実際は人が近くに入らないことや風を確かめ、異常のときはすぐに操作を代われるように見守ります。</p>`, actions: [again()], onClose: () => fzStop() }),
    swash: () => ({ title: '羽根の角度で飛ぶ', html: `<p id="fzState" class="pd-state">2枚の角度を同時に大きくします…</p><p><b>コレクティブ</b>: スワッシュプレートが上がると、2枚の羽根の角度が同時に大きくなり、揚力が増えて上昇します。</p><p><b>サイクリック</b>: スワッシュプレートが傾くと、羽根の角度が1回転のあいだに大きくなったり小さくなったりして、回転面が傾き、その向きへ進みます。</p><p>前へ傾けるには、回転面の後ろ側を持ち上げます。ただ、羽根は力を受けてから約4分の1回転遅れて持ち上がるので、角度を最大にするのは後ろではなく、その手前の<b>右側</b>です。</p>
      <p class="caveat">橙の矢印は羽根ごとの揚力。動きは大きめに、回転はごくゆっくり描いています。リンクのつながり方は簡略で、角度の値は図の例です。</p>`,
      actions: [['coll', '上昇・下降'], ['fwd', '前へ'], ['right', '右へ'], ['tail', '機首の向き']].map(([m, label]) => ({ label, fn: () => { if (!fz.act || fz.act.id !== 'swash') fzAction('swash'); Object.assign(fz.act, { m, auto: false, t: 0 }); fzSwashView(m); } })), onClose: () => fzStop() }),
    torque: () => ({ title: 'テールローターの役目', html: `<p id="fzState" class="pd-state">ホバリング中…</p><p>エンジンがローターを時計回りに回すと、その<b>反動</b>で機体は反時計回り（機首が左）へ回ろうとします（橙の弧）。右側にあるテールローターが尾を<b>左へ押し</b>（青い矢印）、反動を打ち消します。</p><p>左へ押し続けると、機体は左へ流れようとします。そこで<b>マストを右へ2.5度傾け</b>て、ローターの揚力の一部で右へ引き、釣り合わせています（傾きは FAZER R の記載）。</p>
      <p class="caveat">「テールローターの力がない」場面は、しくみを見せるための図です。実機でこうなるのは故障のときで、たいへん危険な状態です。</p>`, actions: [again()], onClose: () => fzStop() }),
    cover: () => ({ title: '中を見る: 動力の通り道', html: `<p id="fzState" class="pd-state">カウルを開きます…</p><p>1台のエンジンの回転が、<b>ミッション</b>でゆっくりになって<b>マスト</b>からメインローターへ、もう一方は<b>ドライブシャフト</b>で尾まで届いてテールローターへ伝わります。</p><p>歯車と軸でつながっているので、2つのローターはいつも同じ割合で回ります。</p><p class="caveat">内部の並びは技報のCAD図（前の機種 FAZER）から。カウルの開き方は説明用で、実機の外し方とは違います。</p>`, actions: [again(), { label: 'エンジンを切って見る', fn: () => { fzStop(true); setMode('cut'); } }], onClose: () => fzStop() }),
    load: () => ({ title: '散布装置を付け替える', html: `<p id="fzState" class="pd-state">付け替えています…</p><p>左右のタンクと腹の下の装置を替えて、液体の薬剤にも、粒の薬剤や肥料にも使います。</p><table class="pd-spec">${fzRow('液剤（L10）', '16 L×2・ギヤポンプとフラットノズル', '公式・8.2 kg（タンクを含む）')}${fzRow('粒剤（L1A）', '15 kg×2・直径30 cmの回る円盤', '公式・8.0 kg（ホッパーを含む）')}</table><p>左右に同じ量を積むのは、重心を真ん中に保つためです。</p><p class="caveat">動きは説明用で、実際の取り付けの手順ではありません。</p>`, actions: [{ label: fz.act && fz.act.to === 'liq' ? '粒剤にする' : '液剤にもどす', fn: () => { if (fz.act) fzStop(true); fzAction('load'); } }], onClose: () => { if (fz.act) fzStop(); } }),
    lamp: () => ({ title: 'ランプで知らせる', html: `<p id="fzState" class="pd-state">ワーニングランプ…</p><p>遠くを飛ぶ機体の状態を、光で読み取ります。後ろの<b>ワーニングランプ</b>は赤・黄・青のLEDで、前の機種 FAZER では、燃料の警告や速度維持モードなどを色と点滅で伝えます（技報）。</p><p>後ろの脚の内側の緑の光は、FAZER R AP で加わった<b>自動フライトランプ</b>（公式）。名前から、自動で飛んでいることを周りに知らせるものと考えられます（推定）。</p><p class="caveat">どの色が何を表すかの一覧は公開資料で確認できなかったので、図は色を順に光らせているだけです。</p>`, actions: [again()], onClose: () => fzStop() }),
    radar: () => ({ title: 'レーダー', html: `<p>前と後ろのレーダーが障害物を、腹の下のレーダーが地面までの高さを測ります。</p><table class="pd-spec">${fzRow('前・後ろ', '15 m以内の障害物をランプで知らせ、ブレーキをかける制御も働く', 'FAZER R の記載')}${fzRow('下', 'ミリ波で高さを測り 1.5〜8 m に保つ', 'FAZER R の記載')}</table><p class="caveat">円錐は向きを示す概念図で、範囲の広さと長さは資料にありません。FAZER R AP の製品ページには、これらの数値の記載がありません。見つけるのを助ける装置で、見張りの代わりにはなりません。</p>`, actions: [back], onClose: () => fzOverlays(null) }),
    size: () => ({ title: '大きさをくらべる', html: `<p>同じ縮尺で、<b>身長170 cmの人</b>と、青い半透明の<b>550クラスのクアッド</b>（対角550 mm・約2.4 kg）を並べています。</p><p>ローターの直径は 3.1 m。回っている間、羽根の先は見えにくく、とても速く動いています。近づかないことが何より大切です。</p>`, actions: [back], onClose: () => fzOverlays(null) }),
  };
  renderNote(Object.assign({ kind: 'fz-' + id }, N[id]()));
  if (id === 'auto') { const r = $('#fzSwipe'), go = () => { if (+r.value >= 92) fzSwipeDone(); }; r.addEventListener('input', () => { if (fz.act) fz.act.touch = performance.now(); go(); }); let ptr = false; r.addEventListener('pointerdown', () => { ptr = true; if (fz.act) fz.act.kbd = false; }); r.addEventListener('change', () => { if (ptr && +r.value < 92) r.value = 0; ptr = false; });   /* 指やマウスは途中で離すと元へもどる。キーボードと読み上げは少しずつ進める */
    r.addEventListener('keydown', (e) => { if (!['ArrowRight', 'ArrowUp', 'PageUp', 'End'].includes(e.key)) return; e.preventDefault(); if (fz.act) { fz.act.touch = performance.now(); fz.act.kbd = true; } r.value = e.key === 'End' ? 100 : +r.value + 25; go(); }); }
}
function fzSwashView(m) { if (m === 'tail') frameBox([-0.02, -0.12, 0.28], [0.08, 0.04, 0.42], [0.86, 0.22, 0.46], 1.25); else fzSceneFrame('swash'); }

// ---------- 場面: オートパイロット散布 ----------
// 図の1目盛りは実物の0.2倍。25 km/h = 1.39/秒、幅10 m = 2.0。田んぼは x −3〜3・z −1.2〜−7.2（30 m四方）
const FZ_F = { V: 25 / 3.6 * FZ_K, VT: 15 / 3.6 * FZ_K, H1: 4 * FZ_K, HS: 2.2 * FZ_K, ACC: 0.55, FLOOR: -0.158 };
const FZ_SEG = [['l', -2, -1.2, -2, -6.0], ['a', -1, -6.0, Math.PI, -1], ['l', 0, -6.0, 0, -2.4], ['a', 1, -2.4, Math.PI, 1], ['l', 2, -2.4, 2, -7.0]];   // 直線 [x0,z0,x1,z1] と、半円 [中心x, 中心z, 始めの角, 回る向き（−1=右回り）]
const FZ_LEN = FZ_SEG.map(s => s[0] === 'l' ? Math.hypot(s[3] - s[1], s[4] - s[2]) : Math.PI), FZ_LTOT = FZ_LEN.reduce((a, b) => a + b, 0);
function fzPath(s) {
  let i = 0; s = clamp(s, 0, FZ_LTOT); while (i < FZ_SEG.length - 1 && s > FZ_LEN[i]) { s -= FZ_LEN[i]; i++; }
  const g = FZ_SEG[i]; if (g[0] === 'l') { const L = FZ_LEN[i], dx = (g[3] - g[1]) / L, dz = (g[4] - g[2]) / L; return { x: g[1] + dx * s, z: g[2] + dz * s, dx, dz, turn: 0, next: i < FZ_SEG.length - 1 ? L - s : 99 }; }
  const far = g[4] < 0, x = g[1] - Math.cos(s), z = g[2] + (far ? -1 : 1) * Math.sin(s); return { x, z, dx: Math.sin(s), dz: (far ? -1 : 1) * Math.cos(s), turn: g[4], next: 0 };   /* 左の列から右の列へ、田んぼの奥（far）と手前で折り返す */
}
function fzFx() {
  if (fz.fx) return fz.fx; const fx = fz.fx = { g: new THREE.Group() }, F = FZ_F.FLOOR;
  const flat = (w, h, col, x, z, y, op = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op === 1, polygonOffset: true, polygonOffsetFactor: -1 - y * 1000, polygonOffsetUnits: -1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, F + y, z); fx.g.add(m); return m; };
  flat(6.5, 6.5, 0x8a7a5c, 0, -4.2, 0.001); flat(6, 6, 0x5c6f4a, 0, -4.2, 0.002);
  { const pos = [], n = 5; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + 0.3, r = 0.022, w = 0.006, h = 0.075 - (k % 2) * 0.012; pos.push(-w * Math.sin(a), 0, w * Math.cos(a), w * Math.sin(a), 0, -w * Math.cos(a), r * Math.cos(a), h, r * Math.sin(a)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const nx = 46, nz = 46, im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), nx * nz), o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
    for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) { const h = Math.sin(x * 12.98 + z * 78.23) * 43758.54, r = h - Math.floor(h); o.position.set(-2.92 + x * 5.84 / (nx - 1), F + 0.002, -7.12 + z * 5.84 / (nz - 1) + (r - 0.5) * 0.03); o.rotation.y = r * 6.28; o.scale.setScalar(0.85 + r * 0.4); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(0.26 + r * 0.03, 0.46, 0.30 + r * 0.12)); i++; } im.frustumCulled = false; fx.g.add(im); }
  const fxCum = fx.cum = [];   // 線の上の位置 → まいた帯の三角形の数（ターンの間はまかない）
  { const n = 260, pos = [], idx = []; for (let k = 0; k <= n; k++) { const p = fzPath(FZ_LTOT * k / n); pos.push(p.x - p.dz, F + 0.05, p.z + p.dx, p.x + p.dz, F + 0.05, p.z - p.dx); if (k < n && !p.turn && !fzPath(FZ_LTOT * (k + 1) / n).turn) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } fxCum.push(idx.length); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); fx.band = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide })); fx.band.frustumCulled = false; fx.band.renderOrder = 2; fx.bandN = n; fx.g.add(fx.band); }   // まいたところ
  { const pts = []; for (let k = 0; k <= 200; k++) { const p = fzPath(FZ_LTOT * k / 200); pts.push(new THREE.Vector3(p.x, F + 0.09, p.z)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.09, gapSize: 0.06, transparent: true, opacity: 0.85 })); l.computeLineDistances(); fx.g.add(l); }
  { const m = new THREE.MeshBasicMaterial({ color: 0xef6a2d, transparent: true, opacity: 0.85, depthWrite: false }); const r = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.485, 72), m); r.rotation.x = -Math.PI / 2; r.position.y = F + 0.003; fx.g.add(r); }   // 離着陸地点
  { const N = 900, g = new THREE.BufferGeometry(); fx.p = new Float32Array(N * 3).fill(-9); fx.v = new Float32Array(N * 3); fx.life = new Float32Array(N); fx.pi = 0; fx.N = N; g.setAttribute('position', new THREE.BufferAttribute(fx.p, 3)); fx.pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdff3ff, size: 0.02, transparent: true, opacity: 0.75, depthWrite: false })); fx.pts.frustumCulled = false; fx.g.add(fx.pts); }
  fx.g.traverse(o => { o.userData.noPart = o.userData.noPick = o.userData.noAO = o.userData.noShadow = true; o.castShadow = false; }); scene.add(fx.g); return fx;
}
function fzDrops(dt, on) {   // 散布の粒: ノズルから出て、ローターの吹き下ろしで広がりながら落ちる
  const fx = fz.fx, F = FZ_F.FLOOR; if (on) { let n = Math.min(60, Math.round(700 * dt)); while (n-- > 0) { const i = fx.pi = (fx.pi + 1) % fx.N, k = i % 3; D.sg.localToWorld(_fzV.copy(D.nozzles[k])); const side = k === 0 ? 1 : k === 1 ? -1 : 0, sp = (Math.random() - 0.5) * 0.7 + side * 0.85; _fzV2.set(sp, 0, (Math.random() - 0.5) * 0.25).applyAxisAngle(_fzS.set(0, 1, 0), body.yaw); fx.p.set([_fzV.x, _fzV.y, _fzV.z], i * 3); fx.v.set([_fzV2.x, -0.35 - Math.random() * 0.35, _fzV2.z], i * 3); fx.life[i] = 1.4; } }
  for (let i = 0; i < fx.N; i++) if (fx.life[i] > 0) { fx.life[i] -= dt; const j = i * 3; fx.p[j] += fx.v[j] * dt; fx.p[j + 1] += fx.v[j + 1] * dt; fx.p[j + 2] += fx.v[j + 2] * dt; if (fx.p[j + 1] < F + 0.05 || fx.life[i] <= 0) { fx.life[i] = 0; fx.p[j + 1] = -9; } }
  fx.pts.geometry.attributes.position.needsUpdate = true;
}
function fzAutoStart(a) {
  Object.assign(a, { ph: 'ready', u: 0, step: 0, s: 0, v: 0, x: 0, y: 0, z: 0, yaw: 0, spd: 0, area: 0 });
  const fx = fzFx(); fx.g.visible = true; fx.band.geometry.setDrawRange(0, 0); fx.life.fill(0); fx.p.fill(-9); fx.pts.geometry.attributes.position.needsUpdate = true;
  for (const o of [...D.arrows.thrust, ...D.arrows.rot]) o.userData.forceHide = true;
  const tgt = new THREE.Vector3(0, 0.0, 0), d = fzPortrait() ? 2.5 : 1.75; fzCamTo(tgt.clone().addScaledVector(_fzV.set(-0.52, 0.40, 0.76).normalize(), d), tgt); fzStepUI(a);
}
function fzStepUI(a) { const w = FZ_WAIT[a.ph], cur = w != null || a.fin ? a.step : a.step - 1; /* 待っている間は次の段、動いている間はいまの段を光らせる */ for (const li of $$('.fz-steps li')) { const i = +li.dataset.i; li.classList.toggle('done', i < cur); li.classList.toggle('now', i === cur); } const box = $('#fzSwipeBox'); if (box) box.classList.toggle('off', w == null); const r = $('#fzSwipe'); if (r) { r.disabled = w == null; r.value = 0; } if (w != null) { fzText('#fzSwipeLbl', `スワイプで${FZ_SWIPES[a.step]}`); if (r) { r.setAttribute('aria-label', `${FZ_SWIPES[a.step]}（右へ動かすと進む）`); if (a.kbd) r.focus({ preventScroll: true }); } } }
const FZ_WAIT = { ready: 'spin', high: 'go', done: 'home', over: 'land' };   // スワイプを待つ段 → 次の段
function fzPhase(a, ph) { a.ph = ph; a.u = 0; a.touch = 0; a.from = { x: a.x, y: a.y, z: a.z, yaw: a.yaw }; fzStepUI(a); }
function fzSwipeDone() { const a = fz.act; if (!a || a.id !== 'auto' || FZ_WAIT[a.ph] == null) return; const n = FZ_WAIT[a.ph]; a.step++; fzPhase(a, n); }
const fzAng = (d) => Math.atan2(Math.sin(d), Math.cos(d));
function stepFzAuto(a, dt) {
  const ds = dt * (S.ts || 1), F = FZ_F, E = pdEase, mo = D.motors[0]; a.t += ds; a.u += ds;
  const px = a.x, py = a.y, pz = a.z, yw = a.yaw; let msg = '', spray = false, rpm = HOVER_RPM, rate = 3; const f0 = a.from;
  const mv = (T, x, y, z) => { const f = E(a.u / T); a.x = lerp(f0.x, x, f); a.y = lerp(f0.y, y, f); a.z = lerp(f0.z, z, f); return a.u >= T; };
  if (FZ_WAIT[a.ph] != null) {   // 待っていれば、つまみがひとりでに動いて進む
    const r = $('#fzSwipe'), idle = !a.touch || performance.now() - a.touch > 2500; if (idle && a.u > 2.6) { const k = clamp((a.u - 2.6) / 0.9, 0, 1); if (r) r.value = Math.round(k * 100); if (k >= 1) { fzSwipeDone(); } } }
  switch (a.ph) {
    case 'ready': rpm = 0; msg = '準備完了。測位・薬剤・燃料を確かめます'; break;
    case 'spin': rpm = HOVER_RPM * E(a.u / 2.2); rate = 5; msg = 'エンジンを始動し、ローターを決まった回転数まで上げます'; if (a.u > 2.8) fzPhase(a, 'climb'); break;
    case 'climb': msg = 'まっすぐ上昇（図では4 mまで）'; if (mv(3.0, 0, F.H1, 0)) fzPhase(a, 'high'); break;
    case 'high': msg = 'その場でホバリング。次のスワイプで散布を始めます'; break;
    case 'go': msg = '散布を始める地点へ移動'; if (mv(2.8, -2, F.HS, -1.2)) { fzPhase(a, 'spray'); a.s = 0; a.v = 0; } break;
    case 'spray': { const p0 = fzPath(a.s), vT = p0.turn ? F.VT : Math.min(F.V, Math.sqrt(F.VT * F.VT + 2 * F.ACC * p0.next)), end = Math.sqrt(2 * F.ACC * Math.max(0, FZ_LTOT - a.s)), want = Math.min(vT, end); a.v += clamp(want - a.v, -F.ACC * 1.6 * ds, F.ACC * ds); a.s = Math.min(FZ_LTOT, a.s + Math.max(a.v, 0.02) * ds);
      const p = fzPath(a.s); a.x = p.x; a.z = p.z; a.y = F.HS; a.yaw += fzAng(Math.atan2(-p.dx, -p.dz) - a.yaw) * (1 - Math.exp(-ds * 12)); spray = !p.turn && a.v > 0.1; if (!p.turn) a.area += Math.max(a.v, 0.02) * ds * 2 / (FZ_K * FZ_K) / 100;
      fz.fx.band.geometry.setDrawRange(0, fz.fx.cum[Math.max(0, Math.floor(a.s / FZ_LTOT * fz.fx.bandN) - 1)]); msg = p.turn ? '端で散布を止め、折り返してとなりの列へ' : '計画した線の上を、決めた高さと速さで散布'; if (FZ_LTOT - a.s < 0.004) fzPhase(a, 'done'); break; }
    case 'done': msg = '散布が終わりました。その場でホバリング'; break;
    case 'home': { const T = 10.4, hy = Math.atan2(-(0 - f0.x), -(0 - f0.z)); const f = clamp((a.u - 1.2) / (T - 2.4), 0, 1), k = E(f); a.x = lerp(f0.x, 0, k); a.z = lerp(f0.z, 0, k); a.y = lerp(f0.y, F.H1, E(a.u / 1.6)); a.yaw = a.u < T - 1.2 ? f0.yaw + fzAng(hy - f0.yaw) * E(a.u / 1.2) : hy + fzAng(-hy) * E((a.u - T + 1.2) / 1.2); msg = '離陸した地点へもどります'; if (a.u >= T) { a.yaw = 0; fzPhase(a, 'over'); } break; }
    case 'over': msg = '着陸地点の上でホバリング'; break;
    case 'land': msg = 'ゆっくり降下。左右のランナーが同時に着きます'; if (mv(3.8, 0, 0, 0)) fzPhase(a, 'stop'); break;
    case 'stop': rpm = 0; rate = 1.1; msg = '着陸。エンジンが止まります（止まりきるまで近づかない）'; if (a.u > 4.2) { a.fin = true; } break;
  }
  mo.rpmTarget = rpm; mo.rpmRate = rate;
  // 位置の変化から速さと傾きを作る: 前へ加速するときは機首を下げ、曲がるときは内側へ傾く
  const idt = 1 / Math.max(ds, 1e-4), vx = (a.x - px) * idt, vz = (a.z - pz) * idt, vy = (a.y - py) * idt, g = 9.81 * FZ_K, k = 1 - Math.exp(-ds * 5), c = Math.cos(a.yaw), s = Math.sin(a.yaw);
  a.vx = a.vx || 0; a.vz = a.vz || 0; const ax = (vx - a.vx) * idt, az = (vz - a.vz) * idt; a.vx = vx; a.vz = vz; a.axf = lerp(a.axf || 0, ax + vx * 0.10, k); a.azf = lerp(a.azf || 0, az + vz * 0.10, k);
  const af = -(s * a.axf + c * a.azf), ar = c * a.axf - s * a.azf, air = clamp(a.y / 0.12, 0, 1); body.tz = -clamp(af / g, -0.3, 0.3) * air; body.tx = clamp(ar / g, -0.42, 0.42) * air;
  body.px = a.x; body.py = a.y; body.pz = a.z; body.yaw = a.yaw; body.vyF = 0; body.v.set(vx, vy, vz); a.spd = Math.hypot(vx, vz);
  fz.want = { coll: a.y > 0.001 || a.ph === 'climb' ? clamp(vy * 6, -2, 2) + 1.2 * (1 / Math.cos(Math.hypot(body.tx, body.tz)) - 1) * 5 : -4, fwd: af / g * 8, right: ar / g * 8, tail: clamp(-fzAng(a.yaw - yw) * idt * 0.5, -1, 1) };
  fzDrops(ds, spray); D.X.ledPanel.emissiveIntensity = a.ph === 'ready' ? 0.25 : 2.2;
  a.hudT = (a.hudT || 0) - dt; if (a.hudT <= 0) { a.hudT = 0.12; if (fzPortrait()) a.farK = clamp(0.44 * innerHeight / Math.max(60, $('#dock').getBoundingClientRect().top - $('#noteCard').getBoundingClientRect().bottom), 1, 1.4);   /* 背の低い画面は、カードとドックの間が狭いぶん引く */ fzText('#fzState', msg); fzText('#fzSpd', `${Math.round(a.spd / FZ_K * 3.6)} km/h`); fzText('#fzAlt', `${(a.y / FZ_K).toFixed(1)} m`); fzText('#fzSpray', spray ? '散布中' : '切'); fzText('#fzArea', `${a.area.toFixed(1)} a`); }
  if (!S.camSpring) { const sh = wtCardShift(_fzS); const pt = fzPortrait(); if (pt) wtBandShiftV(sh, a, dt, 0.12); const tgt = _fzV.set(a.x, a.y * 0.8, a.z).add(sh), prev = _fzV2.copy(controls.target); controls.target.lerp(tgt, 1 - Math.exp(-dt * (pt ? 8 : 4)));
    camera.position.addScaledVector(prev.sub(controls.target).negate(), pt ? 0.92 : 0.86); { const wantD = a.ph === 'ready' || a.ph === 'spin' || a.ph === 'stop' ? 1.75 : a.ph === 'spray' ? 3.0 : 2.5, d = camera.position.distanceTo(controls.target), nd = d + (wantD * (pt ? 1.35 * (a.farK || 1) : 1) - d) * (1 - Math.exp(-dt * 0.9)); if (!a.zoomed) camera.position.sub(controls.target).multiplyScalar(nd / Math.max(d, 1e-3)).add(controls.target); } if (camera.position.y < 0.05) camera.position.y = 0.05; }
  if (a.fin) { a.step = 4; fzStepUI(a); fz.act = null; fzEnd(a); syncBodyMode(); syncFzChips(); fzSceneClass(); fzText('#fzState', '着陸しました（もう一度で最初から）'); fzSync(); focusOn([D.root], { pull: true }); if (narrow()) setTimeout(() => { if (!fz.act) fzTurned(); }, 220); }   /* スマホはカードが元の場所へもどってから、置き直す */
}

// ---------- 場面: 羽根の角度・テールローター・中を見る・付け替え・ランプ ----------
function stepFzSwash(a, dt) {
  a.t += dt; const mo = D.motors[0]; mo.rpmTarget = 60; mo.rpmRate = 4;
  if (a.auto) { const T = a.t % 22, m = T < 7 ? 'coll' : T < 14.5 ? 'fwd' : 'right'; a.m = m; }
  const w = Math.sin(a.t * 1.15), up = 0.5 - 0.5 * Math.cos(a.t * 0.55); let msg = '';
  fz.want = { coll: 0, fwd: 0, right: 0, tail: 0 };
  if (a.m === 'coll') { fz.want.coll = 6 * w; msg = w > 0 ? 'コレクティブ: スワッシュプレートが上がり、2枚の角度が同時に大きく → 上昇' : 'コレクティブ: スワッシュプレートが下がり、2枚の角度が同時に小さく → 下降'; }
  else if (a.m === 'fwd') { fz.want.fwd = 6 * Math.min(1, up * 2); msg = 'サイクリック（前へ）: 前へ傾ける。羽根の角度は右側で最大、左側で最小'; }
  else if (a.m === 'right') { fz.want.right = 6 * Math.min(1, up * 2); msg = 'サイクリック（右へ）: 右へ傾ける。羽根の角度は後ろ側で最大、前側で最小'; }
  else { fz.want.tail = w; msg = w > 0 ? '尾の羽根の角度を大きく → 尾を強く左へ押す → 機首は右へ' : '尾の羽根の角度を小さく → 反動が勝つ → 機首は左へ'; }
  fz.lifts.forEach((l, b) => { l.visible = a.m !== 'tail'; l.userData.setLength(0.012 + 0.0042 * Math.max(0, FZ_COLL0 + fz.pitch[b] + 1)); });
  D.tailArrow.visible = a.m === 'tail'; D.tailArrow.userData.setLength(0.035 + 0.022 * fz.c.tail); fzText('#fzState', msg);
}
function stepFzTorque(a, dt) {
  a.t += dt; const t = a.t, mo = D.motors[0]; mo.rpmTarget = HOVER_RPM; mo.rpmRate = 3; const on = t < 5 || t > 9.4; let msg;
  body.py = 0.09 * pdEase((t - 1) / 1.8); body.yawRate = dl(body.yawRate || 0, on ? 0 : 0.62, dt, 1.6); if (t > 9.4) body.yaw = dl(body.yaw, 0, dt, 1.5); else if (!on) body.yaw += body.yawRate * dt;
  if (t < 5) msg = 'テールローターが反動を打ち消し、機首の向きは変わりません'; else if (!on) msg = 'もしテールローターの力がないと… 反動で機首が左へ回り始めます'; else if (t < 14) msg = '力をもどすと、機首の向きを取りもどします'; else msg = 'マストの右への2.5度の傾きが、左へ押す力と釣り合います';
  fz.want = { coll: 0, fwd: 0, right: 0, tail: on ? (t > 9.4 ? clamp(body.yaw * 1.5, 0, 1) : 0) : -1 };
  D.tailArrow.visible = on && t > 1; D.tailArrow.userData.setLength(0.06 + 0.04 * fz.c.tail); fz.react.visible = t > 1;
  if (t > 14 && !a.front) { a.front = true; frameBox([-0.32, -0.10, -0.2], [0.32, 0.20, 0.2], [0.02, 0.10, -1], 1.05); }
  for (const o of D.arrows.rot) o.visible = true; fzText('#fzState', msg);
}
const FZ_DRIVE = [['engine', ['engine', 'cylinder', 'piston', 'crank'], 'エンジンが回転の力を生みます'], ['transmission', ['transmission'], 'ミッションが回転をゆっくりにして、大きな力にします'], ['mast', ['mast', 'head', 'grip', 'blade'], 'マストからメインローターへ（840回転/分）'], ['shaft', ['driveShaft'], 'もう一方は、テールの中のドライブシャフトで後ろへ'], ['tail', ['tailGear', 'tailRotor'], '尾のギアケースで横向きに変えて、テールローターへ']];
function stepFzCover(a, dt) {
  a.t += dt; const t = a.t, k = pdEase(t / 1.6), mo = D.motors[0]; mo.rpmTarget = t > 1.6 ? 160 : 0; mo.rpmRate = 2;
  const Q0 = new THREE.Quaternion(), set = (p, x, y, z) => { p.anim = { pos: new THREE.Vector3(x, y, z).divideScalar(FZ_K).multiplyScalar(k), quat: Q0 }; };
  set(D.cowls[0], -0.16, 0, 0); set(D.cowls[1], 0.16, 0, 0); set(D.grillePart, 0, 0.02, -0.15); D.tanks.concat(D.hoppers).forEach(p => set(p, Math.sign(p.meshes[0].position.x || p.meshes[0].getWorldPosition(_fzV).x || 1) * 0.26, 0, 0));
  D.X.boom.transparent = true; D.X.boom.opacity = 1 - 0.78 * k; D.X.boom.depthWrite = k < 0.5; D.X.boom.needsUpdate = !a.bm; a.bm = true;
  const i = Math.floor((t - 1.8) / 2.6); if (i !== a.i) { a.i = i; const on = i >= 0 ? FZ_DRIVE[i % (FZ_DRIVE.length + 1)] : null; for (const p of D.parts) if (FZ_DRIVE.some(d => d[1].includes(p.key))) setTint(p, FZ_ORANGE, !on ? 0 : on[1].includes(p.key) ? 1 : 0); a.msg = on ? on[2] : i < 0 ? 'カウルを開きます…' : '1台のエンジンが、2つのローターを同時に回しています'; }
  fz.want = { coll: 0, fwd: 0, right: 0, tail: 0 }; fzText('#fzState', a.msg);
}
const FZ_ORANGE = new THREE.Color(0xef6a2d);
function stepFzLoad(a, dt) {
  a.t += dt; const t = a.t, T = 1.7, out = t < T, k = out ? pdEase(t / T) : 1 - pdEase((t - T) / T), Q0 = new THREE.Quaternion();
  if (!out && !a.swapped) { a.swapped = true; fzSetVariant(a.to); }
  const L = (out ? a.from : a.to) === 'liq', tk = L ? D.tanks : D.hoppers, un = L ? [D.pumpPart, D.boomP] : [D.granPart];
  tk.forEach((p, i) => { p.anim = { pos: new THREE.Vector3((i ? 1 : -1) * 0.16 * k / FZ_K, 0, 0), quat: Q0 }; }); un.forEach(p => { p.anim = { pos: new THREE.Vector3(0, 0, -0.22 * k / FZ_K), quat: Q0 }; });
  fzText('#fzState', out ? `${a.from === 'liq' ? '液剤' : '粒剤'}の装置を外します` : `${a.to === 'liq' ? '液剤' : '粒剤'}の装置を付けます`);
  if (t >= T * 2) { fz.act = null; fzEnd(a); syncBodyMode(); syncFzChips(); fzText('#fzState', a.to === 'liq' ? '液剤の散布装置 L10 が付きました' : '粒剤の散布装置 L1A が付きました'); }
}
function stepFzLamp(a, dt) {
  a.t += dt; const X = D.X, i = Math.floor(a.t / 1.6) % 4, bl = (a.t % 0.8) < 0.5 ? 1 : 0.05; [X.lampR, X.lampY, X.lampB].forEach((m, k) => { m.emissiveIntensity = i === k ? 3.2 * bl : 0; }); X.ledPanel.emissiveIntensity = i === 3 ? 2.6 : 0.2;
  fzText('#fzState', ['ワーニングランプ: 赤', 'ワーニングランプ: 黄', 'ワーニングランプ: 青', '自動フライトランプ: 緑'][i]);
}

// 飛行の原理の表示（基数の%のかわりに、3つの操作の効き具合）
function fzFlightTab() { const c = fz.c, w = (v, a, b, z) => Math.abs(v) < 0.25 ? z : v > 0 ? a : b, cell = (n, s, on) => `<div class="${on ? 'up' : ''}"><b>${n}</b>${s}</div>`, f = S.flight, cyc = f === 'pitch' ? w(c.fwd, '前へ傾ける', '後ろへ傾ける', '水平') : f === 'roll' ? w(c.right, '右へ傾ける', '左へ傾ける', '水平') : '水平';
  return cell('回転数', 'ほぼ一定', false) + cell('コレクティブ', w(c.coll, '角度を大きく', '角度を小さく', 'そのまま'), Math.abs(c.coll) >= 0.25) + cell('サイクリック', cyc, cyc !== '水平') + cell('テールローター', w(c.tail * 2, '強く押す', '弱く押す', '反動と釣り合う'), Math.abs(c.tail) >= 0.125); }

// ---------- 毎フレーム ----------
function stepFz(dt) {
  if (S.explode > 0.02 && (fz.act || fz.radarOn || fz.sizeOn)) { const w = fzWide(), k = $('#noteCard').dataset.kind; if (fz.act) fzStop(true); fzOverlays(null, true); if (['fz-radar', 'fz-size'].includes(k)) renderNote(null); if (w) { fzSync(); focusOn([D.root], { pull: true }); } }   /* 分解を始めたら場面を閉じ、遠くを見ていた視点を機体へもどす */
  { const sup = fz.sizeOn || fz.radarOn || !!fz.act; if (sup !== fz._sup) { fz._sup = sup; S.labelsSuppressed = sup; } }
  const a = fz.act, mo = D.motors[0]; fz.want = null;
  if (a) ({ auto: stepFzAuto, swash: stepFzSwash, torque: stepFzTorque, cover: stepFzCover, load: stepFzLoad, lamp: stepFzLamp })[a.id](a, dt);
  if (a && a.id !== 'auto') { const q = a.t > 24; if (q !== !!a.quiet) { a.quiet = q; const e = $('#fzState'); if (e) e.setAttribute('aria-live', q ? 'off' : 'polite'); } }   /* 同じ説明のくり返しは、2周目から読み上げない */
  const on = mo.rpm > 600;
  if (!fz.want) {   // 「とばす」: 機体の動きから、いまの3つの操作を求める
    const st = body.stick; fz.want = !on ? { coll: -4, fwd: 0, right: 0, tail: 0 } : body.mode === 'demo' ? { coll: S.flight === 'climb' ? 2.6 * Math.sin(body.t * 1.1) : 0, fwd: S.flight === 'pitch' ? 4 * Math.cos(body.t) : 0, right: S.flight === 'roll' ? 4 * Math.cos(body.t) : 0, tail: S.flight === 'yaw' ? 0.8 : 0 }
      : { coll: clamp((body.vy || 0) * 14, -2.5, 2.5), fwd: clamp(-body.tz * 14 - body.wz * 2, -5, 5), right: clamp(body.tx * 14 + body.wx * 2, -5, 5), tail: st.active ? st.yaw : 0 };
  }
  const c = fz.c, k = 1 - Math.exp(-dt * 7); for (const q of ['coll', 'fwd', 'right', 'tail']) c[q] += (fz.want[q] - c[q]) * k;
  D.liftK = 1 + c.coll / 12;
  // スワッシュプレート（高さと傾き）→ サーボの棒 → 羽根の角度
  const dy = c.coll * 1.6 / 1000, rx = -c.fwd * 0.026, rz = -c.right * 0.026; if (!D.swashPart._q) D.swashPart._q = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() }; D.swashPart._q.pos.set(0, dy, 0); D.swashPart._q.quat.setFromEuler(new THREE.Euler(rx, 0, rz)); D.swashPart.anim = D.swashPart._q;
  D.swUp.rotation.y = mo.angle; for (const s of D.servos) s.rod.position.y = dy - Math.sin(s.a) * 0.062 * rx + Math.cos(s.a) * 0.062 * rz;
  fz.pitch = fz.pitch || [0, 0]; D.grips.forEach((g, b) => { const th = mo.angle + b * Math.PI, dx = -Math.sin(th), dz = -Math.cos(th); fz.pitch[b] = c.coll + c.fwd * dx + c.right * dz; g.rotation.z = FZ_R(FZ_COLL0 - 4 + fz.pitch[b]); });
  { const th = mo.angle; D.stab.rotation.z = (-c.fwd * Math.sin(th) * 0.0 + c.fwd * Math.cos(th + Math.PI / 2) + c.right * Math.sin(th + Math.PI / 2)) * 0.02; }
  for (const r of D.rods) { const th = mo.angle, h = r.s * (c.fwd * Math.cos(th) + c.right * Math.sin(th)) * 0.0016; r.m.userData.y0 = r.m.userData.y0 ?? r.m.position.y; r.m.position.y = r.m.userData.y0 + dy + h; }
  // テールローター（メインと歯車でつながる。割合は図の例）と、速く回るときの残像
  const w = mo.rpm * D.spinK / 60 * Math.PI * 2 * dt * (S.ts || 1); fz.tailA = (fz.tailA + w * 5.6) % (Math.PI * 2); D.tr.rotation.x = fz.tailA; for (const f of D.tFe) f.rotation.y = FZ_R(8 + 9 * c.tail);
  const dpf = mo.rpm * D.spinK * (S.ts || 1) * 0.1, fade = (m, q) => { const tr = q > 0.01; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = 1 - 0.85 * q; };
  fade(D.tMat, smoothstep(30, 90, dpf * 5.6)); D.tDisc.material.opacity = smoothstep(24, 72, dpf * 5.6) * 0.8; fade(D.stabMats, smoothstep(30, 90, dpf)); D.stabDisc.material.opacity = smoothstep(24, 72, dpf) * 0.22;
  // クランク: 断面では止まっていてもゆっくり回して、ピストンの動きを見せる
  fz.crankA = (fz.crankA + (S.mode === 'cut' && !on ? (reduceMotion ? 0 : 1.8 * dt) : Math.min(0.5, w * 7.1))) % (Math.PI * 2); D.setCrank(fz.crankA);
  if (S.mode === 'cut' && !on && !reduceMotion) S.csDirty = S.aoDirty = true;
  if (fz.variant === 'gran' && on) { fz.spinA += dt * 30 * (S.ts || 1); D.spin.rotation.y = fz.spinA; }
  // 傾けたとき、ランナーや尾の先が床に入らない
  if ((body.mode === 'free' || body.mode === 'demo') && Math.abs(body.tx) + Math.abs(body.tz) > 0.02) { D.root.rotation.set(body.tz, body.yaw, -body.tx, 'YXZ'); D.root.position.set(body.px, body.py, body.pz); D.root.updateMatrixWorld(true); const low = wtLow(fz._gear, 3); if (low < ALT_FLOOR) body.py += ALT_FLOOR - low; }
  if (a) S.shadowDirty = S.csDirty = S.aoDirty = true;
}

// ---------- 起動 ----------
function initFz() {
  for (const b of $$('[data-fz]')) b.addEventListener('click', () => fzAction(b.dataset.fz));
  fz.person = buildPerson(); fz.person.scale.setScalar(FZ_K); fz.person.position.set(-0.36, -0.158, -0.18); fz.person.visible = false; scene.add(fz.person);
  fz.ghost = pd6bQuadGhost(); fz.ghost.scale.setScalar(FZ_K); fz.ghost.position.set(-0.30, -0.158 + 0.156 * FZ_K, 0.22); fz.ghost.visible = false; scene.add(fz.ghost);
  fz.lifts = D.grips.map(g => { const l = arrowMesh(0xef6a2d, 0.03, 0.0016); l.scale.setScalar(1 / FZ_K); l.position.set(0, 0.03, -0.30); l.visible = false; g.parent.add(l); return l; });
  { const z = () => { if (fz.act) fz.act.zoomed = true; }; canvas.addEventListener('wheel', z, { passive: true }); canvas.addEventListener('touchmove', e => { if (e.touches.length > 1) z(); }, { passive: true }); }   /* 自分で寄り引きしたら、場面のあいだは距離を勝手にもどさない */
  $('#noteClose').addEventListener('click', () => { if (narrow() && !fzPortrait()) setTimeout(() => { if (!fzBusy()) fzTurned(); }, 200); });   /* 横向き: カードをよけていた機体を真ん中へもどす */
  fz.react = rotationArc(1, 0.17); fz.react.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.color.set(0xef6a2d); } o.userData.noPart = o.userData.noPick = o.userData.noAO = true; }); fz.react.position.y = -0.02; fz.react.visible = false; D.root.add(fz.react);
  fz._gear = D.parts.filter(p => ['skid', 'wheel', 'tailSkid', 'tailRotor', 'nozzle', 'antenna'].includes(p.key)).map(p => p.obj);
  let v = new URLSearchParams(location.search).get('fzv') === 'gran' ? 'gran' : 'liq'; const q = new URLSearchParams(location.search), pk = q.get('p') || q.get('iso'); if (pk && PARTS[pk] && PARTS[pk].variant) v = PARTS[pk].variant;
  fzSetVariant(v); stepFz(0); fzFrame(null, 1.2);
  if (!SHARE_KEYS.some(k => q.has(k))) fz.intro = setTimeout(() => { if (!$('#noteCard').dataset.kind && S.tab === 'see' && !fz.act) { renderFzAbout(); fzFrame(); } }, 900);
}
