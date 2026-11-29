/* ===== Graphismes procéduraux (aucune image externe) ===== */
var GFX=(function(){
var T=16,cache={};
function rng(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function mk(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d");x.imageSmoothingEnabled=false;return {c:c,x:x};}
function px(x,c,a,b,w,h){x.fillStyle=c;x.fillRect(a,b,w||1,h||1);}
function speckle(x,seed,cols,n){var r=rng(seed);for(var i=0;i<n;i++){px(x,cols[(r()*cols.length)|0],(r()*T)|0,(r()*T)|0,1,1);}}
var PAL={grass:"#4f9d3a",grass2:"#3f8a2e",grass3:"#68b84a",dirt:"#b98b55",dirt2:"#a07442",water:"#2f7fc4",water2:"#4a9ae0",trunk:"#6b4423",leaf:"#2a6f2a",leaf2:"#1f5a22",leaf3:"#3d8a35",wall:"#d9c3a0",wall2:"#bfa883",roof:"#b4422c",roof2:"#8f3322",stone:"#8a8f98",stone2:"#6e737c",cave:"#4a4256",cave2:"#3a3345",wallD:"#2b2536",wood:"#a8743c",wood2:"#8a5c2d",gold:"#f2c14e"};
/* tuiles : fabrique un canvas 16x16 par (type,variante,frame) */
function tile(ch,v,f){var k=ch+v+"_"+f;if(cache[k])return cache[k];var o=mk(T,T),x=o.x,s=ch.charCodeAt(0)*31+v*7;
 function base(c,cols,n){px(x,c,0,0,T,T);speckle(x,s,cols,n);}
 switch(ch){
 case ".":case "f":base(PAL.grass,[PAL.grass2,PAL.grass3],16);if(ch==="f"){var r=rng(s);for(var i=0;i<3;i++){var a=2+((r()*11)|0),b=2+((r()*11)|0);px(x,["#ffd84a","#ff7a9a","#ffffff"][i],a,b,2,2);}}break;
 case ",":base(PAL.grass2,[PAL.grass,"#2d6f26"],10);for(var i2=0;i2<5;i2++){var xx=1+i2*3;px(x,"#2a7a22",xx,5,1,8);px(x,"#3f9a30",xx+1,3,1,8);}break;
 case "p":base(PAL.dirt,[PAL.dirt2,"#c79b66"],18);break;
 case "~":base(PAL.water,[PAL.water2],8);var w=f%2;px(x,PAL.water2,2+w*3,5,4,1);px(x,PAL.water2,9-w*3,11,4,1);break;
 case "b":base(PAL.wood,[PAL.wood2],10);px(x,PAL.wood2,0,5,T,1);px(x,PAL.wood2,0,11,T,1);break;
 case "#":base(PAL.grass2,[PAL.grass],6);px(x,PAL.trunk,6,10,4,6);px(x,PAL.leaf2,1,2,14,9);px(x,PAL.leaf,2,1,12,9);px(x,PAL.leaf3,4,2,5,3);px(x,PAL.leaf2,1,9,14,2);break;
 case "w":base(PAL.wall,[PAL.wall2],10);px(x,PAL.wall2,0,T-2,T,2);px(x,PAL.wall2,0,0,T,1);break;
 case "r":base(PAL.roof,[PAL.roof2],12);for(var j=0;j<4;j++)px(x,PAL.roof2,0,j*4+3,T,1);break;
 case "d":base(PAL.wall,[PAL.wall2],6);px(x,PAL.trunk,3,2,10,14);px(x,"#4a2d14",3,2,10,1);px(x,PAL.gold,10,9,2,2);break;
 case "s":base(PAL.stone,[PAL.stone2,"#9aa0a8"],14);px(x,PAL.stone2,0,15,T,1);px(x,PAL.stone2,15,0,1,T);break;
 case "=":base("#c28d55",["#b07c47"],10);px(x,"#a8743c",0,7,T,1);px(x,"#a8743c",0,15,T,1);break;
 case "W":base(PAL.wallD,["#352e42","#221d2c"],14);px(x,"#3d3550",0,0,T,2);break;
 case "c":base(PAL.cave,[PAL.cave2,"#554c63"],14);break;
 case "x":base(PAL.cave,[PAL.cave2],6);px(x,"#6e6680",2,3,12,11);px(x,"#857c98",3,3,9,6);px(x,"#4f4860",2,12,12,2);break;
 case "T":base(PAL.grass,[PAL.grass2],10);px(x,PAL.trunk,7,6,2,9);px(x,PAL.wood,2,2,12,7);px(x,PAL.wood2,2,8,12,1);px(x,"#fff3cf",4,4,8,1);px(x,"#fff3cf",4,6,6,1);break;
 case "X":base(PAL.grass,[PAL.grass2],8);chest(x,false);break;
 case "Y":base(PAL.cave,[PAL.cave2],8);chest(x,false);break;
 case "O":base(PAL.grass,[PAL.grass2],8);chest(x,true);break;
 case "Z":base(PAL.cave,[PAL.cave2],8);chest(x,true);break;
 case "S":base(PAL.stone,[PAL.stone2],8);px(x,"#4a5560",3,5,10,10);px(x,"#6fd7ff",5,3,6,6);px(x,"#c9f1ff",6,4,3,3);var g=(f%2)*1;px(x,"#bfeaff",7,2-g,2,2);break;
 case "F":base(PAL.cave,[PAL.cave2],6);px(x,"#4a4256",4,9,8,6);px(x,"#ff8a1f",5,5-(f%2),6,6);px(x,"#ffd24a",6,6-(f%2),4,4);break;
 case "e":base(PAL.stone,[PAL.stone2],8);px(x,"#4a5560",3,8,10,7);px(x,"#ff5a1f",5,2-(f%2),6,8);px(x,"#ffb02a",6,3-(f%2),4,5);px(x,"#fff0a0",7,5,2,2);break;
 case "g":base(PAL.cave,[PAL.cave2],6);for(var q=0;q<4;q++)px(x,"#7d6b3a",1+q*4,1,2,14);px(x,"#9c874a",0,1,T,2);px(x,"#9c874a",0,12,T,2);break;
 case "L":base(PAL.cave,[PAL.cave2],6);px(x,"#4a4256",4,10,8,5);px(x,f===1?"#6bd16b":"#d16b6b",7,f===1?3:4,2,8);px(x,"#e8d9a8",6,f===1?2:3,4,3);break;
 case "k":base("#c28d55",["#b07c47"],6);px(x,PAL.wood2,0,2,T,10);px(x,PAL.wood,0,2,T,3);break;
 case "h":base("#c28d55",["#b07c47"],6);px(x,"#e8e0d0",1,2,14,12);px(x,"#c0392b",1,2,14,5);px(x,"#8a5c2d",0,1,T,1);break;
 case "z":base(PAL.grass,[PAL.grass2],8);px(x,"#5d6168",2,8,12,7);px(x,"#7a7f88",3,7,9,5);break;
 case "v":base("#7a1a0a",["#c8400a","#ff7a1a","#5a1008"],14);var w2=f%2;px(x,"#ffb02a",3+w2*4,4,3,1);px(x,"#ffb02a",9-w2*3,10,4,1);px(x,"#ff5a1a",6,7+w2,2,1);break;
 case "a":base("#6e6a66",["#7e7a76","#5c5854","#8a4a2a"],18);if(v===1)px(x,"#ff7a2a",5+v,9,1,1);break;
 case "A":base("#6e6a66",["#7e7a76","#5c5854"],10);px(x,"#2a2220",7,5,3,10);px(x,"#2a2220",4,3,3,2);px(x,"#2a2220",10,2,3,2);px(x,"#2a2220",5,5,2,4);px(x,"#2a2220",10,4,2,5);px(x,"#4a3a34",8,5,1,9);break;
 case "P":base(PAL.cave,[PAL.cave2],6);px(x,"#a89c8a",4,1,8,14);px(x,"#c8bca8",4,1,3,14);px(x,"#7a7060",4,13,8,2);px(x,"#c8bca8",3,0,10,2);break;
 case "m":base("#5a5048",["#4a4038","#6a6058"],12);px(x,"#3a322c",0,0,T,1);px(x,"#3a322c",0,8,T,1);px(x,"#3a322c",8,0,1,8);px(x,"#3a322c",4,8,1,8);break;
 case "l":base(PAL.cave,[PAL.cave2],10);px(x,"#6bd16b",5,4,3,2);px(x,"#6bd16b",9,10,2,2);break;
 default:base("#000",[],0);}
 cache[k]=o.c;return o.c;}
function chest(x,open){px(x,"#7a4a1a",2,6,12,9);px(x,"#9a6228",2,6,12,3);px(x,"#4a2d14",2,9,12,1);if(open){px(x,"#2b1a0a",3,4,10,3);}else{px(x,"#9a6228",2,4,12,3);px(x,PAL.gold,7,8,2,3);}px(x,"#4a2d14",2,14,12,1);}
/* personnages : pal={skin,hair,body,leg,acc} dir 0=bas 1=haut 2=gauche 3=droite */
var chars={};
function charSprite(pal,dir,fr){var k=JSON.stringify(pal)+dir+fr;if(chars[k])return chars[k];var o=mk(16,20),x=o.x;
 var w=(fr%2),legY=14;
 px(x,"rgba(0,0,0,.25)",3,17,10,3);
 px(x,pal.leg,4+(w?1:0),legY,3,4);px(x,pal.leg,9-(w?1:0),legY,3,4);
 px(x,pal.body,3,8,10,7);if(pal.acc)px(x,pal.acc,3,12,10,1);
 px(x,pal.skin,1,9,2,5);px(x,pal.skin,13,9,2,5);
 px(x,pal.skin,4,1,8,8);
 if(dir===0){px(x,pal.hair,4,0,8,3);px(x,pal.hair,3,1,1,4);px(x,pal.hair,12,1,1,4);px(x,"#1b1b1b",5,5,2,2);px(x,"#1b1b1b",9,5,2,2);}
 else if(dir===1){px(x,pal.hair,3,0,10,9);}
 else{px(x,pal.hair,4,0,8,3);px(x,dir===2?pal.hair:pal.skin,dir===2?10:3,1,3,6);px(x,"#1b1b1b",dir===2?5:10,5,2,2);}
 if(pal.hat){px(x,pal.hat,3,0,10,2);}
 chars[k]=o.c;return o.c;}
/* monstres (dessinés en direct, taille variable) */
function monster(c,kind,cx,cy,t,flash,sc){sc=sc||1;c.save();c.translate(cx,cy);c.scale(sc,sc);var b=Math.sin(t/300)*2;
 function R(col,x,y,w,h){c.fillStyle=flash?"#fff":col;c.fillRect(x|0,(y+b)|0,w,h);}
 function E(col,x,y,rx,ry){c.fillStyle=flash?"#fff":col;c.beginPath();c.ellipse(x,y+b,rx,ry,0,0,7);c.fill();}
 c.fillStyle="rgba(0,0,0,.3)";c.beginPath();c.ellipse(0,22,22,5,0,0,7);c.fill();
 switch(kind){
 case "rat":E("#7a6a5a",0,8,18,11);E("#8c7b69",-4,4,12,8);R("#e8b0b0",-20,6,6,3);E("#5a4a3c",14,2,7,6);R("#e8b0b0",16,-4,3,3);R("#111",12,0,2,2);R("#d8d0c0",18,6,4,1);R("#e8b0b0",-30,8,12,2);break;
 case "snake":E("#4f9d3a",0,16,20,6);E("#4f9d3a",-8,6,10,6);R("#4f9d3a",2,-6,10,16);E("#68b84a",8,-10,9,7);R("#111",10,-13,2,2);R("#d62b2b",15,-8,6,1);R("#2f6f20",-4,14,18,2);break;
 case "hyena":E("#a8854f",0,6,22,13);R("#a8854f",-18,10,5,14);R("#a8854f",8,10,5,14);E("#8a6a38",18,-4,10,8);R("#a8854f",22,-10,4,5);R("#111",22,-6,2,2);R("#e8e0c0",27,-2,3,3);for(var i=0;i<4;i++)R("#4a3418",-10+i*7,0,3,8);break;
 case "bat":E("#4a3a5a",0,0,9,8);c.fillStyle=flash?"#fff":"#3a2a4a";c.beginPath();c.moveTo(-8,-2);c.lineTo(-30,-12+b*2);c.lineTo(-22,10);c.closePath();c.fill();c.beginPath();c.moveTo(8,-2);c.lineTo(30,-12+b*2);c.lineTo(22,10);c.closePath();c.fill();R("#f0e060",-4,-2,3,3);R("#f0e060",2,-2,3,3);R("#fff",-3,6,2,3);R("#fff",2,6,2,3);break;
 case "mush":E("#d6c39a",0,12,9,12);E("#b8322e",0,-4,20,13);for(var j=0;j<4;j++)E("#f4e8c8",-12+j*8,-5+(j%2)*5,3,3);R("#111",-5,10,3,3);R("#111",3,10,3,3);break;
 case "wisp":c.globalAlpha=.9;E("#9fe8ff",0,0,12,16);E("#d6f6ff",0,-2,7,10);c.globalAlpha=1;R("#123",-5,-2,3,4);R("#123",2,-2,3,4);for(var m=0;m<3;m++)E("rgba(159,232,255,.5)",-10+m*10,16+Math.sin(t/200+m)*3,3,4);break;
 case "golem":R("#7a6e60",-16,-10,32,34);R("#8c8070",-12,-14,24,12);R("#5a5046",-26,-4,12,26);R("#5a5046",14,-4,12,26);R("#ff8a1f",-8,-9,5,4);R("#ff8a1f",3,-9,5,4);R("#4a4036",-10,6,20,3);break;
 case "root":/* boss : Gardien-Racine */
  c.fillStyle=flash?"#fff":"#4a2d14";for(var a=0;a<7;a++){var ang=-1.6+a*.5+Math.sin(t/500+a)*.08;c.save();c.rotate(ang);c.fillRect(-4,-70,8,50);c.restore();}
  E("#5d3a1c",0,8,34,32);E("#6b4423",0,4,28,26);E("#2f6f2a",0,-24,30,14);E("#3d8a35",-8,-28,16,8);R("#111",-14,-2,8,8);R("#111",6,-2,8,8);R("#ffb02a",-12,0,4,4);R("#ffb02a",8,0,4,4);R("#2a170a",-10,16,20,4);for(var q=0;q<4;q++)R("#e8d9a8",-8+q*5,16,2,5);break;
 case "shade":
  c.globalAlpha=.9;for(var u=0;u<6;u++){E("#1a1226",-30+u*12,26+Math.sin(t/260+u)*5,7,12);}E("#1a1226",0,4,32,38);E("#2a1c3c",0,0,24,30);c.globalAlpha=1;
  for(var v2=0;v2<5;v2++){var fa=-1.2+v2*.6;R("#ff7a1f",Math.sin(fa)*26-3,-34-Math.cos(fa)*8-Math.abs(Math.sin(t/120+v2))*5,6,10);}
  R("#ff4a2a",-14,-8,9,7);R("#ff4a2a",5,-8,9,7);R("#ffd24a",-12,-6,4,3);R("#ffd24a",7,-6,4,3);R("#0a0612",-8,10,16,5);break;
 default:E("#888",0,6,16,14);}
 c.restore();}
/* illustration de portrait pour le dialogue (simple) */
return {T:T,tile:tile,charSprite:charSprite,monster:monster,PAL:PAL,mk:mk};
})();
