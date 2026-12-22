/* ========== 館長廣播：薪資試算版（跟白紙書房、白紙六法、白紙技檢同一套） ==========
   資料放在白紙書房的 Firebase：config/broadcast（書房）、config/broadcast_liufa（六法）、config/broadcast_jijian（技檢）、config/broadcast_salary（薪資試算，五個頁面共用）
   讀者：不載入 Firebase，直接讀一份公開文件，最多每 20 分鐘讀一次；按 × 關掉的那則不再出現
   館長：網址加上 ?bcadmin 打開發布面板（登入碼要先加進 config/admins 的 authUids） */
(() => {
  const SITE = 'salary';
  const NAME = { shufang: '白紙書房', liufa: '白紙六法', jijian: '白紙技檢', salary: '薪資試算' };
  const DOC = { shufang: 'broadcast', liufa: 'broadcast_liufa', jijian: 'broadcast_jijian', salary: 'broadcast_salary' };
  const CFG = { apiKey: 'AIzaSyB1LsbiaculA_vJQhet-wvXD5UNKfeMsxE', authDomain: 'baizhi-shufang.firebaseapp.com', projectId: 'baizhi-shufang', appId: '1:588185513582:web:3c7e49d153b2fcbf59807f' };
  /* 站內頁面：都是完整網址，所以同時發到其他站也能用（首頁的網址最短，要放最後面） */
  const HOME = 'https://keigo733-nn.github.io/salary/';
  const INSITE = [['categories.html', '國考類科選擇器', '看類科 ›'], ['teacher.html', '教師薪資試算', '去試算 ›'], ['military.html', '軍人薪資試算', '去試算 ›'], ['nurse-social-worker.html', '護理師、社工師薪資試算', '去試算 ›'], ['', '公務人員薪資試算（首頁）', '去試算 ›']]
    .map(([f, label, btn]) => ({ label, ph: '', pre: HOME + f, btn, need: false, noInput: true, make: () => HOME + f }));
  const LS = 'bz:bc:' + SITE, EVERY = 20 * 60e3;
  const st = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const put = p => { try { localStorage.setItem(LS, JSON.stringify({ ...st(), ...p })); } catch (e) {} };
  const okLink = l => !l || /^https:\/\/[^\s<>"]+$/.test(l) || /^#[a-z]+(\?[^\s<>"]*)?$/.test(l);
  const val = x => !x ? null : x.stringValue ?? (x.integerValue != null ? Number(x.integerValue) : (x.doubleValue ?? (x.timestampValue ? Date.parse(x.timestampValue) : null)));
  async function fetchBc() {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents/config/${DOC[SITE]}?key=${CFG.apiKey}`, { cache: 'no-store' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('bc ' + r.status);
    const f = (await r.json()).fields || {};
    return { id: val(f.id) || '', text: val(f.text) || '', link: val(f.link) || '', until: val(f.until) };
  }
  const live = b => !!(b && b.text && !(b.until && Date.now() > b.until));
  const linkLabel = l => /youtu\.?be/.test(l) ? '看影片 ›' : (INSITE.find(k => l.startsWith(k.pre))?.btn || '看看 ›');
  const css = document.createElement('style');
  css.textContent = `.bzbc{display:grid;grid-template-columns:1fr auto;grid-template-areas:"tag close" "text text" "link link";row-gap:6px;column-gap:8px;align-items:center;margin:12px 0 14px;padding:10px 10px 10px 14px;border:1px solid rgba(127,127,127,.28);border-left:3px solid #E0592A;border-radius:12px;background:var(--card,rgba(255,255,255,.7));color:inherit;font-size:.92rem;line-height:1.55}
.bzbc-tag{grid-area:tag;justify-self:start;font-size:.75rem;font-weight:700;color:#E0592A;letter-spacing:.04em}
.bzbc-t{grid-area:text;white-space:pre-wrap}.bzbc.has-link .bzbc-t{cursor:pointer}
.bzbc-a{grid-area:link;justify-self:end;font-weight:600;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.bzbc-x{grid-area:close;border:0;background:none;font:inherit;font-size:1.2rem;line-height:1;padding:2px 6px;color:inherit;opacity:.6;cursor:pointer}
.bzbc-ov{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px}
.bzbc-pn{width:min(460px,100%);max-height:92vh;overflow:auto;background:var(--card,#fff);color:var(--text,#222);border-radius:16px;padding:18px 18px 14px;box-shadow:0 12px 40px rgba(0,0,0,.3);font-size:.95rem;line-height:1.6}
.bzbc-pn h2{margin:0 0 4px;font-size:1.15rem}.bzbc-pn .s{font-size:.85rem;opacity:.75}
.bzbc-pn label{display:block;margin:12px 0 4px;font-weight:600}
.bzbc-pn textarea,.bzbc-pn input[type=text],.bzbc-pn input[type=url],.bzbc-pn select{width:100%;box-sizing:border-box;font:inherit;padding:8px 10px;border:1px solid rgba(127,127,127,.4);border-radius:10px;background:transparent;color:inherit}
.bzbc-pn .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.bzbc-pn .r label{margin:0;font-weight:400;display:flex;gap:6px;align-items:center}
.bzbc-pn .btns{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:16px}
.bzbc-pn button{font:inherit;padding:8px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.45);background:transparent;color:inherit;cursor:pointer}
.bzbc-pn button.p{background:#E0592A;border-color:#E0592A;color:#fff}.bzbc-pn button:disabled{opacity:.5}
.bzbc-pn .now{margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(127,127,127,.1);font-size:.88rem}
.bzbc-pn code{font-size:.85rem;word-break:break-all}
body.qshot .bzbc{display:none!important}.bzbc-pn select option{background:var(--card,#fff);color:var(--text,#222)}.bzbc-pn select,.bzbc-pn input,.bzbc-pn textarea{font-size:16px!important;min-height:0}
@media print{.bzbc{display:none!important}}`;
  document.head.append(css);
  /* ---------- 讀者看到的那一條 ---------- */
  const el = document.createElement('div'); el.className = 'bzbc'; el.setAttribute('role', 'status');
  el.innerHTML = '<span class="bzbc-tag">館長廣播</span><button type="button" class="bzbc-x" aria-label="關閉這則廣播">×</button><span class="bzbc-t"></span><a class="bzbc-a" hidden></a>';
  let cur = null;
  const open = () => { const l = cur?.link; if (!l) return; if (l[0] === '#') location.hash = l; else if (l.startsWith(HOME)) location.href = l; else window.open(l, '_blank', 'noopener'); };
  el.querySelector('.bzbc-t').onclick = open; el.querySelector('.bzbc-a').onclick = e => { e.preventDefault(); open(); };
  el.querySelector('.bzbc-x').onclick = () => { put({ seen: cur?.id }); el.remove(); cur = null; };
  function place() {                                     // 放在頁首下面、表格上面
    const h = document.querySelector('header.top');
    if (!h || !cur) { el.remove(); return; }
    if (h.nextElementSibling !== el) h.insertAdjacentElement('afterend', el);
  }
  function render(b) {
    cur = live(b) && st().seen !== b.id && okLink(b.link) ? b : null;
    if (!cur) { el.remove(); return; }
    el.querySelector('.bzbc-t').textContent = cur.text;
    const a = el.querySelector('.bzbc-a'); a.hidden = !cur.link; el.classList.toggle('has-link', !!cur.link);
    if (cur.link) { a.textContent = linkLabel(cur.link); a.href = cur.link; }
    place();
  }
  async function refresh(force) {
    const s = st();
    if (s.b !== undefined) render(s.b);
    if (!force && s.at && Date.now() - s.at < EVERY) return;
    try { const b = await fetchBc(); put({ b, at: Date.now() }); render(b); } catch (e) {}
  }
  refresh(false);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(false); });
  /* ---------- 館長的發布面板：網址加上 ?bcadmin ---------- */
  if (!new URLSearchParams(location.search).has('bcadmin')) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ov = document.createElement('div'); ov.className = 'bzbc-ov';
  ov.innerHTML = '<div class="bzbc-pn"><h2>館長廣播・' + NAME[SITE] + '</h2><p class="s">連線中…</p></div>';
  const close = () => { ov.remove(); const u = new URL(location.href); u.searchParams.delete('bcadmin'); history.replaceState(null, '', u.pathname + u.search + u.hash); };
  ov.onclick = e => { if (e.target === ov) close(); };
  const show = () => document.body.append(ov);
  document.body ? show() : addEventListener('DOMContentLoaded', show);
  const pn = ov.firstElementChild;
  (async () => {
    let fs, db, uid;
    try {
      const base = 'https://www.gstatic.com/firebasejs/10.12.2';
      const [{ initializeApp, getApps }, { getAuth, signInAnonymously }, F] = await Promise.all([import(base + '/firebase-app.js'), import(base + '/firebase-auth.js'), import(base + '/firebase-firestore.js')]);
      // 跟六法的截圖回報用同一個名字：六法和技檢在同一個網域，同一台裝置就是同一組登入碼
      const app = getApps().find(a => a.name === 'liufa') || initializeApp(CFG, 'liufa');
      uid = (await signInAnonymously(getAuth(app))).user.uid; fs = F; db = F.getFirestore(app);
    } catch (e) { pn.innerHTML = '<h2>館長廣播</h2><p>連不上資料庫，請檢查網路後重新整理。</p><div class="btns"><button type="button" id="bcX">關閉</button></div>'; pn.querySelector('#bcX').onclick = close; return; }
    let admins = [];
    try { const a = await fs.getDoc(fs.doc(db, 'config', 'admins')); admins = a.data()?.authUids || []; } catch (e) {}
    if (!admins.includes(uid)) {
      pn.innerHTML = `<h2>館長廣播・${NAME[SITE]}</h2><p>這台裝置還不是館長。第一次使用：把下面這串登入碼加進 Firebase 後台 <b>config/admins</b> 的 <b>authUids</b> 清單，再重新整理這一頁。</p><p><code>${esc(uid)}</code></p><div class="btns"><button type="button" id="bcCp">複製登入碼</button><button type="button" id="bcX">關閉</button></div>`;
      pn.querySelector('#bcCp').onclick = async () => { try { await navigator.clipboard.writeText(uid); pn.querySelector('#bcCp').textContent = '已複製'; } catch (e) {} };
      pn.querySelector('#bcX').onclick = close; return;
    }
    const SITES = ['salary', 'shufang', 'liufa', 'jijian'];
    async function readAll() { const o = {}; await Promise.all(SITES.map(async s => { try { const d = await fs.getDoc(fs.doc(db, 'config', DOC[s])); o[s] = d.exists() ? d.data() : null; } catch (e) { o[s] = null; } })); return o; }
    async function draw() {
      const all = await readAll(), me = all[SITE], meLive = live(me);
      const same = meLive ? SITES.filter(s => s !== SITE && live(all[s]) && all[s].id === me.id) : [];
      const fmt = b => live(b) ? `「${esc(b.text)}」${b.until ? `，到 ${new Date(b.until).getMonth() + 1}/${new Date(b.until).getDate()}` : '，一直顯示'}` : '沒有';
      pn.innerHTML = `<h2>館長廣播・${NAME[SITE]}</h2>
        <div class="now">${SITES.map(s => `<div>${NAME[s]}：${fmt(all[s])}</div>`).join('')}</div>
        <form id="bcF">
          <label for="bcT">內容（最多 60 字）</label><textarea id="bcT" rows="2" maxlength="60" required placeholder="例如：總預算三讀了，116 年加薪 4% 已經更新"></textarea>
          <label>發到哪裡</label><div class="r"><label><input type="radio" name="bcS" value="one" checked>只發${NAME[SITE]}</label><label><input type="radio" name="bcS" value="all">同時發到薪資試算、書房、六法、技檢</label></div>
          <label for="bcK">連結</label><select id="bcK"><option value="">不放連結</option>${INSITE.map((k, i) => `<option value="in${i}">${esc(k.label)}</option>`).join('')}<option value="url">網址（例如影片）</option></select>
          <input id="bcV" type="text" maxlength="200" hidden autocomplete="off">
          <p class="s" id="bcH"></p>
          <label for="bcD">顯示多久</label><select id="bcD"><option value="3">3 天</option><option value="7" selected>7 天</option><option value="14">14 天</option><option value="30">30 天</option><option value="0">一直顯示，直到我撤下</option></select>
          <div class="btns">${meLive ? `<button type="button" id="bcOff">撤下${NAME[SITE]}這則</button>` : ''}${same.length ? `<button type="button" id="bcOffAll">連同${same.map(s => NAME[s]).join('、')}一起撤下</button>` : ''}<button type="button" id="bcX">關閉</button><button type="submit" class="p" id="bcP">發布</button></div>
        </form>`;
      const $ = s => pn.querySelector(s), K = $('#bcK'), V = $('#bcV');
      const sync = () => {
        const all3 = pn.querySelector('input[name=bcS]:checked').value === 'all';
        const k = K.value; V.hidden = !k || (k.startsWith('in') && !!INSITE[+k.slice(2)].noInput);
        V.placeholder = k === 'url' ? 'https://youtu.be/...' : k ? INSITE[+k.slice(2)].ph : '';
        $('#bcH').textContent = all3 ? '四個站都會看到同一則。' : '薪資試算五個頁面都會看到。';
      };
      pn.querySelectorAll('input[name=bcS]').forEach(r => r.onchange = sync); K.onchange = sync; sync();
      $('#bcX').onclick = close;
      const writeTo = async (sites, b) => { const w = fs.writeBatch(db); for (const s of sites) b ? w.set(fs.doc(db, 'config', DOC[s]), b) : w.delete(fs.doc(db, 'config', DOC[s])); await w.commit(); };
      const done = async m => { put({ at: 0, seen: null }); await refresh(true); await draw(); const h = $('#bcH'); if (h) h.textContent = m; };
      const fail = () => { $('#bcH').textContent = '沒有成功：請確認網路，或 Firebase 規則已經加上薪資試算的廣播（config/broadcast_salary）。'; };
      const two = (b, fn) => b.onclick = async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再按一次確定'; return; } b.disabled = true; try { await fn(); } catch (e) { fail(); b.disabled = false; } };
      if ($('#bcOff')) two($('#bcOff'), async () => { await writeTo([SITE], null); await done('撤下了。'); });
      if ($('#bcOffAll')) two($('#bcOffAll'), async () => { await writeTo([SITE, ...same], null); await done('一起撤下了。'); });
      $('#bcF').onsubmit = async e => {
        e.preventDefault();
        const text = $('#bcT').value.trim().slice(0, 60), k = K.value, v = V.value.trim(), days = +$('#bcD').value || 0;
        if (!text) return;
        let link = '';
        if (k === 'url') { if (!/^https:\/\/\S+$/.test(v)) { $('#bcH').textContent = '網址要用 https:// 開頭'; return; } link = v; }
        else if (k) { if (!v && INSITE[+k.slice(2)].need) { $('#bcH').textContent = '填一下要打開哪一頁'; return; } link = INSITE[+k.slice(2)].make(v); }
        const sites = pn.querySelector('input[name=bcS]:checked').value === 'all' ? SITES : [SITE];
        const b = { id: 'b' + Date.now(), text, link, until: days ? Date.now() + days * 864e5 : null };
        $('#bcP').disabled = true;
        try { await writeTo(sites, b); await done(sites.length > 1 ? '發布了：四個站都會看到。' : `發布了：打開${NAME[SITE]}就會看到。`); }
        catch (err) { fail(); $('#bcP').disabled = false; }
      };
    }
    draw();
  })();
})();
