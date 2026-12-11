"use strict";
/* NutriMãe: banco de questões do curso de Nutrição. O progresso fica salvo no próprio aparelho (localStorage).
   Matérias em data/materias.js; questões em data/<matéria>.js. */
const $=s=>document.querySelector(s),app=$("#app"),K="nutrimae:",L="ABCDEFGH";
const BANCO=window.BANCO,MAT=window.MATERIAS,INFO={};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* quem já usou a versão anterior (nome antigo) não perde o progresso */
try{["d","tema","sessao"].forEach(k=>{const v=localStorage.getItem("maenutre:"+k);if(v!=null&&localStorage.getItem(K+k)==null)localStorage.setItem(K+k,v)})}catch(e){}
const ler=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(K+k));return v==null?f:v}catch(e){return f}};
const gravar=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}};
const SEMS=[...new Set(MAT.map(m=>m.semestre))].sort((a,b)=>a-b);
const matsDe=s=>MAT.filter(m=>s==="*"||String(m.semestre)===String(s));
const nomeMat=id=>(MAT.find(m=>m.id===id)||{nome:id}).nome;
const qs=id=>(BANCO[id]||[]).map(q=>({...q,m:id}));
const todas=()=>MAT.flatMap(m=>qs(m.id));
const comQuestoes=()=>MAT.filter(m=>(BANCO[m.id]||[]).length);
let D,S,CFG,PER="sempre",ORD="erros",FM="*";

/* D.q[id]={c acertos,e erros,s sequência,o acertou na última,t quando}  D.l=[[quando,id,1/0]]  D.h=últimas provas */
let RAW="",PERSISTE=true,VIEW="home";
function boot(){D=ler("d",{});D.q=D.q||{};D.h=D.h||[];D.l=D.l||[];try{RAW=localStorage.getItem(K+"d")||""}catch(e){}}
function salvar(){try{const t=JSON.stringify(D);localStorage.setItem(K+"d",t);RAW=t;PERSISTE=true}catch(e){PERSISTE=false}}
/* Relê o progresso gravado no aparelho: pega o que outra aba/janela salvou, para nenhuma tela mostrar dado velho
   e para uma aba antiga não sobrescrever o progresso da outra. Devolve true se algo mudou. */
function recarrega(){
  if(!PERSISTE)return false;
  let raw;try{raw=localStorage.getItem(K+"d")||""}catch(e){return false}
  if(raw===RAW)return false;
  boot();return true;
}
function tema(t){document.documentElement.dataset.tema=t;document.querySelectorAll(".sw").forEach(b=>b.setAttribute("aria-checked",t==="escuro"))}
/* ---------- janelas de aviso e confirmação no estilo do site (no lugar de alert/confirm do navegador) ---------- */
function dialogo({titulo,msg,ok="OK",cancela="",perigo=false}){
  return new Promise(res=>{
    const ant=document.activeElement;let feito=false;
    const el=document.createElement("div");el.className="mdl";
    el.innerHTML=`<div class="mdl-c${perigo?" perigo":""}" role="${cancela?"alertdialog":"dialog"}" aria-modal="true" aria-labelledby="mdl-t" aria-describedby="mdl-m"><h2 id="mdl-t"></h2><div id="mdl-m"></div><div class="mdl-b">${cancela?'<button type="button" class="sec" data-r="0"></button>':""}<button type="button" class="pri${perigo?" perigo":""}" data-r="1"></button></div></div>`;
    el.querySelector("#mdl-t").textContent=titulo;
    el.querySelector("#mdl-m").append(...String(msg).split("\n\n").map(t=>{const p=document.createElement("p");p.textContent=t;return p}));
    const bs=[...el.querySelectorAll("button")],bo=el.querySelector('[data-r="1"]'),bc=el.querySelector('[data-r="0"]');
    bo.textContent=ok;if(bc)bc.textContent=cancela;
    const fecha=v=>{
      if(feito)return;feito=true;
      document.removeEventListener("keydown",tecla,true);
      el.classList.add("sai");setTimeout(()=>el.remove(),160);
      if(ant&&ant.focus)try{ant.focus({preventScroll:true})}catch(e){}
      res(v);
    };
    const tecla=e=>{
      if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fecha(false)}
      else if(e.key==="Tab"){e.preventDefault();const i=bs.indexOf(document.activeElement);bs[(i+(e.shiftKey?-1:1)+bs.length)%bs.length].focus()}
    };
    el.addEventListener("click",e=>{const b=e.target.closest("button[data-r]");if(b)fecha(b.dataset.r==="1");else if(e.target===el)fecha(false)});
    document.addEventListener("keydown",tecla,true);
    document.body.append(el);
    (perigo&&bc?bc:bo).focus();
  });
}
const confirma=o=>dialogo({cancela:"Cancelar",...o});
const aviso=(titulo,msg)=>dialogo({titulo,msg,ok:"Entendi"});
const carrega=m=>new Promise(r=>{if(!m.arquivo||BANCO[m.id])return r();const s=document.createElement("script");s.src=m.arquivo;s.onload=s.onerror=r;document.head.append(s)});
const embaralha=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* Peso de sorteio: nova 5; errou na última 8+; acertou: cai a cada acerto seguido e volta a subir com os dias. */
function peso(id){
  const r=D.q[id];if(!r)return 5;
  if(!r.o)return 8+Math.min(r.e,4);
  return Math.max(.4,3/(r.s+1))*(1+Math.min((Date.now()-r.t)/864e5/10,2));
}
function sorteia(pool,n){
  const a=pool.map(q=>({q,w:peso(q.id)})),out=[];
  while(out.length<n&&a.length){
    let r=Math.random()*a.reduce((x,y)=>x+y.w,0),i=0;
    for(;i<a.length-1;i++){r-=a[i].w;if(r<=0)break}
    out.push(a.splice(i,1)[0].q);
  }
  return out;
}
function stat(ms){
  let n=0,v=0,c=0,e=0,d=0;
  ms.forEach(m=>qs(m.id).forEach(q=>{n++;const r=D.q[q.id];if(r){v++;c+=r.c;e+=r.e;if(r.o&&r.s>=2)d++}}));
  return{n,v,d,taxa:c+e?Math.round(c/(c+e)*100):0};
}

