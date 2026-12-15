"use strict";
// Los números son los del material de aula, incluidos los valores entre paréntesis.
const elems={}, extra="In Tl Pd Pt Cr Mn".split(" ");
for(const row of [
'1 Li:litio Na:sodio K:potasio Rb:rubidio Cs:cesio Fr:francio Ag:plata',
'2 Be:berilio Mg:magnesio Ca:calcio Sr:estroncio Ba:bario Ra:radio Zn:cinc Cd:cadmio',
'3 Al:aluminio Ga:galio In:indio Tl:talio',
'2,3 Fe:hierro Co:cobalto Ni:níquel',
'1,2 Cu:cobre Hg:mercurio','1,3 Au:oro','2,4 Pd:paladio Pt:platino Ge:germanio Sn:estaño Pb:plomo',
'2,3,6 Cr:cromo','2,3,4,6,7 Mn:manganeso','-1,1 H:hidrógeno','-1 F:flúor','-1,1,3,5,7 Cl:cloro Br:bromo I:yodo',
'-2,-1,2 O:oxígeno','-2,2,4,6 S:azufre Se:selenio Te:telurio','-3,1,2,3,4,5 N:nitrógeno',
'-3,3,5 P:fósforo As:arsénico Sb:antimonio','-4,2,4 C:carbono','-4,4 Si:silicio','-3,3 B:boro',
'_ He:helio Ne:neón Ar:argón Kr:criptón Xe:xenón Rn:radón'
]){
 let [vals,...pairs]=row.split(' ');
 for(const pair of pairs){let [s,n]=pair.split(':');elems[s]={s,n,ox:vals==='_'?[]:vals.split(',').map(Number),level:extra.includes(s)?4:2}}
}
const cap=s=>s[0].toUpperCase()+s.slice(1),pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const roman=['','I','II','III','IV','V','VI','VII'],pref=['','','di','tri','tetra','penta','hexa','hepta'];
const bank=[],sub=f=>f.replace(/[0-9]/g,x=>'₀₁₂₃₄₅₆₇₈₉'[x]);
const sign=x=>x>0?'+'+x:'−'+(-x);
function add(k,l,f,names,tip,tag='',core=''){
 bank.push({k,l,f,names:[...new Set(names.filter(Boolean).map(cap))],tip,tag,core})
}
const kinds={b:'Binarios',h:'Hidróxidos',a:'Oxoácidos',s:'Oxosales',d:'Sales ácidas'};
const radicals={
 O:['óxido',2],OH:['hidróxido',1],H:['hidruro',1],Cl:['cloruro',1],Br:['bromuro',1],F:['fluoruro',1],I:['yoduro',1],S:['sulfuro',2],N:['nitruro',3],Se:['selenuro',2],Te:['telururo',2],P:['fosfuro',3],
 NO3:['nitrato',1],NO2:['nitrito',1],SO4:['sulfato',2],SO3:['sulfito',2],CO3:['carbonato',2],PO4:['fosfato',3],PO3:['fosfito',3],BO3:['borato',3],
 ClO:['hipoclorito',1],ClO2:['clorito',1],ClO3:['clorato',1],ClO4:['perclorato',1],BrO:['hipobromito',1],BrO2:['bromito',1],BrO3:['bromato',1],BrO4:['perbromato',1],IO:['hipoyodito',1],IO2:['yodito',1],IO3:['yodato',1],
 CrO4:['cromato',2],Cr2O7:['dicromato',2],MnO4:['permanganato',1],SeO3:['selenito',2],SeO4:['selenato',2],TeO4:['telurato',2],AsO4:['arsenato',3],
 HS:['hidrogenosulfuro',1],HSe:['hidrogenoselenuro',1],HTe:['hidrogenotelururo',1],HCO3:['hidrogenocarbonato',1],HCO2:['hidrogenocarbonito',1],HSO3:['hidrogenosulfito',1],HSO4:['hidrogenosulfato',1],HPO4:['hidrogenofosfato',2],H2PO4:['dihidrogenofosfato',1],HPO3:['hidrogenofosfito',2],H2PO3:['dihidrogenofosfito',1],H2BO3:['dihidrogenoborato',1],HBO3:['hidrogenoborato',2],HAsO3:['hidrogenoarsenito',2],HAsO4:['hidrogenoarsenato',2],HSeO3:['hidrogenoselenito',1],HSeO4:['hidrogenoselenato',1]
};
const gcd=(a,b)=>b?gcd(b,a%b):a;
function ionFormula(s,r,a,b){
 return s+(a>1?a:'')+(b===1?r:(/[A-Z].*[A-Z]/.test(r)?'('+r+')':r)+b)
}
function salts(k,lines){
 for(let line of lines.split('\n').filter(Boolean)){
  let [r,...metals]=line.split(' '),[anion,q]=radicals[r];
  for(let m of metals){
   let [,s,num]=m.match(/^([A-Z][a-z]?)(\d?)$/),{n,ox,level}=elems[s],p=+num||ox[0];
   if(!ox.includes(p)||(!num&&ox.length>1))throw Error(m);
   let a=q/gcd(p,q),b=p/gcd(p,q),f=ionFormula(s,r,a,b);
   let names=[anion+' de '+n+(ox.length>1?'('+roman[p]+')':'')];
   if(k==='b'||k==='h')names.push((r==='O'&&a===1&&b===1?'mon':pref[b])+anion+' de '+pref[a]+n);
   const ion=sub(r),tip=cap(n)+' ('+sign(p)+') y '+ion+' ('+sign(-q)+'). '+(a===1&&b===1?'Las cargas se compensan en proporción 1 a 1.':'La proporción es '+a+' de '+s+' por '+b+' de '+ion+'.')+(b>1&&/[A-Z].*[A-Z]/.test(r)?' Se repite todo el grupo entre paréntesis.':'');
   add(k,k==='b'||k==='h'?level:4,f,names,tip,r,s);bank.at(-1).ion={p,a,b}
  }
 }
}
salts('b',`O Na Li K Mg Ca Sr Ba Zn Cd Al Ga Fe2 Fe3 Cu1 Cu2 Ni2 Ni3 Co2 Co3 Au3 Ag Pb2 Pb4 Sn2 Sn4 Hg2 Cr3 Cr6 Mn2 Mn4 Pd2 Pd4 Pt2 Pt4 In
H Li Na K Be Mg Ca Ba Sr Al Ga Fe2 Fe3 Co3 Au3 In
Cl Na K Li Mg Ca Ba Be Zn Cd Al Fe2 Fe3 Cu1 Cu2 Ni2 Co2 Ag Au3 Pb2 Sn2 Sn4 Hg2 Cr3 Mn2 Pd2 Pt4
F Na K Ca Mg Al Ba
Br K Na Ca Al Fe2 Fe3 Cu1 Cu2 Ag
I Na K Ca Ag Pb2
S Li Na K Mg Ca Zn Al Fe2 Fe3 Cu1 Cu2 Ni2 Co2 Ag Pb2 Sn2 Cd
N Li Mg Ca Al
P Na Ca Al
Se Na Zn Cd
Te Na Cd`);
salts('h',`OH Li Na K Rb Cs Be Mg Ca Ba Sr Zn Cd Al Ga Fe2 Fe3 Cu1 Cu2 Ni2 Ni3 Co2 Co3 Au1 Au3 Pb2 Pb4 Sn2 Sn4 Hg2 Pt2 Pt4 Pd2 Pd4 Cr3 Mn2 In`);
salts('s',`NO3 Na K Ca Mg Ag Cu2 Fe3 Zn Pb2 Ba Al Hg1
NO2 Na K Ca Cu2 Fe2
SO4 Na K Mg Ca Cu2 Fe2 Fe3 Al Ba Cd Zn Pb2
SO3 Na K Ca Cu2 Fe2 Al Zn Co2
CO3 Na K Ca Mg Ba Cu2 Fe2 Mn2 Mn6
PO4 Na K Ca Al Fe3 Cu2
PO3 K Na Ga
BO3 Al Ni3 Co3 Fe3
ClO Na Ca K
ClO2 Na K Ca
ClO3 Na K Ca
ClO4 Na K Ca
BrO Ca Na
BrO2 K Na
BrO3 K Ca
BrO4 Ca Cu1
IO Ca
IO2 Zn
IO3 K Na
CrO4 K Na Pb2
Cr2O7 K Na
MnO4 K Na Ca
SeO3 Cu1 Cu2 Na
SeO4 Na
TeO4 Ca
AsO4 Na`);
salts('d',`HS Be Na K Al Sr Sn2
HSe Na Cu2 Al
HTe Na Pb2 Pb4
HCO3 Na K Ca Mg Al
HCO2 K
HSO3 Na K Ca Fe3
HSO4 Na K Ca Cu2
HPO4 Na K Ca Fe3 Al
H2PO4 Na K Ca Al
HPO3 Cd Sn4 Pd4
H2PO3 Cu1 Na
H2BO3 Na Cs K
HBO3 Cs Na
HAsO3 Pb4 Pb2
HAsO4 Sn4
HSeO3 Au1 Au3
HSeO4 Hg1`);
for(let row of ['CO carbono 2 monóxido','CO2 carbono 4 dióxido','SiO2 silicio 4 dióxido','SO2 azufre 4 dióxido','SO3 azufre 6 trióxido','N2O nitrógeno 1 óxido di','NO nitrógeno 2 monóxido','N2O3 nitrógeno 3 trióxido di','NO2 nitrógeno 4 dióxido','N2O5 nitrógeno 5 pentaóxido di','PCl3 fósforo 3 tricloruro','PCl5 fósforo 5 pentacloruro','CCl4 carbono 4 tetracloruro','CS2 carbono 4 disulfuro','SF6 azufre 6 hexafluoruro']){
 let [f,n,p,name,pre='']=row.split(' '),root=name.endsWith('óxido')?'óxido':name.endsWith('cloruro')?'cloruro':name.endsWith('fluoruro')?'fluoruro':'sulfuro';
 add('b',n==='carbono'||n==='silicio'?2:4,f,[name+' de '+pre+n,root+' de '+n+'('+roman[p]+')'],'El '+n+' actúa con número de oxidación +'+p+'. Los prefijos indican cuántos átomos hay.',root,f.match(/^[A-Z][a-z]?/)[0])
}
for(let row of ['CH4 carbono metano','SiH4 silicio silano','BH3 boro borano','NH3 nitrógeno amoníaco','PH3 fósforo fosfano','AsH3 arsénico arsano','SbH3 antimonio estibano','GeH4 germanio germano']){
 let [f,n,trad]=row.split(' '),a=+f.at(-1),sys=pref[a]+'hidruro de '+n;
 add('b',2,f,[sys],'El prefijo «'+pref[a]+'» indica '+a+' átomos de hidrógeno.','H',f.split('H')[0]);bank.at(-1).more=[cap(trad)]
}
for(let row of ['HF fluoruro fluorhídrico','HCl cloruro clorhídrico','HBr bromuro bromhídrico','HI yoduro yodhídrico','H2S sulfuro sulfhídrico','H2Se selenuro selenhídrico','H2Te telururo telurhídrico']){
 let [f,r,n]=row.split(' '),two=f.includes('2');
 add('b',2,f,[r+' de hidrógeno',two?r+' de dihidrógeno':''],two?'El prefijo «di» indica dos hidrógenos.':'Hay un átomo de hidrógeno y otro del halógeno.','HX','H');
 add('b',4,f+' (aq)',['ácido '+n],'En disolución acuosa, '+sub(f)+' recibe el nombre de ácido '+n+'.','aq','H')
}
for(let row of ['H2O2 hidrógeno','Li2O2 litio','Na2O2 sodio','K2O2 potasio','CaO2 calcio','BeO2 berilio','BaO2 bario','MgO2 magnesio']){
 let [f,n]=row.split(' ');add('b',4,f,['peróxido de '+n,'dióxido de '+(f.includes('2O')?'di':'')+n],'En los peróxidos, el grupo O₂ tiene carga −2. Cada oxígeno actúa con −1.','per',f.split('O')[0].replace('2',''))
}
for(let [f,n] of [['OCl2','dicloruro de oxígeno'],['O3Cl2','dicloruro de trioxígeno'],['O5Cl2','dicloruro de pentaoxígeno'],['O7Cl2','dicloruro de heptaoxígeno'],['O3Br2','dibromuro de trioxígeno'],['O7I2','diyoduro de heptaoxígeno']])add('b',4,f,[n],'En estos haluros de oxígeno los prefijos indican el número de átomos de cada elemento.','hal','O');
const acidRows=`HClO hipocloroso
HClO2 cloroso
HClO3 clórico
HClO4 perclórico
HBrO hipobromoso
HBrO2 bromoso
HBrO3 brómico
HBrO4 perbrómico
HIO hipoyodoso
HIO2 yodoso
HIO3 yódico
HIO4 peryódico
H2SO2 hiposulfuroso
H2SO3 sulfuroso
H2SO4 sulfúrico
H2SeO2 hiposelenioso
H2SeO3 selenioso
H2SeO4 selénico
H2TeO2 hipoteluroso
H2TeO3 teluroso
H2TeO4 telúrico
H3PO3 fosforoso
H3PO4 fosfórico
H3AsO3 arsenioso
H3AsO4 arsénico
H3SbO3 antimonioso
H3SbO4 antimónico
H2N2O2 hiponitroso
HNO2 nitroso
HNO3 nítrico
H4SiO4 silícico
H2CO2 carbonoso
H2CO3 carbónico
H3BO3 bórico
H2CrO4 crómico
H2Cr2O7 dicrómico
H2MnO4 mangánico
HMnO4 permangánico
HPO3 metafosfórico
HPO2 metafosforoso
HAsO3 metaarsénico
HAsO2 metaarsenioso
HSbO3 metaantimónico
HSbO2 metaantimonioso
HBO2 metabórico
H2SiO3 metasilícico
H2S2O7 disulfúrico
H4P2O7 difosfórico`;
for(let row of acidRows.split('\n')){
 let [f,n]=row.split(' '),[,h,s,c,o]=f.match(/^H(\d?)([A-Z][a-z]?)(\d?)O(\d?)$/),p=(2*(+o||1)-(+h||1))/(+c||1);
 add('a',4,f,['ácido '+n],'Con H (+1) y O (−2), el '+elems[s].n+' actúa con +'+p+'. '+(f==='H2N2O2'?'La molécula contiene dos átomos de nitrógeno. Su fórmula molecular no se simplifica.':n.startsWith('meta')?'La forma meta se obtiene al restar H₂O al ácido de partida.':c?'El prefijo «di» indica dos átomos de '+elems[s].n+'.':'La suma de los números de oxidación es cero.'),s,s)
}
