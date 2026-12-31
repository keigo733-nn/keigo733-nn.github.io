/* 薪資試算共用：長說明自動收合＋許願板（首頁、教師、軍人、護理社工、類科選擇器都載入這個檔） */
(function(){
  var VERSION='2026-12-31';
  var WISH='../wish/';  /* 許願板：白紙系列共用一張，送出也走它的 send.js（館長信箱＋書房的館長收件匣） */
  var QS=new URLSearchParams(location.search);
  var EMBED=QS.get('embed')==='1';
  var VPAGE={teacher:'teacher.html', nurse:'nurse-social-worker.html', military:'military.html'};

  /* ---------- 樣式 ---------- */
  var css=''
  +'.fz{overflow:hidden;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent)}'
  +'.fz.fzo{max-height:none!important;-webkit-mask-image:none;mask-image:none}'
  +'.fzb{display:inline-block;background:none;border:0;padding:2px 0 6px;margin:0;font:inherit;font-size:.78rem;color:var(--accent,#e5b800);cursor:pointer;text-decoration:underline;text-underline-offset:3px}'
  +'@media print{.fz{max-height:none!important;-webkit-mask-image:none;mask-image:none}.fzb,#qtReport{display:none!important}}'
  +'#qtReport{max-width:1040px;margin:28px auto 0;padding:0 18px;box-sizing:border-box}'
  +'#qtLog{max-width:1040px;margin:12px auto 0;padding:0 18px;box-sizing:border-box}'
  +'#qtLog details{border:1px solid var(--line,rgba(127,127,127,.35));border-radius:14px;background:var(--card,transparent)}'
  +'#qtLog summary{cursor:pointer;padding:14px 16px;font-weight:700;list-style:none;color:inherit;font-size:1rem}#qtLog summary::-webkit-details-marker{display:none}'
  +'#qtLog summary small{font-weight:400;color:var(--muted,#999);margin-left:6px}'
  +'#qtLog .lb{padding:2px 16px 14px}#qtLog ol,#qtLog ul{list-style:none;margin:0;padding:0}'
  +'#qtLog ol>li{display:grid;grid-template-columns:92px 1fr;gap:4px 16px;padding:14px 0;border-top:1px solid var(--line,rgba(127,127,127,.35))}'
  +'#qtLog time{font-weight:700;font-variant-numeric:tabular-nums}'
  +'#qtLog ul>li{display:grid;grid-template-columns:52px 1fr;gap:10px;font-size:.9rem;line-height:1.7;margin-bottom:8px}#qtLog ul>li:last-child{margin-bottom:0}'
  +'#qtLog .ltag{all:unset;justify-self:start;align-self:start;margin-top:3px;font-size:.7rem;font-weight:700;line-height:1.7;padding:0 7px;border-radius:999px;border:1px solid var(--line,#888);color:var(--muted,#999);white-space:nowrap}'
  +'#qtLog .ltag.n{background:var(--accent-soft);border-color:transparent;color:var(--accent)}#qtLog .ltag.d{border-color:var(--accent);color:var(--accent)}'
  +'header.top .loglink{color:inherit;white-space:nowrap;text-underline-offset:3px}'
  +'@media (max-width:640px){#qtLog ol>li{grid-template-columns:1fr}}@media print{#qtLog{display:none!important}}'
  +'#qtReport details{border:1px solid var(--line,rgba(127,127,127,.35));border-radius:14px;background:var(--card,transparent);padding:0}'
  +'#qtReport summary{cursor:pointer;padding:14px 16px;font-weight:700;list-style:none}'
  +'#qtReport summary::-webkit-details-marker{display:none}'
  +'#qtReport summary small{font-weight:400;color:var(--muted,#999);margin-left:6px}'
  +'#qtReport .rb{padding:0 16px 16px}'
  +'#qtReport .rt{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}'
  +'#qtReport .rt button,#qtReport .rbtn{font:inherit;font-size:.9rem;padding:7px 12px;border-radius:999px;border:1px solid var(--line,rgba(127,127,127,.5));background:transparent;color:inherit;cursor:pointer}'
  +'#qtReport .rt button.on{background:var(--accent,#e5b800);border-color:var(--accent,#e5b800);color:var(--on-accent,#111);font-weight:700}'
  +'#qtReport label{display:block;margin:0 0 10px;font-size:.9rem}'
  +'#qtReport textarea,#qtReport select,#qtReport input[type=text]{display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:16px;padding:9px 10px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.5));background:transparent;color:inherit}'
  +'#qtReport select option{color:#111}'
  +'#qtReport .ck{display:flex;gap:8px;align-items:flex-start;font-size:.85rem;color:var(--muted,#999)}'
  +'#qtReport .ck input{margin-top:3px}'
  +'#qtReport .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:4px}'
  +'#qtReport .rbtn.pri{background:var(--accent,#e5b800);border-color:var(--accent,#e5b800);color:var(--on-accent,#111);font-weight:700}'
  +'#qtReport .hint{font-size:.78rem;color:var(--muted,#999);margin:8px 0 0;line-height:1.6}'
  +'#qtReport .msg{font-size:.85rem;color:var(--accent,#e5b800)}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  /* ---------- 長說明收合：超過 3 行就只露 2 行，按「展開說明」看全部 ---------- */
  var SEL='.note,.qf,.qnote,.warnbox,ul.note,p.plain';
  function skip(e){
    if(e.closest('#qtReport,#qtLog,[data-nofold],summary')) return true;
    var d=e.closest('details'); if(d && !d.classList.contains('acc')) return true;
    return false;
  }
  function lh(e){ var cs=getComputedStyle(e), v=parseFloat(cs.lineHeight); return isNaN(v)?parseFloat(cs.fontSize)*1.6:v; }
  function check(e){
    if(skip(e) || e.offsetParent===null) return;
    var l=lh(e), btn=e.nextElementSibling;
    if(!(btn && btn.classList.contains('fzb'))) btn=null;
    var full=e.scrollHeight;
    if(full <= l*3.4){ if(btn){ btn.remove(); e.classList.remove('fz','fzo'); e.style.maxHeight=''; } return; }
    if(btn) return;
    e.classList.add('fz'); e.style.maxHeight=Math.round(l*2)+'px';
    btn=document.createElement('button'); btn.type='button'; btn.className='fzb'; btn.textContent='展開說明 ▾';
    btn.addEventListener('click',function(ev){
      ev.stopPropagation();
      var o=e.classList.toggle('fzo'); btn.textContent=o?'收起 ▴':'展開說明 ▾';
    });
    e.insertAdjacentElement('afterend',btn);
  }
  var pend=false;
  function scan(){ pend=false; [].forEach.call(document.querySelectorAll(SEL),check); }
  function later(){ if(!pend){ pend=true; requestAnimationFrame(function(){ setTimeout(scan,0); }); } }
  if(window.MutationObserver) new MutationObserver(function(ms){
    for(var i=0;i<ms.length;i++){ var t=ms[i].target; if(t.classList && (t.classList.contains('fzb')||t.classList.contains('fz'))) continue; later(); return; }
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','open']});
  addEventListener('resize',later); addEventListener('load',later); later();

  /* ---------- 許願板 ---------- */
  function topPage(){ var v=QS.get('v'); return './'+(VPAGE[v]||'')+'#qtReport'; }
  /* 表格下面那行「到頻道留言」改成連到回報區 */
  function fixQfb(){
    var p=document.querySelector('#qt .qfb'); if(!p || p.dataset.r) return;
    p.dataset.r='1';
    p.innerHTML='數字有誤、看不懂，或你是現職的公務員、老師、軍人、護理師，覺得哪裡跟實際不一樣？<a href="'+(EMBED?topPage():'#qtReport')+'"'+(EMBED?' target="_top"':'')+' data-rp>貼到許願板</a>，不用登入。';
    if(!EMBED) p.querySelector('[data-rp]').addEventListener('click',function(ev){ ev.preventDefault(); openReport(); });
  }
  fixQfb();
  /* 館長廣播（嵌入的表格不顯示，外面那頁會顯示） */
  if(!EMBED){ var bj=document.createElement('script'); bj.src='./broadcast.js?v=20261222'; document.head.appendChild(bj); }
  if(EMBED) return;  /* 嵌在其他頁裡的表格不放回報區，外面那頁有 */

  var PAGE=document.title.replace(/[|｜].*$/,'').trim()||'薪資試算';
  var btns='<button type="button" class="rbtn pri" id="rpSend">貼上去</button>';
  var hint='只有館長看得到，不用登入。想附截圖，或看已經做好的願望，到<a href="'+WISH+'?from=salary" target="_blank" rel="noopener">白紙系列許願板</a>。';
  var box=document.createElement('section'); box.id='qtReport';
  box.innerHTML='<details><summary>📌 許願板<small>想要什麼功能、數字不對、看不懂，寫一張貼給館長</small></summary><div class="rb">'
   +'<div class="rt" role="group" aria-label="哪一種">'
   +['我想要','數字不對','看不懂','其他'].map(function(t,i){ return '<button type="button"'+(i===0?' class="on"':'')+'>'+t+'</button>'; }).join('')
   +'</div>'
   +'<label>哪個地方（可不填）<input type="text" id="rpWhere" placeholder="例：高考三級那一列的退休金、軍人版的退伍年齡"></label>'
   +'<label>想說的話<textarea id="rpText" rows="4" maxlength="600" placeholder="例：希望加上某個類科"></textarea></label>'
   +'<label>你是（可不填）<select id="rpWho"><option value="">不填</option><option>考生</option><option>現職公務員</option><option>老師</option><option>軍人</option><option>護理師、社工師</option><option>國營事業員工</option><option>家長、家人</option><option>其他</option></select></label>'
   +'<label>想收到回覆的話，留個 Email（可不填）<input type="text" id="rpEmail" inputmode="email" autocomplete="email" placeholder="你的 Email"></label>'
   +'<label class="ck"><input type="checkbox" id="rpCond" checked><span>一起附上我在表格填的條件（年齡、月薪、準備幾年…），比較好對照</span></label>'
   +'<div class="row">'+btns+'<span class="msg" id="rpMsg"></span></div>'
   +'<p class="hint">'+hint+'版本 '+VERSION+'</p>'
   +'</div></details>';
  var anchor=document.getElementById('bzSalaryNav')||document.querySelector('footer');
  if(anchor) anchor.parentNode.insertBefore(box,anchor); else document.body.appendChild(box);

  /* ---------- 更新紀錄（新的放最上面；類型：新＝新功能、數＝數字資料、修＝修正） ---------- */
  var LOG=[
    ['115.12.31',[
      ['修','受訓期間跟正式任用的差額，改成每一段分開算。例如海巡是專業訓練 8 個月、實務訓練 4 個月各算各的，不再混成 12 個月；警察、消防、文官訓（基礎訓練 4 週）也一樣。'],
      ['新','移民特考補上受訓期間：三等專業訓練 9 個月、四等 6 個月，再加實務訓練 3 個月。'],
      ['修','「第 1 年年收」寫清楚是正式任用後做滿一年。受訓 6 個月以上的考試，表格直接寫先受訓幾個月、月領多少。']]],
    ['115.12.30',[
      ['新','「問題與回報」換成許願板：想要的功能、數字不對、看不懂，寫一張貼給館長。做好的願望會貼在白紙系列許願板上。']]],
    ['115.12.29',[
      ['修','每一頁的標題改成大家平常的說法：公務員薪水、老師薪水、志願役薪水、護理師和社工師薪水。算法和數字沒有變。'],
      ['數','民間社工改用衛福部 115.12.22 公布的新標準：116 年 1 月 1 日起社工人員 40,454、督導 47,389 元，年資加給從最多第 7 階改成第 15 階，年終算 1.5 個月。'],
      ['數','勞保、健保、最低工資 116 年 1 月 1 日就調整，不用等加薪的預算。元旦起每一頁都自動用 116 年的金額。'],
      ['修','分享連結打開來跟你設定的一樣：年齡、準備幾年、大表格選的年度和勾選都會帶過去。存在這台裝置的也一樣。'],
      ['修','自己填的年終月數，不會再被算到其他工作上。在分頁改了加薪、報酬率，回到大表格會重新計算。'],
      ['修','列印和存成 PDF 改成白底黑字，大表格右邊不會被切掉。'],
      ['修','國考類科選擇器選「起薪 高→低」，會把特定機關比較高的加給算進去。'],
      ['修','手機上寬的表格，字不會再擠成一直排。'],
      ['新','左上角加上白紙系列的 LOGO，點了會用新分頁打開白紙系列首頁，正在填的條件留在原來那一頁。']]],
    ['115.12.25',[
      ['新','「退休可以領多少？」：現在 25、30、35 歲，考上後做到 60 歲或 65 歲，一次可以領多少、之後每個月再領多少，跟一般上班族放在一起看。'],
      ['修','跟直接上班的比較，改成算到 60 或 65 歲退休為止，不再往後推到 85 歲；退休後每月領的年金另外列。'],
      ['修','預設年齡從 22 歲改成 30 歲；沒填月薪時，跟同年齡上班族的薪資中位數比，不再跟剛畢業的起薪比。'],
      ['修','警察、消防、移民官、法警、監所管理員 59～60 歲就屆齡退休，退休金改算到那一年。'],
      ['修','國營和新鮮人那幾列改照年資加薪，不管幾歲進去，都從新人的速度加起。'],
      ['修','「萬一沒考上會少多少」之前算得太多，改成只少準備那幾年的薪水和年資。']]],
    ['115.12.24',[
      ['數','台電、中油、台糖、台水、郵局、台鐵、港務、台酒、台北捷運的獎金從 3 個月改成 4.4 個月（規定的上限）。中華電信改成 6 個月，並補上每月 5,500 元的伙食、交通津貼。出處和每年公布時間都列在頁面下方的資料清單。'],
      ['新','國營那一區加上八大公股銀行、台北捷運、中油僱用人員、台水評價職位人員，每一列都寫出獎金用幾個月算。'],
      ['新','公職加上民航特考飛航管制、廉政（政風）、環保行政和環保技術。飛航管制的航管加給官方沒有公開，是推估的。'],
      ['數','116 年改用行政院 12 月 24 日通過的新制：加 4%，一般行政的加給表二併入表三。起薪初考 38,820、普考 47,370、高考三級 60,050 元；要等立法院審完預算才會發。'],
      ['新','高普考各職系一起比：會計統計、資訊處理、財稅、地政戶政、法制、土木、審計。另外加上移民特考、郵局專業職（二）、台電僱用人員。'],
      ['新','國營、上市公司、醫院護理師，還有一路算到退伍的軍人，都能放進「並排比」。'],
      ['修','準備考試那幾年，公職的俸給表也照樣調薪；考上第 1 年不滿一年不晉級，升職等最快第 4 年。'],
      ['修','公保年金年資滿 20 年 60 歲、滿 30 年 55 歲就能領；軍人最大服役年限改成現行規定（上尉 17、少校 22、中校 26、上校 30 年）。'],
      ['修','法官、檢察官補上每年 1 個月的職務評定獎金；全職準備的國民年金滿 25 歲才算；導師費不扣所得稅。'],
      ['修','四等書記官、法警、監所管理員點「完整試算」時少算專業加給，已修好。']]],
    ['115.12.22',[
      ['新','加上更新紀錄；表格和開頭問題重新排版，每月實領放大，手機上比較好讀。'],
      ['修','116 年加薪 4% 還沒三讀前，元旦後仍預設顯示現在實際領的薪水；三讀後各頁再一起換成 116 年。最低工資 30,900 元和勞保新費率從元旦起直接套用。']]],
    ['115.12.21',[
      ['數','補上法警、監所管理員、四等書記官的專業加給。官方沒有公開金額，這是用現職人員分享的薪資表換算的估計。法警危險津貼改為 3,480 元。']]],
    ['115.12.20',[
      ['新','跨職業一起比：公務員、老師、軍人、護理師、社工師放在同一張表。'],
      ['新','每頁最下面可以直接回報問題，不用登入。'],
      ['修','長說明先收起來，點了才展開；修好手機點開明細時文字被擠成一欄的問題。']]],
    ['115.12.19',[
      ['新','「一張表比完」：先回答幾題，就照你的年齡、月薪、準備時間算出結論，也可以下載成圖片。教師、軍人、護理社工頁都有。'],
      ['新','退休金和一輩子的差距都換算成今天的錢，並算進所得稅。'],
      ['修','拿掉錄取率；「幾歲考上划算」改成「準備幾年還划算」，因為每個人的條件不同，沒有通用的年齡分界。'],
      ['數','教師加上導師費和代理教師；護理師加上夜班費；軍人改成照官階和年資退伍，不再用 60、65 歲。']]],
    ['115.12.17',[
      ['新','國考類科選擇器上線，可以比較各類科的名額、考科和起薪。'],
      ['新','可以並排比 5 種工作、選 115～117 年、換配色，並加上受訓期間的薪資。'],
      ['修','拿掉地方特考五等（113 年起停辦，併入初考）。']]],
    ['115.12.16',[
      ['新','公務人員、教師、志願役軍人、護理師與社工師四個試算頁上線。'],
      ['數','加入海巡特考和司法特考的法警、監所管理員、觀護人等類科。']]]
  ];
  var LK={'新':'新功能','數':'資料','修':'修正'};
  var lg=document.createElement('section'); lg.id='qtLog';
  lg.innerHTML='<details><summary>🕘 更新紀錄<small>最近一次：'+LOG[0][0]+'</small></summary><div class="lb"><ol>'
    +LOG.map(function(d){ return '<li><time>'+d[0]+'</time><ul>'+d[1].map(function(e){ return '<li><span class="ltag'+(e[0]==='新'?' n':e[0]==='數'?' d':'')+'">'+LK[e[0]]+'</span><span>'+e[1]+'</span></li>'; }).join('')+'</ul></li>'; }).join('')
    +'</ol></div></details>';
  box.parentNode.insertBefore(lg,box.nextSibling);
  function openLog(ev){ if(ev) ev.preventDefault(); lg.querySelector('details').open=true; lg.scrollIntoView({behavior:'smooth',block:'start'}); }
  var hs=document.querySelector('header.top .sub');
  if(hs){ var la=document.createElement('a'); la.href='#qtLog'; la.className='loglink'; la.textContent='更新紀錄'; la.addEventListener('click',openLog); hs.appendChild(document.createTextNode(' ')); hs.appendChild(la); }
  if(location.hash==='#qtLog') setTimeout(openLog,600);

  var type='我想要', PH={'我想要':'例：希望加上某個類科','數字不對':'例：我是 112 年考上的高考三級，實際每月實領是 5 萬 2 千左右','看不懂':'例：「退休金換算成今天的錢」是什麼意思？','其他':''};
  [].forEach.call(box.querySelectorAll('.rt button'),function(b){
    b.addEventListener('click',function(){ [].forEach.call(box.querySelectorAll('.rt button'),function(x){x.classList.remove('on');}); b.classList.add('on'); type=b.textContent; document.getElementById('rpText').placeholder=PH[type]; });
  });
  function openReport(){ var d=box.querySelector('details'); d.open=true; box.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(function(){ document.getElementById('rpText').focus({preventScroll:true}); },400); }
  if(location.hash==='#qtReport') setTimeout(openReport,600);

  function conds(){
    var docs=[document], fr=document.querySelector('#qtEmbed iframe');
    try{ if(fr && fr.contentDocument) docs.push(fr.contentDocument); }catch(e){}
    var names={qtAge:'現在幾歲',qtMine:'月薪',qtPlan:'預計準備幾年',qtRet:'幾歲退休'}, out=[];
    docs.forEach(function(d){
      for(var id in names){ var el=d.getElementById(id); if(el && el.value) out.push(names[id]+' '+el.value); }
      var on=d.querySelector('#qtFilter .on'); if(on) out.push('篩選：'+on.textContent.trim());
    });
    return out.join('、');
  }
  function extra(){
    var w=document.getElementById('rpWhere').value.trim(), who=document.getElementById('rpWho').value, L=[];
    if(type!=='我想要') L.push('【類型】'+type);
    if(w) L.push('【哪個地方】'+w.slice(0,80));
    if(who) L.push('【身分】'+who);
    if(document.getElementById('rpCond').checked){ var c=conds(); if(c) L.push('【我填的條件】'+c.slice(0,120)); }
    L.push('【頁面】'+PAGE);
    return '\n\n'+L.join('\n');
  }
  function sender(){ return sender.p=sender.p||new Promise(function(ok,no){ var j=document.createElement('script'); j.src=WISH+'send.js?v=20261230'; j.onload=function(){ ok(window.BZWish); }; j.onerror=function(){ sender.p=null; j.remove(); no(new Error('沒有送出成功，請檢查網路後再試一次')); }; document.head.appendChild(j); }); }
  function need(){ if(!document.getElementById('rpText').value.trim()){ msg('先寫下想說的話'); document.getElementById('rpText').focus(); return false; } return true; }
  function msg(s){ var m=document.getElementById('rpMsg'); m.textContent=s; clearTimeout(msg.t); msg.t=setTimeout(function(){ m.textContent=''; },5000); }
  var sendBtn=document.getElementById('rpSend');
  sendBtn.addEventListener('click',function(){
    if(!need()) return;
    var email=document.getElementById('rpEmail').value.trim();
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ msg('Email 格式好像不對'); return; }
    var t=document.getElementById('rpText').value.trim()+extra(), w={site:'salary', email:email, ver:VERSION};
    w[type==='我想要'?'idea':'bug']=t;
    sendBtn.disabled=true; msg('送出中…');
    sender().then(function(B){ return B.send(w); })
      .then(function(){ document.getElementById('rpText').value=''; document.getElementById('rpWhere').value='';
        msg('貼好了，謝謝你！做好的話，會貼在許願板上。'); })
      .catch(function(e){ msg(e.message); })
      .then(function(){ sendBtn.disabled=false; });
  });
})();