/* ---------- prova em andamento: salva a cada ação para poder continuar depois ---------- */
function salvaSessao(){
  if(!S)return;
  gravar("sessao",{cfg:CFG,t:Date.now(),itens:S.map(it=>({id:it.q.id,o:it.o,s:it.s,c:it.c,r:it.r?1:0}))});
}
const limpaSessao=()=>{try{localStorage.removeItem(K+"sessao")}catch(e){}};
function lerSessao(){
  const s=ler("sessao",null);if(!s||!Array.isArray(s.itens))return null;
  const mapa={};todas().forEach(q=>mapa[q.id]=q);
  const itens=s.itens.filter(x=>mapa[x.id]&&Array.isArray(x.o)&&x.o.length===mapa[x.id].alternativas.length).map(x=>({q:mapa[x.id],o:x.o,s:x.s,c:x.c,r:x.r}));
  return itens.length?{cfg:s.cfg||{m:"*"},t:s.t,d:s.d,itens}:null;
}

/* ---------- gráficos (SVG, sem bibliotecas) ---------- */
function rosca(h,e,w){
  const n=h+e,C=2*Math.PI*60;
  return `<svg viewBox="0 0 160 160" width="${w||170}" height="${w||170}" role="img" aria-label="${h} acertos e ${e} erros" style="display:block;margin:0 auto"><circle cx="80" cy="80" r="60" fill="none" stroke="${n?"var(--er)":"var(--ln)"}" stroke-width="22"/><circle cx="80" cy="80" r="60" fill="none" stroke="var(--ok)" stroke-width="22" stroke-dasharray="${n?h/n*C:0} ${C}" transform="rotate(-90 80 80)"/><text x="80" y="88" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor">${n?Math.round(h/n*100):0}%</text></svg>
  <ul class="lg"><li><i style="background:var(--ok)"></i>Acertos: <b>${h}</b></li><li><i style="background:var(--er)"></i>Erros: <b>${e}</b></li></ul>`;
}
function linha(v,lab){
  const W=560,H=220,l=34,r=12,t=12,b=30,m=Math.max(...v,1),n=v.length,st=Math.ceil(n/8);
  const x=i=>l+i*(W-l-r)/(n-1),y=a=>H-b-a/m*(H-b-t);
  const pts=v.map((a,i)=>x(i).toFixed(1)+","+y(a).toFixed(1)).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Histórico de resoluções" style="width:100%;height:auto;color:var(--mut)">`+
  [0,.5,1].map(f=>`<line x1="${l}" x2="${W-r}" y1="${y(m*f)}" y2="${y(m*f)}" stroke="var(--ln)"/><text x="${l-6}" y="${y(m*f)+4}" text-anchor="end" font-size="11" fill="currentColor">${Math.round(m*f)}</text>`).join("")+
  `<polygon points="${x(0)},${y(0)} ${pts} ${x(n-1)},${y(0)}" fill="var(--lin)" opacity=".2"/><polyline points="${pts}" fill="none" stroke="var(--lin)" stroke-width="2.5"/>`+
  v.map((a,i)=>`<circle cx="${x(i)}" cy="${y(a)}" r="3" fill="var(--lin)"/>`).join("")+
  lab.map((s,i)=>i%st?"":`<text x="${x(i)}" y="${H-10}" text-anchor="middle" font-size="11" fill="currentColor">${s}</text>`).join("")+`</svg>`;
}
function inicio(p){const d=new Date();d.setHours(0,0,0,0);return p==="sempre"?0:p==="hoje"?+d:+d-(+p-1)*864e5}
function serie(Lg){
  const hj=new Date(),D0=+new Date(hj.getFullYear(),hj.getMonth(),hj.getDate());
  let u,n,a;
  if(PER==="hoje"){u="h";n=24;a=D0}
  else if(PER==="sempre"&&Lg.length&&D0-Lg[0][0]>59*864e5){const s=new Date(Lg[0][0]);u="m";a=new Date(s.getFullYear(),s.getMonth(),1);n=(hj.getFullYear()-a.getFullYear())*12+hj.getMonth()-a.getMonth()+1}
  else{u="d";n=PER==="sempre"?Math.max(7,Lg.length?Math.ceil((D0-Lg[0][0])/864e5)+1:7):+PER;a=D0-(n-1)*864e5}
  const v=Array(n).fill(0),lab=[];
  for(let i=0;i<n;i++)lab.push(u==="h"?i+"h":u==="d"?new Date(a+i*864e5).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}):new Date(a.getFullYear(),a.getMonth()+i,1).toLocaleDateString("pt-BR",{month:"2-digit",year:"2-digit"}));
  Lg.forEach(x=>{
    let i;
    if(u==="h")i=Math.floor((x[0]-a)/36e5);
    else if(u==="d")i=Math.floor((x[0]-a)/864e5);
    else{const t=new Date(x[0]);i=(t.getFullYear()-a.getFullYear())*12+t.getMonth()-a.getMonth()}
    if(i>=0&&i<n)v[i]++;
  });
  return[v,lab];
}

