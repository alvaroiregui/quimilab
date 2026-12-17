"use strict";
const $=id=>document.getElementById(id);
const app=$('app'),modal=$('modal');
const modes={table:'Tabla periódica',place:'Colocar elementos',formula:'Formular',name:'Nombrar'};
const icons={
 place:'<path fill="#9f93ee" d="M1 4h5v5H1zm0 6h5v5H1zm0 6h5v5H1zm6-6h5v5H7zm0 6h5v5H7zm6 0h5v5h-5z"/><path fill="#74f6c8" d="M13 1h8v2h2v7h-2v2h-2v2h-3v-2h-2v-2h-2V3h1z"/><path fill="#272455" d="M16 4h4v4h-4z"/>',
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
 boardObserver?.disconnect();
 page=where;document.body.className=level===4?'four':'';
 app.innerHTML='<section tabindex="-1" class="'+(where==='home'?'home':'panel '+cls)+'">'+html+'</section>';
 app.querySelectorAll('canvas').forEach(cv=>sprite(cv,cv.dataset.art));
 app.firstElementChild.focus({preventScroll:true});window.scrollTo(0,0)
}
function home(){
 level=0;start=null;
 show('home','<h1 class="heading"><span class="spark"></span>'+pixel('¿En qué curso estás?')+'<span class="spark"></span></h1><div class="courses">'+
 [2,4].map(l=>'<button class="course '+(l===4?'purple':'')+'" aria-label="'+l+'º ESO" data-do="level'+l+'"><span class="tilewrap"><span class="tile"><span class="artbox"><canvas aria-hidden="true" data-art="'+(l===2?'flask':'atom')+'"></canvas></span><span class="courseLabel">'+pixel(l+'º ESO')+'</span></span></span></button>').join('')+
 '</div><div class="hint">'+icon('pad')+'Rondas de 10 o 30 preguntas</div>')
}
function menu(){
 mode='';start=null;
 let descriptions={table:level===2?'Relaciona cada símbolo con su elemento.':'Marca los números de oxidación de cada elemento.',place:'Completa la tabla con 30 elementos.',formula:'Lee el nombre y elige su fórmula.',name:'Mira la fórmula y marca todos sus nombres válidos.'};
 show('menu','<div class="row">'+pill()+link('Cambiar curso','home')+'</div><h1>¿Qué quieres practicar?</h1>'+
 Object.keys(modes).filter(k=>level===4||k!=='place').map(k=>'<button data-do="'+k+'" class="select">'+icon(k)+'<span><b>'+modes[k]+'</b><small>'+descriptions[k]+'</small></span></button>').join(''),'menu')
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
// Cada familia comparte elemento central. El metal no cambia en una pregunta.
const ionSeries=[
 'NO3 NO2','SO4 SO3','CO3 CO2','PO4 PO3','BO3 BO2',
 'ClO ClO2 ClO3 ClO4','BrO BrO2 BrO3 BrO4','IO IO2 IO3 IO4',
 'CrO4 Cr2O7','MnO4 MnO4_2','SeO3 SeO4','TeO4 TeO3','AsO4 AsO3',
 'HS S HSO3 HSO4','HSe Se HSeO3 HSeO4','HTe Te HTeO3 HTeO4',
 'HCO3 HCO2 CO3','HSO3 HSO4 SO3 SO4','HPO4 H2PO4 HPO3 H2PO3',
 'H2BO3 HBO3 BO3','HAsO3 HAsO4 H2AsO3 H2AsO4','HSeO3 HSeO4 SeO3 SeO4'
].map(s=>s.split(' '));
const relatedIons={...radicals,CO2:['carbonito',2],BO2:['metaborato',1],IO4:['peryodato',1],
 MnO4_2:['manganato',2],TeO3:['telurito',2],AsO3:['arsenito',3],
 HTeO3:['hidrogenotelurito',1],HTeO4:['hidrogenotelurato',1],
 H2AsO3:['dihidrogenoarsenito',1],H2AsO4:['dihidrogenoarsenato',1]};
const omitStock='En clase omitimos el número romano si el metal tiene un solo número de oxidación en la tabla.';
function altSalts(c,name){
 const {tag:r,core:s,ion:{p,a,b}}=c,metal=elems[s],fixed=metal.ox.length===1;
 const others=metal.ox.filter(v=>v!==p);
 const other=fixed?p:pick(others.filter(v=>v<=4).length?others.filter(v=>v<=4):others);
 const stock=(v,show=!fixed)=>' de '+metal.n+(show?'('+roman[v]+')':'');
 const label=(t,ending)=>cap(relatedIons[t][0])+ending;
 const pair=(t,num=p)=>{
  const charge=relatedIons[t][1],d=gcd(num,charge);
  return ionFormula(s,t.split('_')[0],charge/d,num/d)
 };
 const countFormula=(a1,b1)=>ionFormula(s,r,a1,b1);
 const countName=(a1,b1)=>cap((r==='O'&&a1===1&&b1===1?'mon':pref[b1])+radicals[r][0]+' de '+pref[a1]+metal.n);
 const ratios=[[a,b-1],[a,b+1],[a-1,b],[a+1,b],[b,a],[1,1],[1,2],[1,3],[2,1]];
 const wrongRatio=shuffle(ratios.filter(([i,j])=>i>0&&j>0&&i*b!==a*j&&gcd(i,j)===1))
  .sort(([i,j],[k,l])=>Math.abs(i-a)+Math.abs(j-b)-Math.abs(k-a)-Math.abs(l-b));
 if(c.k==='s'||c.k==='d'){
  const group=ionSeries.find(g=>g[0]===r)||ionSeries.find(g=>g.includes(r)&&g[0].startsWith('H')===r.startsWith('H'));
  const related=group.filter(t=>t!==r);
  const twin={HPO3:'H2PO3',H2PO3:'HPO3',HPO4:'H2PO4',H2PO4:'HPO4'};
  const near=twin[r]||related[0],rest=related.filter(t=>t!==near);
  if(name){
   const alt=stock(other,true);
   const main=stock(p);
   // No añadir opciones de relleno si solo hay dos nombres que contrastar.
   if(fixed&&group.length===2&&Math.random()<.5)return [label(near,main)];
   if(fixed&&['Cl','Br','I'].some(x=>r.startsWith(x+'O')))return related.map(t=>label(t,main));
   if(fixed&&rest.length&&r!=='HPO4'&&r!=='H2PO4'&&Math.random()<.55)return related.map(t=>label(t,main));
   return [label(near,main),label(r,alt),label(near,alt)];
  }
  let mistakes=[pair(near),fixed?countFormula(...wrongRatio[0]):pair(r,other)];
  if(rest.length)mistakes.push(pair(pick(rest)));
  else if(!fixed)mistakes.push(pair(near,other));
  return mistakes;
 }
 const candidates=wrongRatio.map(([i,j])=>name?countName(i,j):countFormula(i,j));
 if(fixed){
  if(name)candidates.splice(1,0,label(r,stock(p,true)));
  if(r==='O'&&[1,2].includes(p)){
   candidates.unshift(name?'Peróxido de '+metal.n:s+(p===1?'2':'')+'O2')
  }
 }else{
  const d=gcd(other,radicals[r][1]);
  if(name)candidates.unshift(label(r,stock(other)),countName(radicals[r][1]/d,other/d));
  else candidates.unshift(pair(r,other))
 }
 return candidates.slice(0,name?4:pick([2,3]))
}
function altMolecules(c,name){
 const {tag:r,f,core:s}=c;
 if(c.k==='a'){
  const other=bank.filter(x=>x.k==='a'&&x.core===s&&x!==c);
  return shuffle(other).map(x=>name?x.names[0]:x.f)
 }
 if(r==='per'){
  const n=elems[s].n,mono=f.includes('2O');
  return name?['Óxido de '+n,(mono?'Dióxido de ':'Dióxido de di')+n]:
    [s+(mono?'2':'')+'O',s+(mono?'O2':'2O2')]
 }
 if(r==='aq'||r==='HX'){
  const pure=f.split(' ')[0],symbol=pure.replace(/^H2?/,'');
  const root=radicals[symbol][0],two=pure.startsWith('H2');
  if(name){
   if(r==='aq'){
    const acids=bank.filter(x=>x.k==='a'&&x.core===symbol);
    return acids.length?shuffle(acids).slice(0,2).map(x=>x.names[0]):['Fluoruro de dihidrógeno','Difluoruro de hidrógeno']
   }
   return [cap(root)+' de '+(two?'tri':'di')+'hidrógeno','Di'+root+' de hidrógeno']
  }
  const suffix=r==='aq'?' (aq)':'';
  return ['H'+(two?'':'2')+symbol+suffix,'H'+symbol+'2'+suffix]
 }
 if(r==='H'){
  const n=elems[s].n;
  return [2,3,4].filter(i=>i!==+f.at(-1)).map(i=>name?cap(pref[i])+'hidruro de '+n:s+'H'+i)
 }
 if(r==='hal'){
  const x=f.match(/(Cl|Br|I)/)[0];
  return [1,3,5,7].map(i=>['O'+(i===1?'':i)+x+'2','Di'+radicals[x][0]+' de '+pref[i]+'oxígeno']).filter(v=>v[0]!==f).map(v=>v[name?1:0])
 }
 const [,central,i,partner,j]=f.match(/^([A-Z][a-z]?)(\d?)([A-Z][a-z]?)(\d?)$/);
 const atom=elems[central],val=roman.indexOf(c.names[1].match(/\(([IV]+)\)/)[1]);
 const alt=shuffle(atom.ox.filter(v=>v>0&&v!==val)),q=radicals[partner][1];
 const ratios=alt.map(v=>[q/gcd(q,v),v/gcd(q,v)]).concat([[1,1],[1,2],[1,3],[1,4],[2,3]]);
 const changed=ratios.filter(([a,b])=>a!==(+i||1)||b!==(+j||1));
 if(!name)return changed.map(([a,b])=>ionFormula(central,partner,a,b)).slice(0,3);
 const [a,b]=changed[0];
 return [cap(r)+' de '+atom.n+'('+roman[alt[0]||val-1]+')',
  cap((r==='óxido'&&a===1&&b===1?'mon':pref[b])+r+' de '+pref[a]+atom.n)]
}
function challenge(c,m){
 const name=m==='name',names=namesOf(c,4),answers=name?names:[sub(c.f)];
 let choices=c.ion?altSalts(c,name):altMolecules(c,name);
 if(!name)choices=choices.map(sub);
 const options=shuffle([...new Set([...answers,...choices])].slice(0,4));
 let tip=c.tip;
 if(c.ion&&name&&elems[c.core].ox.length===1&&options.some(t=>/\([IV]+\)/.test(t)))tip+=' '+omitStock;
 if(c.tag==='HPO4'||c.tag==='H2PO4')tip='HPO₄²⁻ es hidrogenofosfato y H₂PO₄⁻ es dihidrogenofosfato. '+tip;
 const multi=name&&['b','h'].includes(c.k)&&c.tag!=='aq'&&c.tag!=='hal';
 return {type:name?'names':'formula',kind:kinds[c.k],prompt:name?sub(c.f):pick(names),
  desc:!name?'Elige la fórmula correcta.':multi?'Marca todos los nombres correctos.':'Elige el nombre según las reglas de clase.',
  answers,options,multi,tip}
}

function compoundQuestion(c,pool,m,l){
 if(l===4)return challenge(c,m);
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
// Grupos visibles en la tabla de 4.º. El espacio tras el grupo 2 no es una casilla.
const groups=[1,2,6,7,8,9,10,11,12,13,14,15,16,17,18];
const cells=[
 [1,1,'H'],[1,18,'He'],
 [2,1,'Li Be'],[2,13,'B C N O F Ne'],
 [3,1,'Na Mg'],[3,13,'Al Si P S Cl Ar'],
 [4,1,'K Ca'],[4,6,'Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'],
 [5,1,'Rb Sr'],[5,10,'Pd Ag Cd In Sn Sb Te I Xe'],
 [6,1,'Cs Ba'],[6,10,'Pt Au Hg Tl Pb'],[6,18,'Rn'],
 [7,1,'Fr Ra']
].flatMap(([period,start,symbols])=>symbols.split(' ').map((s,i)=>({
 s,period,group:start+i,n:cap(elems[s].n),where:'Grupo '+(start+i)+', período '+period
})));
function placeRound(){
 return shuffle(cells).slice(0,30).map(cell=>({
  type:'place',prompt:cell.n,cell,answers:[cell.n+' ('+cell.s+') · '+cell.where],
  tip:'',options:cells.map(t=>t.n+' ('+t.s+') · '+t.where)
 }))
}
let fullBoard=false,boardOffset=0,boardObserver;
const colIndex=g=>groups.indexOf(g)+(g>2?2:1);
function boardQuestion(q,top){
 const cols=groups.map(g=>'<span style="grid-column:'+colIndex(g)+';grid-row:1">'+g+'</span>').join('');
 const buttons=cells.map((cell,i)=>'<button class="slot" aria-label="'+cell.where+'" data-cell="'+i+'" style="grid-column:'+colIndex(cell.group)+';grid-row:'+(cell.period+1)+'"></button>').join('');
 const arrow=(direction,label)=>'<button class="pan '+direction+'" data-do="'+direction+'" aria-label="'+label+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
 show('question',top+'<div class="subject">4º ESO · Colocar elementos</div>'+
  '<h1 class="prompt">'+q.prompt+'</h1><div id="response" role="status"><p class="instruction">Toca su casilla en la tabla periódica.</p></div>'+
  '<div class="viewport"><div class="board" role="group" aria-label="Tabla periódica">'+cols+buttons+'</div></div>'+
  '<div class="boardnav" hidden><div class="rail" aria-hidden="true"><i></i></div>'+
  arrow('left','Desplazar tabla a la izquierda')+'<button id="zoom" class="link" data-do="zoom"></button>'+arrow('right','Desplazar tabla a la derecha')+'</div>'+
  '<button class="action primary" data-do="next" hidden id="submit">Siguiente elemento</button>','placing');
 paintBoard();
 const view=app.querySelector('.viewport');
 view.addEventListener('scroll',syncBoard,{passive:true});
 layoutBoard();
 boardObserver=new ResizeObserver(layoutBoard);
 boardObserver.observe(view);
 start=performance.now()
}
function syncBoard(){
 const view=app.querySelector('.viewport');
 if(!view||view.clientWidth>=view.scrollWidth)return;
 const width=view.clientWidth,max=view.scrollWidth-width;
 boardOffset=Math.max(0,Math.min(max,view.scrollLeft));
 const thumb=app.querySelector('.rail i');
 thumb.style.width=100*width/view.scrollWidth+'%';
 thumb.style.transform='translateX('+100*boardOffset/width+'%)';
 view.classList.toggle('more-left',boardOffset>=1);
 view.classList.toggle('more-right',boardOffset<max-1);
 app.querySelector('.pan.left').disabled=boardOffset<1;
 app.querySelector('.pan.right').disabled=boardOffset>=max-1
}
function layoutBoard(){
 const view=app.querySelector('.viewport');
 if(!view)return;
 const board=view.firstElementChild;
 const narrow=view.clientWidth<parseFloat(getComputedStyle(board).getPropertyValue('--wide'));
 const overview=narrow&&fullBoard;
 board.classList.toggle('overview',overview);
 app.querySelector('.boardnav').hidden=!narrow;
 app.querySelector('.boardnav').classList.toggle('compact',overview);
 $('zoom').textContent=overview?'Ampliar tabla':'Ver tabla completa';
 $('zoom').setAttribute('aria-pressed',String(overview));
 const hint=app.querySelector('.instruction');
 if(hint)hint.textContent=narrow&&!overview?'Desliza la tabla y toca la casilla.':'Toca su casilla en la tabla periódica.';
 if(narrow&&!overview){view.scrollLeft=boardOffset;syncBoard()}
 else view.classList.remove('more-left','more-right');
 if(locked)revealAnswer()
}
function panBoard(left){
 const view=app.querySelector('.viewport');
 view.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function revealAnswer(){
 const view=app.querySelector('.viewport'),answer=view.querySelector('.latest:not(.miss)');
 if(!answer||view.clientWidth>=view.scrollWidth)return;
 const rect=view.getBoundingClientRect(),target=answer.getBoundingClientRect();
 const marginLeft=view.scrollLeft>0?14:0,marginRight=view.scrollLeft+view.clientWidth<view.scrollWidth?14:0;
 if(target.left>=rect.left+marginLeft&&target.right<=rect.right-marginRight)return;
 // Si caben las dos casillas, mantener a la vista tanto el fallo como la solución.
 const wrong=view.querySelector('.miss.latest')?.getBoundingClientRect()||target;
 const start=Math.min(wrong.left,target.left),end=Math.max(wrong.right,target.right);
 const center=end-start<=rect.width-8?(start+end)/2:(target.left+target.right)/2;
 view.scrollLeft+=center-rect.left-rect.width/2;
 syncBoard()
}
function paintBoard(){
 // Un hueco marcado en rojo sigue disponible hasta que se coloca su elemento.
 const placed=new Map(results.map(r=>[r.q.cell,r]));
 const misses=new Set(results.filter(r=>!r.ok).map(r=>r.guess));
 const last=locked?results.at(-1):null;
 app.querySelectorAll('.slot').forEach((el,i)=>{
  const cell=cells[i],result=placed.get(cell),miss=!result&&misses.has(cell);
  el.disabled=locked||!!result;
  el.className='slot';
  el.textContent=result?cell.s:'';
  let label=cell.where;
  if(result){
   el.classList.add(result.ok?'hit':'corrected');
   label=cell.n+' · '+cell.where+(result.ok?' · Acierto':' · Corregido')
  }else if(miss){
   el.classList.add('miss');
   label+=' · Fallo anterior, disponible'
  }
  if(last&&(cell===last.q.cell||cell===last.guess))el.classList.add('latest');
  el.setAttribute('aria-label',label)
 })
}
function placeAnswer(i){
 if(locked||mode!=='place'||page!=='question'||results.some(r=>r.q.cell===cells[i]))return;
 locked=true;elapsed=runTime();start=null;updateTime();
 const q=questions[results.length],guess=cells[i],ok=guess===q.cell;
 results.push({q,guess,selected:[q.options[i]],ok});
 beep(ok?[530,670,800]:[300,205],.095);
 paintBoard();
 revealAnswer();
 app.querySelector('.steps .active').className=ok?'good':'bad';
 $('response').innerHTML='<div class="feedback '+(ok?'':'fail')+'">'+(ok?'✓ ¡Bien!':'× Incorrecto')+'</div><span>'+q.cell.s+' · '+q.cell.where+'</span>';
 const next=$('submit');next.hidden=false;
 next.textContent=results.length===questions.length?'Ver resultado':'Siguiente elemento';
 next.focus({preventScroll:true});
 if(next.getBoundingClientRect().bottom>innerHeight-8)next.scrollIntoView({block:'end'})
}

function round(l,m,f){
 if(l===4&&m==='place')return placeRound();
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
 fullBoard=false;boardOffset=0;family=f;questions=round(level,mode,f);elapsed=0;results=[];question()
}
function runTime(){return elapsed+(start===null?0:performance.now()-start)}
function updateTime(){if($('time'))$('time').textContent=timeString(runTime())}
setInterval(updateTime,250);
function question(){
 selected=[];locked=false;
 let q=questions[results.length];
 let steps=questions.map((v,i)=>'<i class="'+(i===results.length?'active':i>results.length?'':results[i].ok?'good':'bad')+'"></i>').join('');
 const top='<div class="row">'+link('Salir','exit')+'<div class="info">Pregunta '+(results.length+1)+' de '+questions.length+'</div><div class="stat">'+icon('time')+'<span id="time">'+timeString(elapsed)+'</span></div></div><div class="steps">'+steps+'</div>';
 if(q.type==='place')return boardQuestion(q,top);
 const stack=q.type==='formula'&&q.options.some(v=>v.length>8)?' long':'';
 show('question',top+'<div class="subject">'+level+'º ESO · '+modes[mode]+(q.kind?' · '+q.kind:'')+'</div>'+
 '<h1 class="prompt '+(['names','element'].includes(q.type)?'formula':'')+'">'+q.prompt+'</h1><p class="instruction">'+q.desc+'</p><div class="options '+q.type+stack+'">'+q.options.map((o,i)=>'<button aria-pressed="false" class="option" data-i="'+i+'">'+(q.type==='names'?'<span class="mark" aria-hidden="true"></span>':'')+'<span>'+o+'</span></button>').join('')+'</div><div id="response" role="status"></div><button id="submit" class="action primary" data-do="check" disabled>Comprobar</button>');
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
 const total=questions.length,grade=Number((10*score/total).toFixed(1)).toLocaleString('es-ES');
 beep(score===total?[523,659,784,1046,1318]:[523,659,784],.14);
 show('finish','<div class="subject">'+level+'º ESO · '+modes[mode]+(family!=='all'?' · '+kinds[family]:'')+'</div><h1>'+(score===total?'¡Partida perfecta!':score/total>=.7?'¡Buen trabajo!':'¡Ronda completada!')+'</h1><div class="score">'+grade+' / 10</div><div class="summary row"><span>'+score+' de '+total+' aciertos</span><span class="stat">'+icon('time')+timeString(elapsed)+'</span></div><div class="actions">'+action('Otra partida','again',true)+action('Cambiar modo','menu')+'</div>'+
 (errors.length?'<details><summary>Repasar '+errors.length+(errors.length===1?' fallo':' fallos')+'</summary>'+errors.map(({q,selected})=>'<div class="review"><b>'+q.prompt+'</b><p>Marcaste '+selected.join(' · ')+'</p><p class="solution">Solución · '+q.answers.join(' · ')+'</p><small>'+q.tip+'</small></div>').join('')+'</details>':'')+'<div style="margin-top:16px">'+link('Cambiar curso','home')+'</div>','results')
}
function popup(to){
 let leave=to!=='help';
 const title=leave?'<h2 id="modalTitle">¿Salir de la partida?</h2>':
  '<div class="help-title"><h2 id="modalTitle" tabindex="-1" autofocus>Cómo jugar</h2>'+
  '<a class="link projects" href="https://alvaroiregui.github.io/" target="_blank" rel="noopener" aria-label="Más proyectos de Álvaro Iregui en otra pestaña">Más proyectos</a></div>';
 modal.innerHTML=title+(leave?'<p>Se perderán las respuestas de esta ronda.</p>':'<p>Elige tu curso y un modo. Las rondas tienen <b>10 preguntas</b>, salvo <b>Colocar elementos</b> en 4.º. Desliza la tabla hacia los lados y toca la casilla de cada uno de los 30 elementos. Los aciertos se quedan en verde. Si fallas, el hueco que has tocado queda en rojo y el símbolo aparece en naranja en su sitio. Puedes volver a elegir los huecos rojos.</p><p>En <b>Tabla periódica</b>, relaciona símbolos y nombres en 2.º. En 4.º marca todos los números de oxidación de la tabla de clase, incluidos los que van entre paréntesis.</p><p>En <b>Formular</b>, elige una fórmula. En <b>Nombrar</b>, selecciona todos los nombres válidos entre los que aparecen.</p><p>En 4.º omitimos el número romano si el metal solo tiene un número de oxidación en la tabla de clase.</p><p>En los modos con opciones, marca todas las respuestas correctas y ninguna incorrecta. Pulsa <b>Comprobar</b>. La nota se calcula sobre 10. El reloj se para mientras lees cada corrección.</p><a class="link offline" href="QuimiLab.html?v=6" download="QuimiLab.html">Descargar el juego para usarlo sin conexión</a>')+'<div class="actions">'+(leave?action('Seguir','close',true)+action('Salir',to):action('Entendido','close',true))+'</div>';
 modal.showModal()
}
function go(k){
 if(modal.open)modal.close();
 if(k==='check')return check();
 if(k==='zoom'){fullBoard=!fullBoard;layoutBoard();return}
 if(k==='left'||k==='right'){
  const view=app.querySelector('.viewport');
  panBoard(view.scrollLeft+(k==='left'?-1:1)*(view.clientWidth-54));return
 }
 if(k==='next'&&locked){
  // El último evento de desplazamiento puede seguir pendiente al avanzar.
  if(mode==='place')syncBoard();
  return results.length===questions.length?finish():question()
 }
 beep();
 if(k==='home')home();
 if(k==='level2'||k==='level4'){level=Number(k.at(-1));menu()}
 if(k==='menu')menu();
 if(k==='exit')popup('menu');
 if(k==='place'&&level===4){mode=k;play('all');return}
 if(k==='table'||k==='name'||k==='formula'){mode=k;if(k==='table')play('all');else filter()}
 if(k.startsWith('play-'))play(k.slice(5));
 if(k==='again')play(family)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.cell!==undefined)placeAnswer(Number(b.dataset.cell));
 else if(b.dataset.i!==undefined)choose(Number(b.dataset.i));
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
