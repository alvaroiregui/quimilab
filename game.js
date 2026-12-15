"use strict";
const $=id=>document.getElementById(id);
const app=$('app'),modal=$('modal');
const modes={table:'Tabla periódica',formula:'Formular',name:'Nombrar'};
const icons={
 sound:'<path d="M1 8h5l6-5v18l-6-5H1z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-12q8 8 0 16" fill="none" stroke="currentColor" stroke-width="2.4"/>',
 mute:'<path d="M1 8h5l6-5v18l-6-5H1z" fill="currentColor"/><path d="M15 8l8 8m0-8-8 8" stroke="currentColor" stroke-width="2.5"/>',
 pad:'<path fill="currentColor" d="M4 5h16v2h2v3h1v9h-5v-2h-2v-2H8v2H6v2H1v-9h1V7h2z"/><path fill="#342658" d="M6 8h2v2h2v2H8v2H6v-2H4v-2h2zm9 3h2v2h-2zm3-3h2v2h-2z"/>',
 time:'<path fill="none" stroke="currentColor" stroke-width="2.5" d="M9 2h6m-3 0v3m6 2 2-2M12 8v5l3 2M4 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0"/>',
 table:'<path fill="#63f7c5" d="M2 3h4v4H2zm0 5h4v4H2zm0 5h4v4H2zm5 0h4v4H7zm0-5h4v4H7z"/><path fill="#ffee96" d="M12 8h4v4h-4zm0 5h4v4h-4zm5 0h4v4h-4z"/><path fill="#daafff" d="M17 3h4v4h-4zm0 5h4v4h-4zM7 19h9v2H7z"/>',
 formula:'<path fill="#ffb571" d="M4 6h4v4H4zm11 8h4v4h-4z"/><path stroke="#ecdaff" stroke-width="2" d="M6 8l6 4 6-7m-6 7 6 6M6 8l-2 9"/><path fill="#78f8d3" d="M1 15h6v6H1zm8-6h6v6H9z"/><path fill="#ffd37a" d="M15 2h6v6h-6zM3 5h6v6H3z"/><path fill="#d295ff" d="M15 15h6v6h-6z"/>',
 name:'<path fill="#f3eaff" d="M5 2h12v3h3v17H5z"/><path fill="#9d79ea" d="M3 2h3v20H3zm12 0h2v2h3v3h-5z"/><path fill="#6642b3" d="M8 9h9v2H8zm0 4h9v2H8zm0 4h5v2H8z"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>';
let level=0,mode='',family='all',page='home',questions=[],results=[],selected=[],locked=false,elapsed=0,start=null,muted=false,audioCtx;
const tint=()=>level===2?'flask':'atom';
const pill=()=>'<div class="pill"><canvas data-art="'+tint()+'" aria-hidden="true"></canvas>'+level+'º ESO</div>';
const link=(txt,act)=>'<button class="link" data-do="'+act+'">'+txt+'</button>';
const action=(txt,act,primary=false)=>'<button class="action '+(primary?'primary':'')+'" data-do="'+act+'">'+txt+'</button>';
const timeString=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
function beep(notes=[490],length=.075){
 if(muted)return;
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  notes.forEach((f,i)=>{
   let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+i*length;
   o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+length+.02)
  })
 }catch{}
}
function soundIcon(){
 $('sound').innerHTML=icon(muted?'mute':'sound');
 $('sound').setAttribute('aria-label',muted?'Activar sonido':'Silenciar sonido');
 $('sound').setAttribute('aria-pressed',String(!muted))
}
function show(where,html,cls=''){
 page=where;document.body.className=level===4?'four':'';
 app.innerHTML='<section tabindex="-1" class="'+(where==='home'?'home':'panel '+cls)+'">'+html+'</section>';
 app.querySelectorAll('canvas').forEach(cv=>sprite(cv,cv.dataset.art));
 app.firstElementChild.focus({preventScroll:true});window.scrollTo(0,0)
}
function home(){
 level=0;start=null;
 show('home','<h1 class="heading"><span class="spark"></span>'+pixel('¿En qué curso estás?')+'<span class="spark"></span></h1><div class="courses">'+
 [2,4].map(l=>'<button class="course '+(l===4?'purple':'')+'" aria-label="'+l+'º ESO" data-do="level'+l+'"><span class="tilewrap"><span class="tile"><span class="artbox"><canvas aria-hidden="true" data-art="'+(l===2?'flask':'atom')+'"></canvas></span><span class="courseLabel">'+pixel(l+'º ESO')+'</span></span></span></button>').join('')+
 '</div><div class="hint">'+icon('pad')+'10 preguntas por partida</div>')
}
function menu(){
 mode='';start=null;
 let descriptions={table:level===2?'Relaciona cada símbolo con su elemento.':'Marca los números de oxidación de cada elemento.',formula:'Lee el nombre y elige su fórmula.',name:'Mira la fórmula y marca todos sus nombres válidos.'};
 show('menu','<div class="row">'+pill()+link('Cambiar curso','home')+'</div><h1>¿Qué quieres practicar?</h1>'+
 Object.keys(modes).map(k=>'<button data-do="'+k+'" class="select">'+icon(k)+'<span><b>'+modes[k]+'</b><small>'+descriptions[k]+'</small></span></button>').join(''),'menu')
}
function filter(){
 show('filter','<div class="row">'+pill()+link('Cambiar modo','menu')+'</div><h1>'+modes[mode]+'</h1><p>Elige qué compuestos quieres practicar.</p><div class="filter">'+action('Mezcla de todos','play-all',true)+
 Object.entries(kinds).slice(0,level===2?2:5).map(([k,v])=>action(v,'play-'+k)).join('')+'</div>','menu')
}
const weighted=(a,weight)=>a.map(x=>[x,Math.random()**(1/weight(x))]).sort((a,b)=>b[1]-a[1]).map(p=>p[0]);
const common='Na K Mg Ca Al Fe Cu Cl O H C N S Zn Pb P Br Ag Au'.split(' ');
function tableRound(l){
 let pool=Object.values(elems).filter(e=>e.level<=l&&(l===2||e.ox.length));
 let choices=weighted(pool,e=>common.includes(e.s)?2.4:1).slice(0,10);
 if(l===4){
  const special=shuffle(pool.filter(e=>e.ox.length>=3&&!choices.includes(e))).slice(0,2);
  choices=shuffle(choices.slice(special.length).concat(special))
 }
 return choices.map((e,i)=>{
  if(l===4)return {type:'ox',prompt:cap(e.n)+' ('+e.s+')',desc:'Marca todos los valores de la tabla de 4.º, incluidos los que van entre paréntesis.',answers:e.ox.map(sign),options:[-4,-3,-2,-1,1,2,3,4,5,6,7].map(sign),tip:'En la tabla de clase, '+e.s+' figura con '+e.ox.map(sign).join(', ')+'.'+(['O','N'].includes(e.s)?' Se incluyen los valores entre paréntesis.':'')};
  let fromSym=i%2===0,show=x=>fromSym?cap(x.n):x.s;
  const near=weighted(pool.filter(x=>x!==e),x=>x.s[0]===e.s[0]||x.n[0]===e.n[0]?12:1);
  return {type:'element',prompt:fromSym?e.s:cap(e.n),desc:fromSym?'¿Cómo se llama este elemento?':'¿Cuál es su símbolo?',options:shuffle([e,...near.slice(0,3)]).map(show),answers:[show(e)],tip:'El símbolo de '+e.n+' es '+e.s+'.'}
 })
}
function namesOf(c,l){return c.names.concat(l===4&&c.more?c.more:[])}
function compoundQuestion(c,pool,m,l){
 const name=m==='name',names=namesOf(c,l),answers=name?names:[sub(c.f)];
 let others=pool.filter(x=>x!==c&&x.k===c.k);
 const rank=x=>(x.tag===c.tag?9:0)+(x.core===c.core?8:0)+(x.core===c.core&&x.tag===c.tag?40:0)+(x.tag.replace(/[0-9]/g,'')===c.tag.replace(/[0-9]/g,'')?7:0)+(c.k==='a'&&c.f.slice(0,2)===x.f.slice(0,2)?2:0)+Math.random()*5;
 others=others.map(x=>[x,rank(x)]).sort((a,b)=>b[1]-a[1]).map(t=>t[0]);
 let falseOpts=others.map(x=>name?pick(namesOf(x,l)):sub(x.f));
 // Two common mistakes: the charge of the metal and the number of repeated groups.
 if(name&&c.names[0].match(/\([IV]+\)$/)&&elems[c.core]){
  let vals=elems[c.core].ox.filter(v=>v>0&&!c.names[0].endsWith('('+roman[v]+')'));
  if(vals.length)falseOpts.unshift(c.names[0].replace(/\([IV]+\)$/,'('+roman[pick(vals)]+')'))
 }
 if(!name&&['s','h','d','b'].includes(c.k)&&radicals[c.tag]&&elems[c.core]&&c.f.startsWith(c.core)&&!c.f.includes(' ')){
  let r=c.tag,s=c.core;
  let guesses=[s+r,s+'2'+r,s+(r.match(/[A-Z].*[A-Z]/)?'('+r+')':r)+'2',s+(r.match(/[A-Z].*[A-Z]/)?'('+r+')':r)+'3'];
  falseOpts.splice(1,0,...shuffle(guesses.filter(t=>t!==c.f)).slice(0,2).map(sub))
 }
 let options=shuffle([...answers,...[...new Set(falseOpts)].filter(x=>!answers.includes(x)).slice(0,4-answers.length)]);
 return {multi:name&&(c.k==='b'||c.k==='h'),type:name?'names':'formula',kind:kinds[c.k],prompt:name?sub(c.f):pick(names),desc:name?(names.length===1&&c.k!=='b'&&c.k!=='h'?'Elige el nombre correcto.':'Marca todos los nombres correctos.'):'Elige la fórmula correcta.',options,answers,tip:c.tip}
}
function round(l,m,f){
 if(m==='table')return tableRound(l);
 const pool=bank.filter(c=>c.l<=l);
 let plan=f==='all'?(l===2?'bbbbbbbhhh':'bbhaaassdd'):f.repeat(10),items=[];
 for(let k of new Set(plan)){
  let list=pool.filter(c=>c.k===k),count=plan.split(k).length-1;
  let ranked=weighted(list,c=>common.includes(c.core)||['Fe','Cu','Na','K','Zn','Ca','Al','Co','Ni','Sn','Cd','Pb'].includes(c.core)?2:1);
  if(l===4&&k==='b')ranked.unshift(pick(list.filter(c=>c.l===4||c.more)));
  if(k==='a'&&count>=3)ranked.unshift(pick(list.filter(c=>['Mn','Cr'].includes(c.tag)||c.names[0].includes('meta')||c.f.includes('2O7'))));
  items.push(...[...new Set(ranked)].slice(0,count))
 }
 return shuffle(items).map(c=>compoundQuestion(c,pool,m,l))
}
function play(f){
 family=f;questions=round(level,mode,f);elapsed=0;results=[];question()
}
function runTime(){return elapsed+(start===null?0:performance.now()-start)}
function updateTime(){if($('time'))$('time').textContent=timeString(runTime())}
setInterval(updateTime,250);
function question(){
 selected=[];locked=false;
 let q=questions[results.length];
 let steps=questions.map((v,i)=>'<i class="'+(i===results.length?'active':i>results.length?'':results[i].ok?'good':'bad')+'"></i>').join('');
 show('question','<div class="row">'+link('Salir','exit')+'<div class="info">Pregunta '+(results.length+1)+' de '+questions.length+'</div><div class="stat">'+icon('time')+'<span id="time">'+timeString(elapsed)+'</span></div></div><div class="steps">'+steps+'</div><div class="subject">'+level+'º ESO · '+modes[mode]+(q.kind?' · '+q.kind:'')+'</div>'+
 '<h1 class="prompt '+(['names','element'].includes(q.type)?'formula':'')+'">'+q.prompt+'</h1><p class="instruction">'+q.desc+'</p><div class="options '+q.type+'">'+q.options.map((o,i)=>'<button aria-pressed="false" class="option" data-i="'+i+'">'+(q.type==='names'?'<span class="mark" aria-hidden="true"></span>':'')+'<span>'+o+'</span></button>').join('')+'</div><div id="response" role="status"></div><button id="submit" class="action primary" data-do="check" disabled>Comprobar</button>');
 start=performance.now()
}
function choose(i){
 if(locked)return;
 const q=questions[results.length],v=q.options[i],multi=q.type==='ox'||q.multi;
 selected=selected.includes(v)?selected.filter(x=>x!==v):multi?[...selected,v]:[v];
 app.querySelectorAll('.option').forEach((el,j)=>{
  let yes=selected.includes(q.options[j]);el.setAttribute('aria-pressed',yes);
  if(el.firstElementChild.classList.contains('mark'))el.firstElementChild.textContent=yes?'✓':''
 });
 $('submit').disabled=!selected.length;beep([selected.includes(v)?530:330],.055)
}
function check(){
 if(locked||!selected.length)return;
 locked=true;elapsed=runTime();start=null;updateTime();
 let q=questions[results.length],ok=q.answers.length===selected.length&&selected.every(v=>q.answers.includes(v));
 results.push({q,selected,ok});beep(ok?[530,670,800]:[300,205],.095);
 app.querySelectorAll('.option').forEach((el,j)=>{
  let v=q.options[j],sel=selected.includes(v),right=q.answers.includes(v);
  el.disabled=true;if(!sel&&!right)return;
  el.classList.add(sel?(right?'correct':'wrong'):'missed');
  if(q.type==='names')el.firstElementChild.textContent=right?'✓':'×';
  else el.lastElementChild.textContent=(right?'✓ ':'× ')+v;
 });
 $('response').innerHTML='<div class="feedback '+(ok?'':'fail')+'">'+(ok?'¡Correcto!':selected.every(x=>q.answers.includes(x))?'Te falta alguna opción':'Revisa tu respuesta')+'</div>'+
 (!ok&&q.type!=='ox'?'<p class="explain">Solución · '+q.answers.join(' y ')+'</p>':'')+'<p class="explain">'+q.tip+'</p>';
 let b=$('submit');b.textContent=results.length===questions.length?'Ver resultado':'Siguiente pregunta';b.dataset.do='next';b.focus({preventScroll:true});
 if(b.getBoundingClientRect().bottom>innerHeight-8)b.scrollIntoView({block:'end'})
}
function finish(){
 const score=results.filter(r=>r.ok).length,errors=results.filter(r=>!r.ok);
 beep(score===10?[523,659,784,1046,1318]:[523,659,784],.14);
 show('finish','<div class="subject">'+level+'º ESO · '+modes[mode]+(family!=='all'?' · '+kinds[family]:'')+'</div><h1>'+(score===10?'¡Partida perfecta!':score>=7?'¡Buen trabajo!':'¡Ronda completada!')+'</h1><div class="score">'+score+' / 10</div><div class="summary row"><span>'+score+' '+(score===1?'acierto':'aciertos')+'</span><span class="stat">'+icon('time')+timeString(elapsed)+'</span></div><div class="actions">'+action('Otra partida','again',true)+action('Cambiar modo','menu')+'</div>'+
 (errors.length?'<details><summary>Repasar '+errors.length+(errors.length===1?' fallo':' fallos')+'</summary>'+errors.map(({q,selected})=>'<div class="review"><b>'+q.prompt+'</b><p>Marcaste '+selected.join(' · ')+'</p><p class="solution">Solución · '+q.answers.join(' · ')+'</p><small>'+q.tip+'</small></div>').join('')+'</details>':'')+'<div style="margin-top:16px">'+link('Cambiar curso','home')+'</div>','results')
}
function popup(to){
 let leave=to!=='help';
 modal.innerHTML='<h2 id="modalTitle">'+(leave?'¿Salir de la partida?':'Cómo jugar')+'</h2>'+(leave?'<p>Se perderán las respuestas de esta ronda.</p>':'<p>Elige tu curso y un modo. Cada partida tiene <b>10 preguntas</b>. Toca las respuestas y pulsa <b>Comprobar</b>.</p><p>En <b>Tabla periódica</b>, relaciona símbolos y nombres en 2.º. En 4.º marca todos los números de oxidación de la tabla de clase, incluidos los que van entre paréntesis.</p><p>En <b>Formular</b>, elige una fórmula. En <b>Nombrar</b>, selecciona todos los nombres válidos entre los que aparecen.</p><p>Cada pregunta vale un punto. Para conseguirlo debes marcar todas las opciones correctas y ninguna incorrecta. El reloj se para mientras lees cada corrección.</p><a class="link offline" href="QuimiLab.html" download="QuimiLab.html">Descargar el juego para usarlo sin conexión</a>')+'<div class="actions">'+(leave?action('Seguir','close',true)+action('Salir',to):action('Entendido','close',true))+'</div>';
 modal.showModal()
}
function go(k){
 if(modal.open)modal.close();
 if(k==='check')return check();
 if(k==='next')return results.length===questions.length?finish():question();
 beep();
 if(k==='home')home();
 if(k==='level2'||k==='level4'){level=Number(k.at(-1));menu()}
 if(k==='menu')menu();
 if(k==='exit')popup('menu');
 if(k==='table'||k==='name'||k==='formula'){mode=k;if(k==='table')play('all');else filter()}
 if(k.startsWith('play-'))play(k.slice(5));
 if(k==='again')play(family)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.i!==undefined)choose(Number(b.dataset.i));
 else if(b.dataset.do)go(b.dataset.do);
 else if(b.id==='logo')page==='question'?popup('home'):home();
 else if(b.id==='help')popup('help');
 else if(b.id==='sound'){muted=!muted;soundIcon();beep();try{localStorage.setItem('quimilab-muted',muted?'1':'0')}catch{}}
});
function init(){
 try{muted=localStorage.getItem('quimilab-muted')==='1'}catch{}
 $('logo').insertAdjacentHTML('beforeend',pixel('QuimiLab'));
 $('author').innerHTML=pixel('Álvaro Iregui');
 soundIcon();landscape();home();window.addEventListener('resize',landscape)
}
init();
