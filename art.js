"use strict";
const glyphs={
 Á:'00011000 00011000 00111100 01100110 01100110 11000011 11111111',
 l:'11 11 11 11 11 11 11',v:'000000 000000 110011 110011 110011 011110 001100',
 I:'111111 001100 001100 001100 001100 001100 111111',
 g:'000000 000000 011111 110011 110011 110011 011111 000011 011110',
 Q:'011110 110011 110011 110011 110011 110111 011110 000011',u:'000000 000000 110011 110011 110011 110011 011111',i:'11 00 11 11 11 11 11',m:'00000000 00000000 11111110 11011011 11011011 11011011 11011011',
 L:'11000 11000 11000 11000 11000 11000 11111',a:'000000 000000 011110 000011 011111 110011 011111',b:'110000 110000 111110 110011 110011 110011 111110',
 '¿':'00110 00000 00110 01100 11000 11001 01110',E:'11111 11000 11000 11110 11000 11000 11111',n:'000000 000000 111110 110011 110011 110011 110011',
 q:'000000 000000 011111 110011 110011 110011 011111 000011 000011',é:'000110 001100 011110 110011 111111 110000 011110',
 c:'00000 00000 01111 11000 11000 11000 01111',r:'00000 00000 11011 11100 11000 11000 11000',s:'00000 00000 01111 11000 01110 00011 11110',
 o:'000000 000000 011110 110011 110011 110011 011110',e:'000000 000000 011110 110011 111111 110000 011110',
 t:'00000 01100 11111 01100 01100 01100 00111',á:'000110 001100 011110 000011 011111 110011 011111','?':'011110 110011 000011 000110 001100 000000 001100',
 ' ':'000','2':'011110 110011 000011 001110 011000 110000 111111','4':'000110 001110 011110 110110 111111 000110 000110','º':'0110 1001 1001 0110 0000 1111',
 S:'011111 110000 110000 011110 000011 000011 111110',O:'011110 110011 110011 110011 110011 110011 011110',
};
function pixel(str,cls=''){
 const signature=str==='Álvaro Iregui', blue='#a8d7ff';
 let x=0,body='';
 for(let ch of str){let rows=glyphs[ch].split(' '),path='';
 rows.forEach((s,y)=>[...s.matchAll(/1+/g)].forEach(m=>{path+='M'+(x+m.index)+' '+y+'h'+m[0].length+'v1h-'+m[0].length+'Z'}));
 const fill=signature&&ch==='Á'?blue:str==='QuimiLab'&&x>=29?'#70ffcf':'currentColor';
 body+='<path fill="'+fill+'" d="'+path+'"/>';
 if(signature&&ch==='Á')body+='<path fill="'+blue+'" d="M5 -3h2v1H5zM4 -2h2v1H4z"/>';
 if(signature&&ch==='i')body+='<rect x="'+x+'" y="0" width="2" height="1" fill="'+blue+'"/>';
 x+=rows[0].length+1}
 const height=signature?12:str.startsWith('¿')?9:str==='QuimiLab'?8:7;
 const size=signature?' width="'+(x-1)*2+'" height="24"':str==='QuimiLab'?' width="152" height="26"':'';
 return '<svg class="pixel '+cls+'"'+size+' viewBox="0 '+(signature?-3:0)+' '+(x-1)+' '+height+'" role="img" aria-label="'+str+'">'+body+'</svg>'
}
function brush(cv,w,h){
 cv.width=w;cv.height=h;let ctx=cv.getContext('2d');
 function rect(x,y,a,b,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 function dot(x,y,c){rect(x,y,1,1,c)}
 function oval(x,y,rx,ry,c){for(let i=-Math.floor(ry);i<=ry;i++){let d=Math.floor(rx*Math.sqrt(1-i*i/(ry+.28)**2));rect(x-d,y+i,2*d+1,1,c)}}
 function line(x,y,a,b,c,size=1){let l=Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b)))||1;for(let i=0;i<=l;i++)rect(x+(a-x)*i/l,y+(b-y)*i/l,size,size,c)}
 function star(x,y,r,c){rect(x-r,y,r*2+1,1,c);rect(x,y-r,1,2*r+1,c);if(r>=3)rect(x-1,y-1,3,3,c);dot(x,y,'#fffdeb')}
 function gradient(y,end,colors){let g=ctx.createLinearGradient(0,y,0,end);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 return {rect,dot,oval,line,star,gradient,ctx}
}
function sprite(cv,type){
 let {rect:R,dot:D,oval:O,line:L,star:S,gradient:G}=brush(cv,68,58);
 const ink='#100e38',white='#fffeff';
 function face(x,y,sz){
  for(let i of [-1,1]){
   let a=x+i*sz;R(a-1,y,3,5,ink);R(a-1,y,1,1,white);R(a+i*3-2,y+5,4,2,'#ff7ea3')
  }
  R(x-3,y+3,2,2,ink);R(x+2,y+3,2,2,ink);R(x-2,y+5,5,1,ink)
 }
 if(type==='flask'){
  const glass='#a6ebff',shade='#6394d9';
  for(let i=0;i<3;i++){
   let c=[ink,shade,'#234064'][i],d=[0,2,4][i];
   R(26+d,12,17-2*d,15,c);
   for(let y=23;y<=50-d;y++){
    let w=Math.min(21,8+Math.floor((y-23)*.66))-d;
    if(y>=48-d)w-=y-47+d;
    R(34-w,y,2*w+1,1,c)
   }R(18+d,50-d,33-2*d,2,c)
  }
  R(28,15,3,10,glass);R(30,16,2,6,white);R(37,14,2,11,'#5199bd');
  L(28,24,16,43,glass,2);L(38,23,50,42,'#527bb7',2);
  for(let y=29;y<=47;y++){
   let d=Math.min(17,4+Math.floor((y-23)*.66))-(y===47?1:0);
   R(34-d,y,2*d+1,1,y<32?'#b8ffbd':y<43?'#45f8b5':y<46?'#17de9c':'#08aba3')
  }
  R(27,28,8,2,'#85ffb4');R(36,30,7,3,'#40f7ac');R(34,28,4,2,'#ceffcf');R(26,32,5,1,'#eaffcf');
  R(18,48,33,1,'#3bcbce');R(20,49,28,1,'#bcf7ff');R(19,46,3,2,white);
  R(24,10,21,6,ink);R(26,9,17,8,ink);R(26,11,17,4,glass);R(26,14,17,1,shade);R(28,11,8,2,white);R(40,11,2,3,'#6eb6ef');
  L(26,28,19,39,white,2);R(18,40,2,3,white);R(46,37,2,2,'#daffe4');R(49,43,2,2,'#0086a1');
  face(34,36,7);
  for(let [x,y,r] of [[32,4,2],[40,1,1],[42,6,1],[16,23,2],[51,19,2],[55,26,1]]){O(x,y,r,r,'#3bdfbc');D(x-1,y-1,'#dafff0')}
  S(13,32,3,'#ffe276');S(52,10,3,'#ffe276');S(21,15,1,white);S(57,42,2,white);
 }else{
  function ring(a,b,c,th,front){
   for(let i=0;i<240;i++){
    let t=i*Math.PI/120;if(front&&i>120)continue;
    let x=28*Math.cos(t),y=10*Math.sin(t);
    R(34+x*Math.cos(a)-y*Math.sin(a)-b,29+x*Math.sin(a)+y*Math.cos(a)-b,th,th,c)
   }
  }
  for(let a of [-1.04,1.04,0]){ring(a,2,ink,5);ring(a,1,'#8354ec',3);ring(a,1,'#eab3ff',2)}
  O(34,29,14,14,ink);O(34,29,12,12,'#7138d3');O(34,27,12,10,'#a866ff');O(32,25,10,8,'#c38bff');
  R(29,19,6,2,'#ffdeff');R(27,21,3,2,white);R(25,23,2,2,'#fceaff');
  face(34,26,6);
  for(let [x,y] of [[9,33],[46,7],[49,47]]){
   O(x,y,5,5,ink);O(x,y,4,4,'#f7924b');O(x,y-1,4,3,'#ffdc62');R(x-2,y-2,3,2,white)
  }
  S(11,14,3,'#ffe97b');S(55,19,2,white);S(58,40,3,'#ffe97b');S(14,46,2,'#ffd9ff');S(33,6,1,white)
 }
}
function landscape(){
 let cv=document.getElementById('sky'),u=Math.max(2,Math.min(4,Math.round(innerWidth/435))),w=Math.ceil(innerWidth/u),h=Math.ceil(innerHeight/u);
 let {rect:R,dot:D,oval:O,line:L,star:S,gradient:G,ctx}=brush(cv,w,h);
 let seed=873,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),int=n=>Math.floor(rand()*n);
 R(0,0,w,h,G(0,h,['#101333','#181a46','#29235d','#533d89','#ac68ae','#ffa99d']));
 for(let j=0;j<w*h/600;j++){
  let x=int(w),y=int(h*.76),c=['#9790e6','#716abd','#6a67ac','#ddceff','#736ebb'][int(5)];
  if(j%15===0)S(x,y,1,c);else D(x,y,c)
 }
 for(let [x,y,r] of [[.16,.22,2],[.83,.19,2],[.22,.55,1],[.9,.38,1],[.09,.45,1],[.725,.093,1],[.29,.125,1]])S(x*w,y*h,r,'#ffdd9b');
 function cloud(x,y,s,c,light){
  let span=int(18)+s*4,offs=int(10);
  for(let k=0;k<span;k++){
   let z=k/span,z1=Math.sin(z*Math.PI);
   let a=Math.floor(z1*(s*.62+Math.sin(k*.21+offs)*2+Math.cos(k*.4)*1.3)+rand()*.9);
   if(a>0){R(x+k,y-a,1,a,light);R(x+k,y-a+1,1,a,c)}
  }
  R(x+6,y+3,span*.57,1,light);R(x+span-4,y-2,10,1,light)
 }
 for(let side of [0,1]){
  ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}
  cloud(-15,h*(side?.47:.42),15,'#413077','#56418e');
  cloud(w*.068,h*(side?.52:.47),6,'#49377e','#59438c');
  cloud(-15,h*(side?.61:.58),22,'#60418d','#8256a5');
  cloud(w*.12,h*(side?.64:.63),10,'#795498','#9464af');
  cloud(0,h*.71,24,'#9b5b9e','#ca79ad');
  ctx.restore()
 }
 let base=h-Math.round(Math.min(h*.10,26));
 for(let k=0;k<4;k++){
  let c=['#724991','#4e357a','#33265e','#1c1b42'][k];
  for(let x=0;x<w;x++){
   let nx=Math.abs(x/w-.5)*2,y=Math.round(base-h*(.18-k*.054+nx*.115+Math.sin(x/w*15+k*1.6)*.023+Math.sin(x/w*39+k)*.009)+int(2));
   R(x,y,1,base-y+1,c);
   if(k>0&&rand()<.32){
    let a=3+int(5+k*nx*10)+Math.floor(nx**4*9);
    R(x,y-a,1,a+2,c);
    for(let i=2;i<a+3;i++){
     let d=Math.floor((i*.19)*(1+rand()*.5)*(1-i%5/10));
     R(x-d,y-a+i,2*d+1,1,c)
    }
   }
  }
 }
 const edge='#100f2e';
 R(0,base-1,w,h-base+1,edge);R(0,base+1,w,h-base,G(base,h,['#97618d','#543566','#342552']));
 for(let i=0;i<130;i++)R(int(w),base+1+int(h-base),int(35),1,['#391e5070','#ec88a535','#f4ac972a'][int(3)]);
 R(0,base+3,w,1,'#412555');R(0,base,w,1,'#e68c9e');
 function book(x,y,b,a,cover,rim){
  R(x-1,y-1,b+2,a+2,edge);R(x,y,b,a,cover);R(x+2,y,b-4,1,rim);
  R(x+2,y+2,b-3,a-4,'#e5a487');R(x+3,y+2,b-4,1,'#ffd3a0');R(x+6,y+4,b-7,1,'#b67780');
  R(x+b-12,y+2,5,a-4,'#925976');R(x+b-10,y+3,3,a,'#e45578')
 }
 function bottle(x,y,sz,liquid,top,neck,round){
  let ctx2=ctx;ctx2.save();ctx2.translate(x,y);ctx2.scale(sz,sz);
  for(let k=0;k<3;k++){
   let c=[edge,'#987ecd','#3d346d'][k];
   if(round)O(0,-10,11-k,10-k,c);
   else for(let j=0;j<17-k;j++){let d=Math.min(11,4+Math.floor(j*.54))-k;R(-d,-17+j,d*2+1,1,c)}
   R(-4+k,-29,9-2*k,14,c)
  }
  for(let j=-11;j<-1;j++){
   let t=round?Math.floor(Math.sqrt(90-(j+10)**2)):Math.min(9,2+Math.floor((j+17)*.54));
   if(t>0)R(-t,j,2*t+1,1,j===-11?top:liquid)
  }
  R(-6,-30,13,5,edge);R(-5,-29,11,3,'#bc98e5');R(-4,-29,6,1,'#ffe2ec');R(-3,-25,2,8,'#cdc2fa');R(2,-24,1,8,'#796ebb');
  if(neck){R(-4,-34,9,5,edge);R(-3,-33,7,4,'#c06565');R(-3,-33,6,1,'#ffba73')}
  L(-4,-15,-7,-10,'#ffebef',2);R(-7,-8,2,3,top);R(4,-6,2,2,top);D(1,-8,top);R(-2,-4,2,1,top);ctx2.restore()
 }
 function sprig(x,y,dir,ht){
  let a=x;for(let i=0;i<ht;i++){
   a=x+Math.round(dir*(.4*i+Math.sin(i*.18)*2));D(a,y-i,'#429a9e');
   if(i%5===1){let z=i%10===1?1:-1;for(let j=0;j<8;j++){R(a+j*z,y-i-j,2,1+Math.min(j,7-j),'#206580');D(a+j*z,y-i-j,'#54c3b4')}}
  }
 }
 let small=w<330;
 ctx.save();ctx.translate(0,base+12);if(small)ctx.scale(.7,.7);
 O(26,-1,48,4,'#211934');book(-7,-10,52,10,'#904877','#f4848c');book(-12,-19,52,8,'#376484','#69b6b7');
 sprig(0,-17,.7,36);sprig(9,-20,.23,22);
 bottle(27,-20,1,'#19aeae','#63ffde',false,true);bottle(53,0,.7,'#a658d0','#fa9bff',true,false);
 for(let [x,y,r] of [[22,-56,1],[30,-61,2],[31,-54,1]])O(x,y,r,r,'#5de4cd');
 ctx.restore();
 ctx.save();ctx.translate(w,base+11);if(small)ctx.scale(.7,.7);
 O(-25,-1,48,4,'#241738');
 sprig(-9,-7,-.85,43);sprig(-1,-6,-.13,52);sprig(-3,-4,-1.2,22);
 bottle(-27,-5,1.24,'#ab54d8','#ffabfc',true,false);
 for(let i=0;i<3;i++){
  let x=-62+i*9;R(x,-23,7,21,edge);R(x+1,-22,5,19,'#918ed4');R(x+2,-21,3,17,'#483569');
  R(x+2,-13-i*2,3,9+i*2,['#ed7088','#f8b45a','#2bc4c2'][i]);R(x+1,-22,5,1,'#ffddff');R(x+1,-20,1,7,'#e2cbff')
 }
 R(-66,-3,32,4,edge);R(-65,-2,30,1,'#e28277');R(-66,-15,32,4,edge);R(-65,-14,30,2,'#ac657a');R(-65,-11,2,9,'#744467');R(-37,-11,2,9,'#744467');ctx.restore()
}