/* ---------- menu, ícones e filtros em cascata ---------- */
function badges(){
  const set=(k,v)=>document.querySelectorAll(`[data-b=${k}]`).forEach(e=>e.textContent=v);
  set("q",todas().length);set("r",D.l.length);set("e",todas().filter(q=>D.q[q.id]&&!D.q[q.id].o).length);
}
const nav=a=>{document.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("on",b.dataset.a===a));badges()};
const ICOK='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',ICER='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const IC='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6M9 11h6"/></svg>';
const opMat=s=>`<option value="*">${s==="*"?"Todas misturadas":"Todas do semestre"}</option>`+matsDe(s).map(m=>{const n=(BANCO[m.id]||[]).length;return `<option value="${m.id}"${n?"":" disabled"}>${esc(m.nome)}${n?"":" (em breve)"}</option>`}).join("");

/* ---------- telas ---------- */
/* painel "Bora treinar?" (aparece na tela inicial e na tela de "Revisar erradas" quando não há erradas) */
function painelSetup(){
  return `<section class="card setup"><h2>Bora treinar?</h2><p class="sub">As questões que você domina aparecem menos. As que você errou voltam mais.</p>
    <label>Semestre<select id="ss"><option value="*">Todos os semestres</option>${SEMS.map(s=>`<option value="${s}">${s}º semestre</option>`).join("")}</select></label>
    <label>Matéria<select id="sm">${opMat("*")}</select></label>
    <label>Questões<select id="sn"><option>10</option><option>20</option><option selected>30</option><option>50</option></select></label>
    <label>Modo<select id="sd"><option value="i">Inteligente</option><option value="e">Só as que errei</option><option value="n">Só as novas</option></select></label>
    <button class="pink" data-a="ini">Começar prova</button><p class="aviso" id="av"></p>
  </section>`;
}
/* guarda o que você escolheu em "Bora treinar?" (semestre, matéria, quantidade e modo) para a próxima vez */
function guardaSetup(){
  const v=id=>{const e=$(id);return e?e.value:null};
  gravar("setup",{s:v("#ss"),m:v("#sm"),n:v("#sn"),modo:v("#sd")});
}
function restauraSetup(){
  const sv=ler("setup",{});
  const pon=(id,v)=>{
    const el=$(id);if(!el||v==null)return false;
    const op=[...el.options].find(o=>o.value===String(v)&&!o.disabled);
    if(!op)return false;el.value=op.value;return true;
  };
  if(pon("#ss",sv.s))$("#sm").innerHTML=opMat($("#ss").value);
  pon("#sm",sv.m);pon("#sn",sv.n);pon("#sd",sv.modo);
}
function home(){
  recarrega();VIEW="home";nav("home");
  const ss=lerSessao();let retomar="";
  if(ss&&!ss.d){
    const n=ss.itens.length,r=ss.itens.filter(x=>x.c).length,c=ss.cfg;
    const m=c.m!=="*"?nomeMat(c.m):(c.s&&c.s!=="*"?c.s+"º semestre":"várias matérias");
    const quando=new Date(ss.t).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
    retomar=`<section class="card resume"><button class="fechar" data-a="dispensa" aria-label="Dispensar aviso" title="Dispensar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div><h2>Você deixou um simulado pela metade</h2>
    <p class="mut">${r===n?"Todas as "+n+" questões respondidas, falta só ver o resultado":r+" de "+n+" questões respondidas"} · ${esc(m)}<br>Última atividade: ${quando}. Seu progresso fica salvo neste aparelho.</p><div class="bar"><i style="width:${r/n*100}%"></i></div></div>
    <div class="btns"><button class="pri" data-a="cont">${r===n?"Ver resultado":"Continuar de onde parei"}</button><button class="sec" data-a="descarta">Começar um simulado novo</button></div></section>`;
  }
  const cartao=(m,i)=>{
    const n=(BANCO[m.id]||[]).length;
    if(!n)return `<article class="card mat vazia"><div class="mt"><span class="ico p${i%2}">${IC}</span><div><h3>${esc(m.nome)}</h3><small class="mut">Em breve</small></div></div><p class="mut">${esc(m.descricao||"")}</p></article>`;
    const s=stat([m]);
    return `<article class="card mat" data-a="mat" data-id="${m.id}" role="button" tabindex="0" aria-label="Ver as questões respondidas de ${esc(m.nome)}"><div class="mt"><span class="ico p${i%2}">${IC}</span><div><h3>${esc(m.nome)}</h3><small class="mut">${s.n} ${s.n===1?"questão":"questões"}</small></div></div><p class="mut">${esc(m.descricao||"")}</p>
    <div class="nums"><div><b>${s.v}</b><span>já feitas</span></div><div><b>${s.taxa}%</b><span>acertos</span></div><div><b>${s.d}</b><span>dominadas</span></div></div>
    <div class="bar"><i style="width:${s.d/s.n*100}%"></i></div><span class="ver">Ver questões respondidas ›</span></article>`;
  };
  const ab=ler("sems",[]);
  const sems=SEMS.map(s=>{
    const ms=matsDe(s),r=stat(ms);
    return `<details class="sem" data-s="${s}"${ab.includes(s)?" open":""}><summary><span>${s}º semestre</span><span class="cnt"><span><b>${r.n}</b>${r.n===1?"questão":"questões"}</span><span><b>${ms.length}</b>${ms.length===1?"matéria":"matérias"}</span></span></summary><div class="grid">${ms.map(cartao).join("")}</div></details>`;
  }).join("");
  app.innerHTML=`${retomar}
  ${painelSetup()}
  <h2 class="sec">Grade do curso</h2>${sems}`;
  restauraSetup();
}
function ini(cfg){
  recarrega();
  cfg=cfg||{s:$("#ss").value,m:$("#sm").value,n:+$("#sn").value,modo:$("#sd").value};
  const pend=lerSessao();
  if(pend&&!pend.d&&pend.itens.some(x=>x.c)){
    confirma({titulo:"Começar um simulado novo?",msg:"Você tem um simulado em andamento. Começar um novo vai descartá-lo. As respostas que você já confirmou continuam contando no seu desempenho.",ok:"Descartar e começar"}).then(v=>{if(v)inicia(cfg)});
    return;
  }
  inicia(cfg);
}
function inicia(cfg){
  CFG=cfg;
  let pool=cfg.m!=="*"?qs(cfg.m):matsDe(cfg.s||"*").flatMap(x=>qs(x.id));
  if(cfg.modo==="e")pool=pool.filter(q=>D.q[q.id]&&!D.q[q.id].o);
  if(cfg.modo==="n")pool=pool.filter(q=>!D.q[q.id]);
  if(!pool.length){if(!$("#av"))home();$("#av").textContent="Nenhuma questão com esses filtros ainda. Tente o modo Inteligente ou outra matéria.";scrollTo(0,0);return}
  S=sorteia(pool,Math.min(cfg.n,pool.length)).map(q=>({q,o:q.fixa?q.alternativas.map((_,i)=>i):embaralha(q.alternativas.map((_,i)=>i)),s:-1,c:0}));
  salvaSessao();
  prova();
}
function prova(retoma){
  VIEW="prova";nav("");
  app.innerHTML=`<div class="topo"><b>Prova</b> <span class="mut" id="pg"></span><div class="bar"><i id="pb"></i></div></div><div id="qs">`+
  S.map((it,i)=>`<section class="q" data-i="${i}"><div class="qh"><span class="num">${i+1}</span><div class="en">${it.q.enunciado}</div></div>`+
    it.o.map((k,j)=>`<label class="o"><input type="radio" name="r${i}" value="${j}"><span><b>${L[j]})</b> ${it.q.alternativas[k]}</span></label>`).join("")+
    `<div class="qa"><button class="pri cf" disabled>Confirmar resposta</button><p class="msg" hidden></p><button class="sec rv" hidden>Mostrar resposta certa</button></div><div class="ans" hidden></div></section>`).join("")+
  `</div><div class="fim"><button class="pri" id="fin" data-a="fim" disabled>Finalizar prova</button><p class="mut" id="fm"></p></div>`;
  if(retoma){
    const cards=document.querySelectorAll(".q");
    S.forEach((it,i)=>{
      const sc=cards[i];
      if(it.s>=0){sc.querySelectorAll("input")[it.s].checked=true;sc.querySelectorAll(".o")[it.s].classList.add("sel");sc.querySelector(".cf").disabled=false}
      if(it.c)pinta(sc,it);
      if(it.c&&it.r)mostra(sc,it);
    });
    prog();
    const p=S.findIndex(x=>!x.c);cards[p<0?0:p].scrollIntoView();
  }else{prog();scrollTo(0,0)}
}
function prog(){
  const d=S.filter(x=>x.c).length,n=S.length;
  $("#pg").textContent=d+" de "+n+" respondidas";
  $("#pb").style.width=d/n*100+"%";
  $("#fin").disabled=d<n;
  $("#fm").textContent=d<n?"Responda todas as questões para finalizar.":"Tudo respondido. Pode finalizar.";
}
function pinta(sc,it){
  sc.classList.add("lock");
  sc.querySelectorAll("input").forEach(x=>x.disabled=true);
  const ok=it.o[it.s]===it.q.correta,os=sc.querySelectorAll(".o");
  os[it.s].classList.remove("sel");os[it.s].classList.add(ok?"ok":"er");
  const m=sc.querySelector(".msg");m.hidden=false;m.className="msg "+(ok?"ok":"er");
  m.innerHTML=(ok?ICOK:ICER)+(ok?"Você acertou!":"Você errou.");
  sc.querySelector(".cf").hidden=true;sc.querySelector(".rv").hidden=false;
  return ok;
}
function confirmar(sc,it){
  if(it.s<0||it.c)return;
  recarrega();
  it.c=1;const ok=pinta(sc,it);
  const r=D.q[it.q.id]||(D.q[it.q.id]={c:0,e:0,s:0,o:true,t:0});
  if(ok){r.c++;r.s++}else{r.e++;r.s=0}
  r.o=ok;r.a=it.o[it.s];r.t=Date.now();
  D.l.push([Date.now(),it.q.id,ok?1:0]);
  if(D.l.length>20000)D.l.splice(0,D.l.length-20000);
  salvar();salvaSessao();prog();badges();
}
function mostra(sc,it){
  it.r=1;salvaSessao();
  const k=it.o.indexOf(it.q.correta);
  sc.querySelectorAll(".o")[k].classList.add("ok");
  const a=sc.querySelector(".ans");a.hidden=false;
  a.innerHTML=`Resposta certa: <b>${L[k]})</b> ${it.q.alternativas[it.q.correta]}`;
  sc.querySelector(".rv").hidden=true;
}
function fim(){
  recarrega();VIEW="fim";nav("");limpaSessao();
  const n=S.length,ok=it=>it.o[it.s]===it.q.correta,h=S.filter(ok).length,er=S.filter(it=>!ok(it));
  D.h.unshift({t:Date.now(),m:CFG.m,n,a:h});D.h=D.h.slice(0,30);salvar();
  app.innerHTML=`<section class="card res"><h2>Resultado</h2><div>${rosca(h,n-h,190)}</div>
  <div class="btns"><button class="pri" data-a="nova">Nova prova</button>${er.length?`<button class="sec" data-a="erradas">Treinar só as que errei</button>`:""}<button class="sec" data-a="home">Início</button></div></section>`+
  (er.length?`<h2>Questões que você errou</h2>`+er.map(it=>`<div class="rw"><p><b>Questão ${S.indexOf(it)+1}</b></p><div class="en">${it.q.enunciado}</div><p class="er">Sua resposta: <b>${L[it.s]})</b> ${it.q.alternativas[it.o[it.s]]}</p><p class="ok">Resposta certa: <b>${L[it.o.indexOf(it.q.correta)]})</b> ${it.q.alternativas[it.q.correta]}</p>${it.q.explicacao?`<p><b>Por quê:</b> ${it.q.explicacao}</p>`:""}</div>`).join(""):"<p>Parabéns, você acertou todas!</p>");
  scrollTo(0,0);
}

