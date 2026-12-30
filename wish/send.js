/* 白紙系列許願板：送出一張願望。許願板（wish/）和薪資試算共用；白紙六法、白紙書房有自己的一份，存的地方一樣。
   每一張都送兩邊：館長信箱（Web3Forms）和書房的「館長收件匣」（Firebase baizhi-shufang 的 feedback／feedbackImages）。
   網頁裡只有公開的金鑰，沒有信箱；考生只能新增、讀不到，規則在 Firebase 後台。 */
window.BZWish = (function () {
  var KEY = '8fd246af-b4a8-4458-82d5-edce492075ec', MAX = 5;
  var CFG = { apiKey: 'AIzaSyB1LsbiaculA_vJQhet-wvXD5UNKfeMsxE', authDomain: 'baizhi-shufang.firebaseapp.com', projectId: 'baizhi-shufang', appId: '1:588185513582:web:3c7e49d153b2fcbf59807f' };
  /* 代號會存成 member，書房收件匣靠它分頁：新增網站時，這裡和書房的 IB_SRC 都要加 */
  var SITES = [['liufa', '白紙六法'], ['shufang', '白紙書房'], ['jijian', '白紙技檢'], ['danzi', '白紙單字'], ['typing', '白紙打字'], ['shoubian', '白紙手邊'],
    ['resume', '白紙履歷'], ['salary', '薪資試算'], ['calendar', '考試行事曆'], ['home', '整個系列、新的工具']];
  var name = function (k) { for (var i = 0; i < SITES.length; i++) if (SITES[i][0] === k) return SITES[i][1]; return '白紙系列'; };
  var day = function () { return 'bzwish:' + new Date().toISOString().slice(0, 10); };
  function left() { try { return Math.max(0, MAX - (+localStorage.getItem(day()) || 0)); } catch (e) { return MAX; } }
  function count() { try { localStorage.setItem(day(), MAX - left() + 1); } catch (e) {} }
  function within(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, ms); })]); }

  var conn = null;
  function connect() {   // 送出時才載入 Firebase。名字用 liufa：跟六法、技檢同一個網域，同一台裝置就是同一組登入碼
    if (!conn) conn = (async function () {
      var b = 'https://www.gstatic.com/firebasejs/10.12.2';
      var m = await Promise.all([import(b + '/firebase-app.js'), import(b + '/firebase-auth.js'), import(b + '/firebase-firestore.js')]);
      var has = m[0].getApps().filter(function (a) { return a.name === 'liufa'; })[0], app = has || m[0].initializeApp(CFG, 'liufa'), au = m[1].getAuth(app);
      if (au.authStateReady) await au.authStateReady();
      var u = au.currentUser || (await m[1].signInAnonymously(au)).user;
      return { fs: m[2], db: m[2].getFirestore(app), uid: u.uid };
    })().catch(function (e) { conn = null; throw e; });
    return conn;
  }
  async function store(w) {   // 回傳截圖存了幾張
    var c = await connect(), fs = c.fs, d = Math.floor(Date.now() / 864e5), id = null;
    var rec = { bug: w.bug, idea: w.idea, email: w.email, member: w.site, name: name(w.site), skin: name(w.site), ver: w.ver, shots: w.shots.length, device: navigator.userAgent.slice(0, 200), screen: innerWidth + 'x' + innerHeight };
    for (var n = 0; n < MAX && !id; n++) {   // 文件 ID＝登入碼_日數_序號（規則：每人每天最多 5 則），用過的序號會被擋下，換下一個
      var t = c.uid + '_' + d + '_' + n;
      try { await fs.setDoc(fs.doc(c.db, 'feedback', t), Object.assign({}, rec, { uid: c.uid, at: fs.serverTimestamp() })); id = t; } catch (e) { if (e && e.code && e.code !== 'permission-denied') throw e; }
    }
    if (!id) throw new Error('limit');
    var r = await Promise.allSettled(w.shots.map(function (x, i) { return fs.setDoc(fs.doc(c.db, 'feedbackImages', id + '_' + i), { fid: id, i: i, data: x, at: fs.serverTimestamp() }); }));
    return r.filter(function (x) { return x.status === 'fulfilled'; }).length;
  }
  async function mail(w, saved) {
    var kind = (w.idea ? '許願' : '') + (w.idea && w.bug ? '＋' : '') + (w.bug ? '問題' : ''), n = w.shots.length;
    var msg = [w.idea && '【我想要】\n' + w.idea, w.bug && '【遇到的問題】\n' + w.bug, '【聯絡信箱】' + (w.email || '未提供'),
      n && (saved === n ? '【截圖】' + n + ' 張（到白紙書房「我的 → 館長收件匣」查看）' : '【截圖】' + n + ' 張，只存到 ' + Math.max(0, saved) + ' 張'),
      saved < 0 && '（這一張沒有存進館長收件匣，只有這封信）', w.ver && '【版本】' + w.ver, '【裝置】' + navigator.userAgent.slice(0, 160) + '（' + innerWidth + 'x' + innerHeight + '）'];
    var body = { access_key: KEY, subject: '許願板｜' + name(w.site) + '：' + kind, from_name: '許願板｜' + name(w.site), message: msg.filter(Boolean).join('\n\n') };
    if (w.email) body.replyto = w.email;
    var r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('mail');
  }
  /** w = { site, idea, bug, email, shots: [dataURL], ver }；有一邊送到就算成功。回傳 { shots: 截圖有沒有全部送到 } */
  async function send(w) {
    w = { site: w.site || 'home', idea: String(w.idea || '').trim().slice(0, 1000), bug: String(w.bug || '').trim().slice(0, 1000), email: String(w.email || '').trim().slice(0, 120), shots: (w.shots || []).slice(0, 3), ver: String(w.ver || '').slice(0, 40) };
    if (!w.idea && !w.bug) throw new Error('「我想要」和「我遇到問題」至少寫一格');
    if (w.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w.email)) throw new Error('email 格式好像不對；不想留可以空白');
    if (left() <= 0) throw new Error('今天已經貼了 ' + MAX + ' 張，謝謝你！明天可以再貼');
    if (navigator.onLine === false) throw new Error('現在沒有網路，連上網再按一次。你寫的還在');
    var saved = -1, sent = false;
    try { saved = await within(store(w), w.shots.length ? 45000 : 15000); } catch (e) {}
    try { await within(mail(w, saved), 20000); sent = true; } catch (e) {}
    if (saved < 0 && !sent) throw new Error('沒有送出成功，請檢查網路後再按一次。你寫的還在');
    count();
    return { shots: saved >= w.shots.length };
  }
  async function shrink(file) {   // 截圖縮成 300KB 左右的 JPEG
    var url = URL.createObjectURL(file);
    try {
      var img = await new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = url; }), S = [[1280, .7], [1100, .6], [900, .55], [700, .5]];
      for (var j = 0; j < S.length; j++) {
        var k = Math.min(1, S[j][0] / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        var d = c.toDataURL('image/jpeg', S[j][1]); if (d.length < 400000) return d;
      }
      throw new Error('big');
    } finally { URL.revokeObjectURL(url); }
  }
  return { SITES: SITES, name: name, send: send, shrink: shrink };
})();
