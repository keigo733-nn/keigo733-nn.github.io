/* 薪資試算共用：長說明自動收合＋問題與回報（首頁、教師、軍人、護理社工、類科選擇器都載入這個檔） */
(function(){
  var VERSION='2026-12-20';
  /* 回報送到哪裡：填 Google 表單網址（FORM_URL）或收件信箱（MAIL），兩個都填也可以 */
  var FORM_URL='';
  var MAIL='';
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
  +'#qtReport details{border:1px solid var(--line,rgba(127,127,127,.35));border-radius:14px;background:var(--card,transparent);padding:0}'
  +'#qtReport summary{cursor:pointer;padding:14px 16px;font-weight:700;list-style:none}'
  +'#qtReport summary::-webkit-details-marker{display:none}'
  +'#qtReport summary small{font-weight:400;color:var(--muted,#999);margin-left:6px}'
  +'#qtReport .rb{padding:0 16px 16px}'
  +'#qtReport .rt{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}'
  +'#qtReport .rt button,#qtReport .rbtn{font:inherit;font-size:.9rem;padding:7px 12px;border-radius:999px;border:1px solid var(--line,rgba(127,127,127,.5));background:transparent;color:inherit;cursor:pointer}'
  +'#qtReport .rt button.on{background:var(--accent,#e5b800);border-color:var(--accent,#e5b800);color:#111;font-weight:700}'
  +'#qtReport label{display:block;margin:0 0 10px;font-size:.9rem}'
  +'#qtReport textarea,#qtReport select,#qtReport input[type=text]{display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:16px;padding:9px 10px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.5));background:transparent;color:inherit}'
  +'#qtReport select option{color:#111}'
  +'#qtReport .ck{display:flex;gap:8px;align-items:flex-start;font-size:.85rem;color:var(--muted,#999)}'
  +'#qtReport .ck input{margin-top:3px}'
  +'#qtReport .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:4px}'
  +'#qtReport .rbtn.pri{background:var(--accent,#e5b800);border-color:var(--accent,#e5b800);color:#111;font-weight:700}'
  +'#qtReport .hint{font-size:.78rem;color:var(--muted,#999);margin:8px 0 0;line-height:1.6}'
  +'#qtReport .msg{font-size:.85rem;color:var(--accent,#e5b800)}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  /* ---------- 長說明收合：超過 3 行就只露 2 行，按「展開說明」看全部 ---------- */
  var SEL='.note,.qf,.qnote,.warnbox,ul.note,p.plain';
  function skip(e){
    if(e.closest('#qtReport,[data-nofold],summary')) return true;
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

  /* ---------- 問題與回報 ---------- */
  function topPage(){ var v=QS.get('v'); return './'+(VPAGE[v]||'')+'#qtReport'; }
  /* 表格下面那行「到頻道留言」改成連到回報區 */
  var READY=!!(FORM_URL||MAIL);  /* 還沒設定回報去處就不顯示回報區，保留原本的頻道連結 */
  function fixQfb(){
    if(!READY) return;
    var p=document.querySelector('#qt .qfb'); if(!p || p.dataset.r) return;
    p.dataset.r='1';
    p.innerHTML='數字有誤、看不懂，或你是現職的公務員、老師、軍人、護理師，覺得哪裡跟實際不一樣？<a href="'+(EMBED?topPage():'#qtReport')+'"'+(EMBED?' target="_top"':'')+' data-rp>點這裡回報</a>，不用登入。';
    if(!EMBED) p.querySelector('[data-rp]').addEventListener('click',function(ev){ ev.preventDefault(); openReport(); });
  }
  fixQfb();
  if(EMBED || !READY) return;  /* 嵌在其他頁裡的表格不放回報區，外面那頁有 */

  var PAGE=document.title.replace(/[|｜].*$/,'').trim()||'薪資試算';
  var btns='';
  if(FORM_URL) btns+='<button type="button" class="rbtn pri" id="rpForm">送出回報</button>';
  if(MAIL) btns+='<button type="button" class="rbtn'+(FORM_URL?'':' pri')+'" id="rpMail">寫信回報</button>';
  btns+='<button type="button" class="rbtn'+(FORM_URL||MAIL?'':' pri')+'" id="rpCopy">複製內容</button>';
  var hint=FORM_URL?'按「送出回報」會先把內容複製起來，再打開回報表單，貼上就能送出，不用登入。'
    :(MAIL?'按「寫信回報」會打開你的郵件 App，信已經寫好，確認後按寄出就好。':'')
    +(MAIL&&!FORM_URL?'手機沒有設定郵件的話，按「複製內容」，再貼到 Gmail 寄出。':'');
  var box=document.createElement('section'); box.id='qtReport';
  box.innerHTML='<details><summary>💬 問題與回報<small>數字不對、看不懂、想要什麼功能，都可以說</small></summary><div class="rb">'
   +'<div class="rt" role="group" aria-label="回報類型">'
   +['數字不對','看不懂','想要的功能','其他'].map(function(t,i){ return '<button type="button"'+(i===0?' class="on"':'')+'>'+t+'</button>'; }).join('')
   +'</div>'
   +'<label>哪個地方（可不填）<input type="text" id="rpWhere" placeholder="例：高考三級那一列的退休金、軍人版的退伍年齡"></label>'
   +'<label>想說的話<textarea id="rpText" rows="4" placeholder="例：我是 112 年考上的高考三級，實際每月實領是 5 萬 2 千左右"></textarea></label>'
   +'<label>你是（可不填）<select id="rpWho"><option value="">不填</option><option>考生</option><option>現職公務員</option><option>老師</option><option>軍人</option><option>護理師、社工師</option><option>國營事業員工</option><option>家長、家人</option><option>其他</option></select></label>'
   +'<label class="ck"><input type="checkbox" id="rpCond" checked><span>一起附上我在表格填的條件（年齡、月薪、準備幾年…），比較好對照</span></label>'
   +'<div class="row">'+btns+'<span class="msg" id="rpMsg"></span></div>'
   +'<p class="hint">'+hint+'版本 '+VERSION+'</p>'
   +'</div></details>';
  var anchor=document.getElementById('bzSalaryNav')||document.querySelector('footer');
  if(anchor) anchor.parentNode.insertBefore(box,anchor); else document.body.appendChild(box);

  var type='數字不對';
  [].forEach.call(box.querySelectorAll('.rt button'),function(b){
    b.addEventListener('click',function(){ [].forEach.call(box.querySelectorAll('.rt button'),function(x){x.classList.remove('on');}); b.classList.add('on'); type=b.textContent; });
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
  function body(){
    var t=document.getElementById('rpText').value.trim();
    var w=document.getElementById('rpWhere').value.trim();
    var who=document.getElementById('rpWho').value;
    var lines=['【類型】'+type];
    if(w) lines.push('【哪個地方】'+w);
    lines.push('【內容】'+(t||'（沒寫）'));
    if(who) lines.push('【身分】'+who);
    if(document.getElementById('rpCond').checked){ var c=conds(); if(c) lines.push('【我填的條件】'+c); }
    lines.push('', '頁面：'+PAGE+'（'+location.href.split('#')[0]+'）', '版本：'+VERSION, '裝置：'+navigator.userAgent);
    return lines.join('\n');
  }
  function need(){ if(!document.getElementById('rpText').value.trim()){ msg('先寫下想說的話'); document.getElementById('rpText').focus(); return false; } return true; }
  function msg(s){ var m=document.getElementById('rpMsg'); m.textContent=s; clearTimeout(msg.t); msg.t=setTimeout(function(){ m.textContent=''; },5000); }
  function copy(txt,done){
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done,function(){ fallback(txt); done(); });
    else { fallback(txt); done(); }
  }
  function fallback(t){ var a=document.createElement('textarea'); a.value=t; a.style.position='fixed'; a.style.opacity='0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); }catch(e){} a.remove(); }
  var bf=document.getElementById('rpForm');
  if(bf) bf.addEventListener('click',function(){
    if(!need()) return;
    var w=window.open(FORM_URL,'_blank','noopener');
    copy(body(),function(){ msg('內容已複製，在表單裡貼上就能送出'); });
    if(!w) location.href=FORM_URL;
  });
  var bm=document.getElementById('rpMail');
  if(bm) bm.addEventListener('click',function(){
    if(!need()) return;
    location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('薪資試算回報：'+type+'（'+PAGE+'）')+'&body='+encodeURIComponent(body());
    msg('已經打開郵件 App；沒反應的話，改按「複製內容」');
  });
  document.getElementById('rpCopy').addEventListener('click',function(){
    if(!need()) return;
    copy('主旨：薪資試算回報：'+type+'\n\n'+body(),function(){ msg('已複製'); });
  });
})();