let VM={id:null,f:"todas",n:20};
function cartaoResp(q,i){
  const r=D.q[q.id],k=q.correta,cls=x=>x===k?"ok":(!r.o&&r.a===x?"er":"");
  const dt=new Date(r.t).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"2-digit"});
  return `<section class="q"><div class="qh"><span class="num">${i+1}</span><div class="en">${q.enunciado}</div></div>`+
    q.alternativas.map((a,x)=>`<div class="o fixo ${cls(x)}"><span><b>${L[x]})</b> ${a}${x===k?' <small class="mut">(resposta certa)</small>':(!r.o&&r.a===x?' <small class="mut">(sua resposta)</small>':'')}</span></div>`).join("")+
    `<p class="msg ${r.o?"ok":"er"}">${r.o?"✔ Você acertou":"✘ Você errou"}</p>
    <p class="mut meta">${r.c} ${r.c===1?"acerto":"acertos"} · ${r.e} ${r.e===1?"erro":"erros"} · última resposta em ${dt}${!r.o&&r.a==null?"<br>A alternativa marcada nessa tentativa não foi registrada.":""}</p>
    ${q.explicacao?`<div class="ans"><b>Por quê:</b> ${q.explicacao}</div>`:""}</section>`;
}
function materia(){
  recarrega();VIEW="mat";nav("home");
  const m=MAT.find(x=>x.id===VM.id);if(!m){home();return}
  const feitas=qs(m.id).filter(q=>D.q[q.id]).sort((a,b)=>D.q[b.id].t-D.q[a.id].t),st=stat([m]);
  const lista=feitas.filter(q=>VM.f==="todas"||(VM.f==="acertei"?D.q[q.id].o:!D.q[q.id].o));
  app.innerHTML=`<div class="card hd"><div class="vm"><button class="voltar" data-a="home" aria-label="Voltar ao início" title="Voltar ao início"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${esc(m.nome)}</h1></div><div class="pills"><span class="pill">${feitas.length} ${feitas.length===1?"respondida":"respondidas"}</span><span class="pill">${st.taxa}% de acertos</span></div></div>
  ${feitas.length?`<div class="dh"><div class="tabs">${[["todas","Todas"],["acertei","Acertei"],["errei","Errei"]].map(([f,n])=>`<button data-a="fil" data-f="${f}" class="${VM.f===f?"on":""}">${n}</button>`).join("")}</div></div>`:""}
  ${lista.slice(0,VM.n).map(cartaoResp).join("")||`<div class="card"><p class="mut" style="margin:0">${feitas.length?"Nenhuma questão nessa seleção.":"Você ainda não respondeu nenhuma questão desta matéria."}</p></div>`}
  ${lista.length>VM.n?`<div class="fim"><button class="sec" data-a="mais">Mostrar mais</button></div>`:""}`;
}
function desemp(){
  recarrega();VIEW="des";nav("des");
  const a=inicio(PER),ids=FM==="*"?null:new Set(qs(FM).map(q=>q.id));
  const Lg=D.l.filter(x=>x[0]>=a&&(!ids||ids.has(x[1]))),ac=Lg.filter(x=>x[2]).length,er=Lg.length-ac;
  const tm={};
  Lg.forEach(x=>{const f=INFO[x[1]]||{m:"?",t:"Outros"},k=f.m+"|"+f.t;(tm[k]=tm[k]||{m:f.m,t:f.t,c:0,e:0})[x[2]?"c":"e"]++});
  const rows=Object.values(tm).map(r=>({...r,p:Math.round(r.c/(r.c+r.e)*100)}));
  const aval=rows.filter(r=>r.c+r.e>=3).sort((x,y)=>y.p-x.p);
  rows.sort(ORD==="erros"?(x,y)=>x.p-y.p||y.e-x.e:(x,y)=>y.p-x.p||y.c-x.c);
  const [v,lab]=serie(Lg);
  const rot=r=>FM==="*"&&MAT.length>1?`${esc(r.t)}<small class="mut">${esc(nomeMat(r.m))}</small>`:esc(r.t);
  const dest=aval.length>=2?`<div class="dest"><div class="d1"><small>Onde você mais acerta</small><b>${esc(aval[0].t)}</b> ${aval[0].p}%<small>${esc(nomeMat(aval[0].m))}</small></div><div class="d2"><small>Precisa de mais treino</small><b>${esc(aval[aval.length-1].t)}</b> ${aval[aval.length-1].p}%<small>${esc(nomeMat(aval[aval.length-1].m))}</small></div></div>`:"";
  const nome=id=>id==="*"?"Várias matérias":nomeMat(id);
  const hist=D.h.slice(0,8).map(x=>`<div class="tli"><span>${new Date(x.t).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})} · ${esc(nome(x.m))}</span><span><b>${x.a}/${x.n}</b> (${Math.round(x.a/x.n*100)}%)</span></div>`).join("");
  const tl=D.h.length?`<div class="tl">${hist}</div>`:`<p class="mut">Nenhuma prova feita ainda.</p>`;
  const cm=comQuestoes();
  app.innerHTML=`<div class="card hd"><h1>Desempenho</h1><div class="pills"><span class="pill">${D.l.length} respondidas</span></div></div>
  <div class="dh"><div class="tabs">${[["hoje","Hoje"],["7","7 dias"],["30","30 dias"],["sempre","Sempre"]].map(([p,n])=>`<button data-a="per" data-p="${p}" class="${PER===p?"on":""}">${n}</button>`).join("")}</div>
    <select id="fm2" aria-label="Filtrar por matéria"><option value="*">Todas as matérias</option>${cm.map(m=>`<option value="${esc(m.id)}"${FM===m.id?" selected":""}>${esc(m.nome)}</option>`).join("")}</select></div>
  <div class="dg"><section class="card"><h3>Percentual de rendimento</h3>${rosca(ac,er)}</section><section class="card"><h3>Histórico de resoluções</h3>${linha(v,lab)}</section></div>
  <div class="tot"><div><b>${Lg.length}</b>Resoluções de questões</div><div><b>${ac}</b>Resoluções corretas</div><div><b>${er}</b>Resoluções erradas</div></div>
  <section class="card"><div class="dh"><h3 style="margin:0">Desempenho por tema</h3><select id="ord"><option value="erros"${ORD==="erros"?" selected":""}>Piores primeiro</option><option value="acertos"${ORD==="acertos"?" selected":""}>Melhores primeiro</option></select></div>${dest}
  ${rows.length?rows.map(r=>`<div class="trow"><div class="tn">${rot(r)}</div><div class="tb" role="img" aria-label="${r.c} acertos e ${r.e} erros"><i class="g" style="width:${r.p}%"></i><i class="r" style="width:${100-r.p}%"></i></div><div class="tv">${r.c} ✔ · ${r.e} ✘ · <b>${r.p}%</b></div></div>`).join(""):`<p class="mut">Nenhuma questão resolvida neste período.</p>`}</section>
  <section class="card" style="margin-top:18px"><h3>Últimas provas</h3>${tl}</section>
  <section class="card" style="margin-top:18px"><h3>Zerar questões resolvidas</h3><p class="mut">Apague o progresso só do que você quer refazer do começo. Não dá para desfazer.</p>
    <div class="zr"><label>Por semestre<select id="zs">${SEMS.map(s=>`<option value="${s}">${s}º semestre</option>`).join("")}</select></label><button class="sec" data-a="zs">Zerar semestre</button></div>
    <div class="zr"><label>Por matéria<select id="zm">${cm.map(m=>`<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join("")}</select></label><button class="sec" data-a="zm">Zerar matéria</button></div>
    <div class="zr"><span class="mut">Apagar tudo de todas as matérias</span><button class="sec perigo" data-a="zerar">Zerar tudo</button></div></section>
  <section class="card" style="margin-top:18px"><h3>Backup</h3><p class="mut">O progresso fica salvo neste aparelho. Para levar para outro, exporte e importe o arquivo.</p>
  <div class="btns"><button class="sec" data-a="exp">Exportar</button><button class="sec" data-a="imp">Importar</button></div><input type="file" id="fi" accept="application/json" hidden></section>`;
}
function exportar(){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:"application/json"}));
  a.download="nutrimae-progresso.json";a.click();
}
/* zerar parte do progresso: pred escolhe as questões; mats (opcional) limpa também o histórico de provas dessas matérias */
function zeraPor(pred,rotulo,mats){
  recarrega();
  const ids=new Set(todas().filter(pred).map(q=>q.id));
  if(!ids.size){aviso("Nada para zerar","Ainda não há questões nessa seleção.");return}
  const feitas=Object.keys(D.q).filter(i=>ids.has(i)).length,resp=D.l.filter(x=>ids.has(x[1])).length;
  if(!feitas&&!resp){aviso("Nada para zerar","Você ainda não resolveu nenhuma questão "+rotulo+", então não há o que zerar.");return}
  confirma({titulo:`Zerar ${rotulo}?`,msg:`Isso apaga o progresso de ${feitas} ${feitas===1?"questão resolvida":"questões resolvidas"} (${resp} ${resp===1?"resposta":"respostas"} no histórico). Não dá para desfazer.`,ok:"Zerar",perigo:true}).then(v=>{
    if(!v)return;
    recarrega();
    ids.forEach(i=>delete D.q[i]);
    D.l=D.l.filter(x=>!ids.has(x[1]));
    if(mats)D.h=D.h.filter(x=>!mats.has(x.m));
    const ss=lerSessao();if(ss&&ss.itens.some(it=>ids.has(it.q.id))){limpaSessao();S=null}
    salvar();desemp();
  });
}

/* "Revisar erradas": se há questões erradas, começa a revisão; se não há, mostra uma tela explicando o motivo */
function revisar(auto){
  recarrega();
  const n=todas().filter(q=>D.q[q.id]&&!D.q[q.id].o).length;
  if(n&&auto){ini({s:"*",m:"*",n:20,modo:"e"});return}
  VIEW="rev";nav("rev");
  const nada=!Object.keys(D.q).length;
  const tit=n?`Você tem ${n} ${n===1?"questão":"questões"} para revisar`:nada?"Ainda não há nada para revisar":"Nenhuma questão errada por enquanto";
  const txt=n?"As questões que você errou na última tentativa estão prontas para uma nova rodada.":nada?"Você ainda não respondeu nenhuma questão. Comece uma prova logo abaixo e, quando errar alguma, ela aparece aqui para você revisar.":"Suas últimas respostas estão todas certas, parabéns! Continue treinando logo abaixo: se errar alguma, ela aparece aqui para você revisar.";
  const bts=n?`<div class="btns"><button class="pink" data-a="rev">Revisar agora</button></div>`:nada?"":`<div class="btns"><button class="sec" data-a="des">Ver meu desempenho</button></div>`;
  app.innerHTML=`<div class="card hd"><h1>Revisar erradas</h1><div class="pills"><span class="pill">${n} ${n===1?"errada":"erradas"}</span></div></div>
  <section class="card estado"><h2>${tit}</h2><p>${txt}</p>${bts}</section>
  ${painelSetup()}`;
  restauraSetup();
  scrollTo(0,0);
}
const acoes={
  home,des:desemp,fim,
  mat:b=>{VM={id:b.dataset.id,f:"todas",n:20};materia();scrollTo(0,0)},
  fil:b=>{VM.f=b.dataset.f;VM.n=20;materia()},
  mais:()=>{const y=scrollY;VM.n+=20;materia();scrollTo(0,y)},
  dispensa:()=>{const s=ler("sessao",null);if(s){s.d=1;gravar("sessao",s)}home()},exp:exportar,imp:()=>$("#fi").click(),
  rev:()=>revisar(true),
  ini:()=>ini(),
  cont:()=>{const ss=lerSessao();if(!ss){home();return}CFG=ss.cfg;S=ss.itens;prova(true)},
  descarta:()=>{confirma({titulo:"Começar um simulado novo?",msg:"Descartar o simulado em andamento e começar um novo? As respostas que você já confirmou continuam contando no seu desempenho.",ok:"Descartar e começar"}).then(v=>{if(v){limpaSessao();S=null;home();$(".setup").scrollIntoView({behavior:"smooth"})}})},
  nova:()=>ini(CFG),erradas:()=>ini({...CFG,modo:"e"}),
  per:b=>{PER=b.dataset.p;desemp()},
  tema:()=>{const t=document.documentElement.dataset.tema==="escuro"?"claro":"escuro";gravar("tema",t);tema(t)},
  zs:()=>{const s=$("#zs").value;zeraPor(q=>String((MAT.find(m=>m.id===q.m)||{}).semestre)===s,"o "+s+"º semestre",new Set(matsDe(s).map(m=>m.id)))},
  zm:()=>{const id=$("#zm").value;if(id)zeraPor(q=>q.m===id,"a matéria "+nomeMat(id),new Set([id]))},
  zerar:()=>{confirma({titulo:"Zerar tudo?",msg:"Isso apaga as questões resolvidas, os acertos e erros e o histórico de todas as matérias deste aparelho. Não dá para desfazer.",ok:"Zerar tudo",perigo:true}).then(v=>{if(v){D={q:{},h:[],l:[]};salvar();limpaSessao();S=null;desemp()}})}
};
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]");
  if(b){e.preventDefault();const f=acoes[b.dataset.a];if(f)f(b);return}
  const bt=e.target.closest("button");
  if(!bt||!S)return;
  const sc=bt.closest(".q");if(!sc)return;
  const it=S[+sc.dataset.i];
  if(bt.classList.contains("cf"))confirmar(sc,it);
  else if(bt.classList.contains("rv"))mostra(sc,it);
});
document.addEventListener("keydown",e=>{
  if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches(".mat[data-a]")){e.preventDefault();acoes[e.target.dataset.a](e.target)}
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="ss"){$("#sm").innerHTML=opMat(t.value);guardaSetup();return}
  if(t.id==="sm"||t.id==="sn"||t.id==="sd"){guardaSetup();return}
  if(t.id==="ord"){ORD=t.value;desemp();return}
  if(t.id==="fm2"){FM=t.value;desemp();return}
  if(t.id==="fi"&&t.files[0]){
    const r=new FileReader();
    const invalido=()=>aviso("Arquivo inválido","Esse arquivo não parece ser um backup do NutriMãe. Use o arquivo gerado em Desempenho > Exportar.");
    r.onload=()=>{try{const d=JSON.parse(r.result);if(d&&d.q&&Array.isArray(d.h)){D=d;D.l=D.l||[];salvar();desemp()}else invalido()}catch(x){invalido()}};
    r.readAsText(t.files[0]);t.value="";return;
  }
  const sc=t.closest&&t.closest(".q");
  if(!sc||!S||t.type!=="radio")return;
  const it=S[+sc.dataset.i];if(it.c)return;
  it.s=+t.value;salvaSessao();
  sc.querySelectorAll(".o").forEach(o=>o.classList.remove("sel"));
  t.closest(".o").classList.add("sel");
  sc.querySelector(".cf").disabled=false;
});
/* ---------- semestres: abrir e fechar (lembra o que ficou aberto; ignora clique duplo) ---------- */
let _sm=0;
document.addEventListener("click",e=>{
  const sm=e.target.closest&&e.target.closest("details.sem>summary");if(!sm)return;
  e.preventDefault();
  const t=Date.now();if(t-_sm<450)return;_sm=t;
  const d=sm.parentElement;d.open=!d.open;
  const ab=new Set(ler("sems",[]));d.open?ab.add(+d.dataset.s):ab.delete(+d.dataset.s);gravar("sems",[...ab]);
});

/* ---------- seletores no estilo do tema (o select original continua por baixo, escondido) ---------- */
const ddFecha=()=>document.querySelectorAll(".dd.on").forEach(d=>{d.classList.remove("on","up");d.querySelector(".dd-l").hidden=true;d.querySelector(".dd-b").setAttribute("aria-expanded","false")});
const ddRotulo=d=>{const s=d.querySelector("select"),o=s.options[s.selectedIndex];d.querySelector(".dd-b span").textContent=o?o.textContent:""};
function ddMonta(s){
  if(s.dataset.dd)return;s.dataset.dd="1";
  const d=document.createElement("span");d.className="dd";
  s.parentNode.insertBefore(d,s);
  const lab=s.closest("label"),nome=s.getAttribute("aria-label")||(lab&&lab.firstChild?lab.firstChild.textContent.trim():"");
  const b=document.createElement("button");b.type="button";b.className="dd-b";b.setAttribute("aria-haspopup","listbox");b.setAttribute("aria-expanded","false");if(nome)b.setAttribute("aria-label",nome);b.innerHTML="<span></span>";
  const l=document.createElement("ul");l.className="dd-l";l.setAttribute("role","listbox");l.hidden=true;
  d.append(b,s,l);s.classList.add("dd-s");s.tabIndex=-1;s.setAttribute("aria-hidden","true");
  ddRotulo(d);
  new MutationObserver(()=>ddRotulo(d)).observe(s,{childList:true,subtree:true,attributes:true,attributeFilter:["selected"]});
  s.addEventListener("change",()=>ddRotulo(d));
}
function ddAbre(d){
  const jaAberto=d.classList.contains("on");ddFecha();if(jaAberto)return;
  const s=d.querySelector("select"),l=d.querySelector(".dd-l");l.innerHTML="";
  [...s.options].forEach((o,i)=>{const li=document.createElement("li");li.setAttribute("role","option");li.dataset.v=o.value;li.textContent=o.textContent;li.tabIndex=-1;
    if(o.disabled)li.setAttribute("aria-disabled","true");
    if(i===s.selectedIndex){li.setAttribute("aria-selected","true");li.className="sel"}
    l.appendChild(li)});
  l.hidden=false;d.classList.add("on");d.querySelector(".dd-b").setAttribute("aria-expanded","true");
  const r=l.getBoundingClientRect();if(r.bottom>innerHeight-8&&d.getBoundingClientRect().top>innerHeight-d.getBoundingClientRect().bottom)d.classList.add("up");
  const sel=l.querySelector(".sel")||l.firstChild;if(sel){sel.focus({preventScroll:true});sel.scrollIntoView({block:"nearest"})}
}
function ddEscolhe(d,li){
  if(li.getAttribute("aria-disabled"))return;
  const s=d.querySelector("select"),mudou=s.value!==li.dataset.v;
  s.value=li.dataset.v;ddFecha();d.querySelector(".dd-b").focus();
  if(mudou)s.dispatchEvent(new Event("change",{bubbles:true}));
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest(".dd-b");
  if(b){e.preventDefault();ddAbre(b.closest(".dd"));return}
  const li=e.target.closest&&e.target.closest(".dd-l li");
  if(li){e.preventDefault();ddEscolhe(li.closest(".dd"),li);return}
  if(e.target.closest&&e.target.closest(".dd-l")){e.preventDefault();return}
  if(!(e.target.closest&&e.target.closest(".dd")))ddFecha();
});
document.addEventListener("keydown",e=>{
  const t=e.target;if(!t.closest)return;
  const b=t.closest(".dd-b");
  if(b&&["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();const d=b.closest(".dd");if(!d.classList.contains("on"))ddAbre(d);return}
  const li=t.closest(".dd-l li");if(!li)return;
  const d=li.closest(".dd"),itens=[...d.querySelectorAll(".dd-l li:not([aria-disabled])")],i=itens.indexOf(li);
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const n=itens[i+(e.key==="ArrowDown"?1:-1)];if(n){n.focus();n.scrollIntoView({block:"nearest"})}}
  else if(e.key==="Home"){e.preventDefault();itens[0]&&itens[0].focus()}
  else if(e.key==="End"){e.preventDefault();itens.length&&itens[itens.length-1].focus()}
  else if(e.key==="Enter"||e.key===" "){e.preventDefault();ddEscolhe(d,li)}
  else if(e.key==="Escape"){e.preventDefault();ddFecha();d.querySelector(".dd-b").focus()}
  else if(e.key==="Tab")ddFecha();
});
new MutationObserver(()=>app.querySelectorAll("select:not([data-dd])").forEach(ddMonta)).observe(app,{childList:true,subtree:true});

/* ---------- dados sempre atualizados, sem F5 ---------- */
function atualiza(forca){
  const mudou=recarrega();
  if(!mudou&&!forca)return;
  badges();
  const tela={home,mat:materia,des:desemp,rev:()=>revisar(false)}[VIEW];
  if(tela){const y=scrollY;tela();scrollTo(0,y)}
}
addEventListener("storage",e=>{
  if(e.key===null||e.key===K+"d")atualiza();
  else if(e.key===K+"sessao"&&VIEW==="home")atualiza(true);
});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)atualiza()});
addEventListener("pageshow",e=>{if(e.persisted)atualiza()});
addEventListener("focus",()=>atualiza());

boot();
tema(ler("tema","claro"));
Promise.all(MAT.map(carrega)).then(()=>{MAT.forEach(m=>(BANCO[m.id]||[]).forEach(q=>INFO[q.id]={m:m.id,t:q.tema||"Outros"}));home()});
