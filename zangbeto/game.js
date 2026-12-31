/* ===== Zangbéto : logique du jeu ===== */
var WEAPONS=[{n:"Lance de bois",d:12},{n:"Lance de pierre",d:19},{n:"Lance d'ébène",d:30},{n:"Lance du Gardien",d:44}];
var ARMORS=[{n:"Pagne simple",r:0},{n:"Pagne tressé",r:.2},{n:"Armure d'écorce",r:.35},{n:"Armure du Gardien",r:.5}];
var MC=function(){return S.masks.reduce(function(a,b){return a+b;},0);};
var RECIPES=[
 {id:"s1",n:"Lance de pierre",d:"Dégâts 19",st:"forge",cost:{wood:5,stone:5},need:function(){return S.weapon<1;},give:function(){S.weapon=1;setSpearTier(PL.A,1);if(S.quest===1){S.quest=2;toast("Nouvel objectif : purifier les sanctuaires");}}},
 {id:"s2",n:"Lance d'ébène",d:"Dégâts 30",st:"forge",cost:{wood:10,stone:10,essence:5},need:function(){return S.weapon===1;},give:function(){S.weapon=2;setSpearTier(PL.A,2);}},
 {id:"s3",n:"Lance du Gardien",d:"Dégâts 44 (3 masques requis)",st:"forge",cost:{wood:12,stone:12,essence:12},need:function(){return S.weapon===2&&MC()>=3;},give:function(){S.weapon=3;setSpearTier(PL.A,3);}},
 {id:"a1",n:"Pagne tressé",d:"Réduit les dégâts de 20 %",st:"forge",cost:{herb:6,wood:4},need:function(){return S.armor<1;},give:function(){S.armor=1;}},
 {id:"a2",n:"Armure d'écorce",d:"Réduit les dégâts de 35 %",st:"forge",cost:{herb:10,wood:10,essence:3},need:function(){return S.armor===1;},give:function(){S.armor=2;}},
 {id:"a3",n:"Armure du Gardien",d:"Réduit les dégâts de 50 % (4 masques requis)",st:"forge",cost:{herb:12,essence:10,stone:8},need:function(){return S.armor===2&&MC()>=4;},give:function(){S.armor=3;}},
 {id:"pot",n:"Potion d'herbes",d:"Rend 45 PV",st:"healer",cost:{herb:3},give:function(){S.inv.potion=(S.inv.potion||0)+1;}},
 {id:"hp",n:"Talisman de vigueur",d:"+25 PV maximum",st:"healer",cost:{herb:10,essence:4},need:function(){return S.hpMax<175;},give:function(){S.hpMax+=25;S.hp+=25;}},
 {id:"cook",n:"Cuire de la viande",d:"Viande cuite : rend 40 PV",st:"fire",cost:{meat:1},give:function(){S.inv.cooked=(S.inv.cooked||0)+1;}},
 {id:"camp",n:"Feu de camp portable",d:"Zone sûre et repos (à poser)",st:"any",cost:{wood:5,stone:2},give:function(){S.inv.fire=(S.inv.fire||0)+1;}}];
var ED={hyena:{hp:34,dmg:10,spd:5.8,aggro:15,r:.7,name:"Hyène corrompue"},spirit:{hp:44,dmg:12,spd:3.4,aggro:21,r:.6,name:"Esprit errant"},guardian:{hp:280,dmg:19,spd:4.3,aggro:18,r:1.2,name:"Gardien corrompu"},boss:{hp:1200,dmg:28,spd:4.8,aggro:30,r:2.1,name:"Zangbéto Corrompu"}};
var DAY_LEN=330,renderer,scene,camera,hemi,sunL,moonL,S=newState(),PL=null,E=[],PJ=[],FX=[],NPCS=[],CAM={yaw:0,pitch:.38,dist:9},clock=new THREE.Clock(),teleP=[],started=false,saveT=0,nightT=0,sleepBusy=false,HAS_SAVE=false;
function newState(){return{mode:"title",time:.3,day:1,hp:100,hpMax:100,st:100,stMax:100,inv:{potion:2,wood:0,stone:0,herb:0,meat:0,cooked:0,essence:0,fire:0},masks:[0,0,0,0,0],weapon:0,armor:0,quest:0,flags:{},killed:{},camps:[],bossDead:false,lastHit:null,lastHitT:0,shake:0,hitstop:0,kills:0,sh:[0,0,0,0,0],px:0,pz:6,yaw:PI};}
function isNight(){return Math.sin((S.time-.25)*TAU)<-.05;}
function daylight(){return sstep(-.14,.22,Math.sin((S.time-.25)*TAU));}
function inSafe(x,z){for(var i=0;i<W3.fires.length;i++){var f=W3.fires[i];if(Math.hypot(x-f.x,z-f.z)<f.r)return true;}return false;}
/* ---------- initialisation ---------- */
function initGL(){var cv=document.getElementById("gl");renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!/Android|iPhone|iPad/i.test(navigator.userAgent),powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(innerWidth,innerHeight);
 scene=new THREE.Scene();scene.fog=new THREE.Fog(0x9fd2f0,40,200);camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.3,700);scene.add(camera);
 hemi=new THREE.HemisphereLight(0xbfe0ff,0x6a5a3a,1.2);scene.add(hemi);sunL=new THREE.DirectionalLight(0xfff0d0,2.8);scene.add(sunL,sunL.target);moonL=new THREE.DirectionalLight(0x8aa6ff,.0);scene.add(moonL,moonL.target);
 buildWorld(scene);W3.mini=buildMiniMap();
 var pa=buildHumanoid({skin:0x8a5436,cloth:0xc23b22,wrap:0xefe6d0,spear:true});scene.add(pa.g);setSpearTier(pa,0);
 PL={x:0,y:1,z:6,yaw:PI,vx:0,vz:0,A:pa,atk:{on:false,t:0,dur:.4,combo:0,hit:false,chain:0,noHit:false},roll:{on:false,t:0,dur:.5,dx:0,dz:1},inv:0,stun:0,dead:false,lock:null,stDelay:0,potCd:0,anim:0,speed:0,useCd:0,fire:false};
 mkNPC("chief","Kossi, le chef",3,2,{skin:0x7a4a30,cloth:0x6a3d8f,top:0x6a3d8f,wrap:0xefe6d0,beard:true,staff:true,scale:.92});
 mkNPC("smith","Atsu, le forgeron",-8,-6,{skin:0x6a4228,cloth:0x3a2a1a,wrap:0xc23b22,scale:1});
 mkNPC("healer","Dédé, la guérisseuse",7,7,{skin:0x8a5a3c,cloth:0x2f7f6f,top:0xefe6d0,wrap:0xf2c14e,scale:.88});
 mkNPC("hunter","Yao, le chasseur",-6,9,{skin:0x7a4e34,cloth:0x8a6a3a,hat:0xd9c070,spear:true,scale:.92});
 g3Init(renderer,scene,sunL);
 window.addEventListener("resize",function(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});}
function mkNPC(id,name,x,z,o){var A=buildHumanoid(o),y=hAt(x,z);A.g.position.set(x,y,z);A.g.rotation.y=Math.atan2(-x,-z);scene.add(A.g);var mk=buildMarker();mk.position.set(0,2.5,0);A.g.add(mk);var n={id:id,name:name,x:x,z:z,y:y,A:A,mark:mk,yaw:A.g.rotation.y};NPCS.push(n);addStatic(x,z,.5);return n;}
/* ---------- ennemis ---------- */
function spawnEnemy(type,x,z,o){o=o||{};var d=ED[type],A;
 if(type==="hyena")A=buildHyena();else if(type==="spirit")A=buildSpirit({scale:1,tint:0x7a3aff});else if(type==="guardian")A=buildSpirit({scale:1.9,tint:o.tint||0xd0903a,mix:.45,horns:true,eye:0xff6040});else A=buildSpirit({scale:3.4,tint:0xff3a2a,mix:.3,base:0x2a1a22,horns:true,crown:true,eye:0xff2a2a});
 var e={id:o.id||null,type:type,name:o.name||(type==="guardian"?"Gardien — "+SITES[o.shrine+1].short:d.name),A:A,x:x,z:z,y:hAt(x,z),yaw:Math.random()*TAU,hp:d.hp*(o.hpm||1),hpMax:d.hp*(o.hpm||1),dmg:d.dmg,r:d.r,home:{x:x,z:z},state:"wander",t:0,cd:1+Math.random(),flash:0,stun:0,aggro:false,dead:false,fade:0,kx:0,kz:0,shrine:o.shrine,night:!!o.night,wt:0,wx:x,wz:z,mv:null,mt:0,hitDone:false,sdir:Math.random()<.5?-1:1,minions:[],summoned:0,tele:null,anim:Math.random()*10,circ:Math.random()<.5};
 A.g.position.set(x,e.y,z);A.g.rotation.y=e.yaw;g3Shadows(A.g);scene.add(A.g);E.push(e);return e;}
function eRemove(e){scene.remove(e.A.g);if(e.tele)scene.remove(e.tele);var i=E.indexOf(e);if(i>=0)E.splice(i,1);}
function moveE(e,dx,dz){var nx=e.x+dx,nz=e.z+dz;if(hAt(nx,nz)<-.7)return false;if(e.type==="hyena"||e.type==="spirit"){if(inSafe(nx,nz)&&!inSafe(e.x,e.z))return false;}
 var p={x:nx,z:nz};pushOut(p,e.r*.7);e.x=p.x;e.z=p.z;return true;}
function faceE(e,dx,dz,k){var t=Math.atan2(dx,dz);e.yaw+=angDiff(e.yaw,t)*Math.min(1,k);}
function hurtPlayer(dmg,src,kb){var P=PL;if(P.dead||P.inv>0||P.roll.on&&P.roll.t<.34)return false;dmg=Math.max(1,Math.round(dmg*(1-ARMORS[S.armor].r)));S.hp-=dmg;P.inv=.55;P.stun=.22;P.atk.on=false;sfx("hurt");hurtFlash();S.shake=Math.max(S.shake,.25);
 floatText(P.x,P.y+2.2,P.z,"-"+dmg,"#ff6a5a");if(src){var dx=P.x-src.x,dz=P.z-src.z,l=Math.hypot(dx,dz)||1;P.vx=dx/l*(kb||5);P.vz=dz/l*(kb||5);}
 if(S.hp<=0){S.hp=0;playerDie();}return true;}
function shootOrb(x,z,dx,dz,speed,dmg,col){var l=Math.hypot(dx,dz)||1,m=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:col||0xb040ff}));var y=hAt(x,z)+1.3;m.position.set(x,y,z);scene.add(m);
 var gl=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),new THREE.MeshBasicMaterial({color:col||0xb040ff,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));m.add(gl);PJ.push({m:m,x:x,z:z,vx:dx/l*speed,vz:dz/l*speed,life:3.2,dmg:dmg});sfx("orb");}
function teleShow(e,x,z,r,k){if(!e.tele){e.tele=new THREE.Mesh(new THREE.CircleGeometry(1,36),new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));e.tele.rotation.x=-PI/2;scene.add(e.tele);}
 e.tele.visible=true;e.tele.position.set(x,hAt(x,z)+.2,z);e.tele.scale.set(r,r,r);e.tele.material.opacity=.18+.3*k;}
function teleHide(e){if(e.tele)e.tele.visible=false;}
function addFX(x,z,r,col,dur){var m=new THREE.Mesh(new THREE.RingGeometry(.85,1,36),new THREE.MeshBasicMaterial({color:col||0xffa040,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-PI/2;m.position.set(x,hAt(x,z)+.25,z);scene.add(m);FX.push({m:m,t:0,dur:dur||.5,r:r});}
function updateFX(dt){for(var i=FX.length-1;i>=0;i--){var f=FX[i];f.t+=dt;var k=f.t/f.dur;if(k>=1){scene.remove(f.m);FX.splice(i,1);continue;}var s=lerp(.5,f.r,k);f.m.scale.set(s,s,s);f.m.material.opacity=.8*(1-k);}}
function damageEnemy(e,dmg,crit,kbx,kbz){e.hp-=dmg;e.flash=.13;e.aggro=true;S.lastHit=e;S.lastHitT=4;floatText(e.x,e.y+(e.type==="boss"?6:e.type==="guardian"?3.4:1.8),e.z,String(dmg),crit?"#ffd24a":"#fff");
 flashActor(e.A,true);if(e.type==="hyena"||e.type==="spirit"){e.stun=.3;e.kx=kbx*5;e.kz=kbz*5;}else if(e.type==="guardian"){e.kx=kbx*1.4;e.kz=kbz*1.4;}
 if(e.hp<=0)killEnemy(e);}
function killEnemy(e){e.dead=true;e.fade=0;S.kills++;teleHide(e);sfx("die");if(PL.lock===e)PL.lock=null;if(e.id)S.killed[e.id]=1;var got=[];
 if(e.type==="hyena"&&Math.random()<.85){S.inv.meat++;got.push("+1 viande");}
 if(e.type==="spirit"&&Math.random()<.65){S.inv.essence++;got.push("+1 essence");}
 if(e.type==="guardian"){var n=3+Math.floor(Math.random()*3);S.inv.essence+=n;got.push("+"+n+" essence");var sh=W3.shrines[e.shrine];setShrineState(sh,1);S.sh[e.shrine]=1;toast("L'autel du "+sh.site.short+" s'illumine ! Prenez le masque sacré.",3200);sfx("mask");saveGame();}
 if(e.type==="boss"){S.bossDead=true;S.inv.essence+=20;bossVictory();}
 if(got.length)toast(got.join(" · "),1600);}
/* IA */
function updateEnemies(dt){var night=isNight();S.combat=false;
 for(var i=E.length-1;i>=0;i--){var e=E[i],dx=PL.x-e.x,dz=PL.z-e.z,d=Math.hypot(dx,dz);
  if(e.dead){e.fade+=dt;e.A.g.rotation.z=Math.min(1.2,e.fade*3);var s=Math.max(.001,1-Math.max(0,e.fade-.8)/.8)*(e.A.base||e.A.g.scale.x);if(e.fade>.8&&!e.sc0)e.sc0=e.A.g.scale.x;if(e.sc0)e.A.g.scale.setScalar(e.sc0*Math.max(.001,1-(e.fade-.8)/.8));if(e.fade>1.6)eRemove(e);continue;}
  if(d>110){e.A.g.visible=false;continue;}e.A.g.visible=true;if(d>75)continue;
  e.anim+=dt;e.cd-=dt;if(e.flash>0){e.flash-=dt;if(e.flash<=0)flashActor(e.A,false);}
  if(e.stun>0){e.stun-=dt;moveE(e,e.kx*dt,e.kz*dt);e.kx*=.9;e.kz*=.9;placeE(e,0,0);continue;}
  if(Math.abs(e.kx)+Math.abs(e.kz)>.2){moveE(e,e.kx*dt,e.kz*dt);e.kx*=.86;e.kz*=.86;}
  var safe=inSafe(PL.x,PL.z),ag=ED[e.type].aggro*(night?1.3:1);
  if(!e.aggro){if(!safe&&!PL.dead&&d<ag&&(e.type!=="boss"||d<26))e.aggro=true;}
  else if(safe&&e.type!=="boss"&&e.type!=="guardian"||PL.dead||d>ag*2.4||Math.hypot(e.x-e.home.x,e.z-e.home.z)>(e.night?90:70)&&e.type!=="boss"){e.aggro=false;e.state="wander";e.mv=null;teleHide(e);}
  if(e.aggro&&d<30)S.combat=true;
  if(!e.aggro){wander(e,dt);}else if(e.type==="hyena")aiHyena(e,dt,d,dx,dz);else if(e.type==="spirit")aiSpirit(e,dt,d,dx,dz);else aiBoss(e,dt,d,dx,dz);
  for(var j=0;j<E.length;j++){var o=E[j];if(o===e||o.dead||e.type==="boss"||o.type==="boss")continue;var ox=e.x-o.x,oz=e.z-o.z,od=Math.hypot(ox,oz);if(od<1.3&&od>.01){e.x+=ox/od*.03;e.z+=oz/od*.03;}}
  placeE(e,dx,dz);}}
function placeE(e){e.y=hAt(e.x,e.z);var A=e.A;A.g.position.set(e.x,e.y+(e.type==="spirit"||e.type==="guardian"||e.type==="boss"?0:0),e.z);A.g.rotation.y=e.yaw;}
function wander(e,dt){e.wt-=dt;if(e.wt<=0){e.wt=2+Math.random()*3;var a=Math.random()*TAU,r=Math.random()*6;e.wx=e.home.x+Math.cos(a)*r;e.wz=e.home.z+Math.sin(a)*r;if(Math.random()<.4){e.wx=e.x;e.wz=e.z;}}
 var dx=e.wx-e.x,dz=e.wz-e.z,d=Math.hypot(dx,dz);if(d>.6){var sp=ED[e.type].spd*.3;moveE(e,dx/d*sp*dt,dz/d*sp*dt);faceE(e,dx,dz,dt*6);if(e.type==="hyena")animHyena(e.A,e.anim,.4,0);else animSpirit(e.A,e.anim,.3,0);}else{if(e.type==="hyena")animHyena(e.A,e.anim,0,0);else animSpirit(e.A,e.anim,0,0);}}
function aiHyena(e,dt,d,dx,dz){var sp=ED.hyena.spd*(isNight()?1.12:1),dn=d||1,ux=dx/dn,uz=dz/dn,crouch=0,mvs=0;
 if(e.state==="wander")e.state="chase";
 if(e.state==="chase"){faceE(e,dx,dz,dt*10);var mx=ux,mz=uz;if(d<6&&e.circ&&e.cd>0){mx+= -uz*e.sdir*.9;mz+=ux*e.sdir*.9;var l=Math.hypot(mx,mz);mx/=l;mz/=l;}if(d>1.9){moveE(e,mx*sp*dt,mz*sp*dt);mvs=1;}
  if(d<2.4&&e.cd<=0){e.state="wind";e.t=0;}}
 else if(e.state==="wind"){e.t+=dt;faceE(e,dx,dz,dt*12);crouch=Math.min(1,e.t/.38);if(e.t>=.46){e.state="lunge";e.t=0;e.lx=ux*10.5;e.lz=uz*10.5;e.hitDone=false;}}
 else if(e.state==="lunge"){e.t+=dt;moveE(e,e.lx*dt,e.lz*dt);mvs=1.4;if(!e.hitDone&&d<e.r+.95){e.hitDone=true;hurtPlayer(e.dmg,e,6);}if(e.t>.26){e.state="rec";e.t=0;e.cd=1.0+Math.random()*.7;}}
 else if(e.state==="rec"){e.t+=dt;if(e.t>.5){e.state="chase";e.sdir=-e.sdir;}}
 animHyena(e.A,e.anim,mvs,crouch);}
function aiSpirit(e,dt,d,dx,dz){var sp=ED.spirit.spd,dn=d||1,ux=dx/dn,uz=dz/dn,wind=0;
 if(e.state==="wander")e.state="chase";faceE(e,dx,dz,dt*8);
 if(e.state==="chase"){var m=0;if(d>13){moveE(e,ux*sp*dt,uz*sp*dt);m=1;}else if(d<7){moveE(e,-ux*sp*dt,-uz*sp*dt);m=1;}else{moveE(e,-uz*e.sdir*sp*.7*dt,ux*e.sdir*sp*.7*dt);m=.6;}
  if(e.cd<=0&&d<20){e.state="wind";e.t=0;}animSpirit(e.A,e.anim,m,0);}
 else if(e.state==="wind"){e.t+=dt;wind=e.t/.6;if(e.t>=.6){var lead=.35;shootOrb(e.x+ux*.8,e.z+uz*.8,dx+PL.vx*lead,dz+PL.vz*lead,11,e.dmg,0xb040ff);e.cd=(isNight()?1.7:2.3)+Math.random()*.8;e.state="chase";e.sdir=Math.random()<.5?-1:1;}animSpirit(e.A,e.anim,0,Math.min(1,wind));}}
function aiBoss(e,dt,d,dx,dz){var boss=e.type==="boss",enr=boss&&e.hp<e.hpMax*.3,sp=ED[e.type].spd*(enr?1.3:1),dn=d||1,ux=dx/dn,uz=dz/dn,wind=0,sc=boss?1:0;
 if(e.state==="wander")e.state="idle";
 if(e.state==="idle"){faceE(e,dx,dz,dt*6);if(d>3.6)moveE(e,ux*sp*dt,uz*sp*dt);if(e.cd<=0)chooseMove(e,d);animSpirit(e.A,e.anim,d>3.6?.7:0,0);return;}
 e.mt+=dt;var R=boss?6.8:4.4,mv=e.mv;
 if(mv==="swing"){faceE(e,dx,dz,dt*8);wind=Math.min(1,e.mt/.55);if(e.mt>=.55&&!e.hitDone){e.hitDone=true;addFX(e.x+Math.sin(e.yaw)*2,e.z+Math.cos(e.yaw)*2,3,0xffa040,.3);if(d<(boss?4.6:3.4)&&Math.abs(angDiff(e.yaw,Math.atan2(dx,dz)))<1.2){hurtPlayer(e.dmg,e,7);}}if(e.mt>.95)endMove(e,.7);}
 else if(mv==="slam"){var wt=boss?.95:1.1;if(e.mt<wt){wind=e.mt/wt;faceE(e,dx,dz,dt*4);if(e.mt<wt*.5){e.tx=PL.x;e.tz=PL.z;}teleShow(e,e.tx,e.tz,R,e.mt/wt);}else if(!e.hitDone){e.hitDone=true;teleHide(e);sfx("slam");addFX(e.tx,e.tz,R,0xff6a2a,.55);S.shake=Math.max(S.shake,.5);if(Math.hypot(PL.x-e.tx,PL.z-e.tz)<R)hurtPlayer(e.dmg*1.35,{x:e.tx,z:e.tz},8);}if(e.mt>wt+.7)endMove(e,1.1);}
 else if(mv==="charge"){if(e.mt<.6){wind=e.mt/.6;faceE(e,dx,dz,dt*10);e.lx=ux;e.lz=uz;teleShow(e,e.x+e.lx*5,e.z+e.lz*5,1.6,e.mt/.6);}else if(e.mt<1.4){teleHide(e);moveE(e,e.lx*17*dt,e.lz*17*dt);if(!e.hitDone&&d<e.r+1.1){e.hitDone=true;hurtPlayer(e.dmg*1.2,e,9);}}else if(e.mt>1.8)endMove(e,1);}
 else if(mv==="orbs"){wind=Math.min(1,e.mt/.55);faceE(e,dx,dz,dt*6);if(e.mt>=.55&&!e.hitDone){e.hitDone=true;var n=boss?10:5,base=Math.atan2(dx,dz);for(var i=0;i<n;i++){var a=boss?(i/n*TAU):(base+(i-(n-1)/2)*.28);shootOrb(e.x+Math.sin(a)*1.5,e.z+Math.cos(a)*1.5,Math.sin(a),Math.cos(a),boss?9:10.5,e.dmg*.55,boss?0xff3a2a:0xb040ff);}}if(e.mt>1)endMove(e,.9);}
 else if(mv==="summon"){wind=Math.min(1,e.mt/1.1);if(e.mt>=1.1&&!e.hitDone){e.hitDone=true;e.summoned++;var m=boss?3:2;for(var j=0;j<m;j++){var a2=j/m*TAU+Math.random(),mx=e.x+Math.cos(a2)*5,mz=e.z+Math.sin(a2)*5,t=(boss&&j===2)?"spirit":"hyena",me=spawnEnemy(t,mx,mz,{});me.aggro=true;e.minions.push(me);addFX(mx,mz,2,0xb040ff,.5);}toast(boss?"Le Zangbéto invoque ses serviteurs !":"Le gardien appelle des renforts !",1800);}if(e.mt>1.5)endMove(e,1.2);}
 animSpirit(e.A,e.anim,mv==="charge"&&e.mt>.6?1.5:0,wind);}
function endMove(e,cd){e.state="idle";e.mv=null;e.cd=cd*(e.type==="boss"&&e.hp<e.hpMax*.3?.65:1);teleHide(e);}
function chooseMove(e,d){var boss=e.type==="boss",o=[];e.minions=e.minions.filter(function(m){return !m.dead;});
 if(d<4.2)o.push("swing","swing","slam");else if(d<10)o.push("charge","slam","orbs");else o.push("orbs","charge","orbs");
 if(e.minions.length===0&&e.summoned<(boss?4:1)&&e.hp<e.hpMax*(boss?.85:.6)&&(boss||e.shrine===3||e.shrine===4)&&Math.random()<.6)o=["summon"];
 e.mv=o[(Math.random()*o.length)|0];e.state="move";e.mt=0;e.hitDone=false;if(e.mv==="slam"){e.tx=PL.x;e.tz=PL.z;}}
function updateProjectiles(dt){for(var i=PJ.length-1;i>=0;i--){var p=PJ[i];p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.m.position.set(p.x,hAt(p.x,p.z)+1.3,p.z);
  var hit=!PL.dead&&Math.hypot(p.x-PL.x,p.z-PL.z)<.9;if(hit){hurtPlayer(p.dmg,{x:p.x-p.vx,z:p.z-p.vz},3);}
  if(hit||p.life<=0||hAt(p.x,p.z)>12){scene.remove(p.m);PJ.splice(i,1);}}}
/* ---------- joueur ---------- */
function tryMove(o,dx,dz,r,isPl){var nx=o.x+dx,nz=o.z+dz;if(hAt(nx,nz)<-.85){if(hAt(nx,o.z)>=-.85)nz=o.z;else if(hAt(o.x,nz)>=-.85)nx=o.x;else return;}
 nx=clamp(nx,-HALF+5,HALF-5);nz=clamp(nz,-HALF+5,HALF-5);var p={x:nx,z:nz};pushOut(p,r);
 if(isPl&&MC()<5&&!S.bossDead){var b=SITES[6],bd=Math.hypot(p.x-b.x,p.z-b.z);if(bd<19.4){var ob=Math.hypot(o.x-b.x,o.z-b.z);if(ob>=19.2){p.x=b.x+(p.x-b.x)/bd*19.6;p.z=b.z+(p.z-b.z)/bd*19.6;}}}
 o.x=p.x;o.z=p.z;}
function nearestEnemy(range,cone){var best=null,bd=range;E.forEach(function(e){if(e.dead)return;var d=Math.hypot(e.x-PL.x,e.z-PL.z)-e.r;if(d>=bd)return;if(cone){var a=Math.abs(angDiff(PL.yaw,Math.atan2(e.x-PL.x,e.z-PL.z)));if(a>cone)return;}bd=d;best=e;});return best;}
function playerAttack(noHit){var P=PL,a=P.atk,cost=a.combo>=2?18:12;if(S.st<8)return;S.st-=cost;P.stDelay=.7;
 var chain=a.chain>0&&a.last!=null?(a.last+1)%3:0;a.combo=chain;a.on=true;a.t=0;a.dur=[.36,.36,.55][chain];a.hit=false;a.noHit=!!noHit;
 var tgt=P.lock&&!P.lock.dead?P.lock:nearestEnemy(4.8,1.2);if(tgt&&!noHit){P.yaw=Math.atan2(tgt.x-P.x,tgt.z-P.z);}sfx("swing");}
function playerHit(){var P=PL,a=P.atk,w=WEAPONS[S.weapon],mult=[1,1.08,1.75][a.combo],range=2.9+(a.combo===2?.55:0),any=false;
 E.forEach(function(e){if(e.dead)return;var dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)-e.r;if(d>range)return;if(Math.abs(angDiff(P.yaw,Math.atan2(dx,dz)))>(d<.8?3:1.0))return;
  var crit=Math.random()<.1,dm=Math.round(w.d*mult*(.9+Math.random()*.2)*(crit?1.6:1)),l=Math.hypot(dx,dz)||1;damageEnemy(e,dm,crit,dx/l,dz/l);sfx(crit?"crit":"hit");any=true;});
 if(any){S.hitstop=.06;S.shake=Math.max(S.shake,a.combo===2?.35:.15);}}
function useItem(k){if(S.mode!=="play"&&S.mode!=="menu")return;var n=S.inv[k]||0;if(!n)return;
 if(k==="potion"||k==="cooked"||k==="meat"){var h={potion:45,cooked:40,meat:12}[k];if(S.hp>=S.hpMax){toast("Vos PV sont déjà au maximum.");return;}S.inv[k]--;S.hp=Math.min(S.hpMax,S.hp+h);sfx("heal");floatText(PL.x,PL.y+2.2,PL.z,"+"+h,"#8aff8a");}
 else if(k==="fire"){if(S.mode==="menu")closeModal();placeCamp(PL.x+Math.sin(PL.yaw)*2,PL.z+Math.cos(PL.yaw)*2);S.inv.fire--;}
 if(S.mode==="menu")renderModal();}
function placeCamp(x,z,silent){var f=fireMesh();f.position.set(x,hAt(x,z),z);scene.add(f);W3.fires.push({g:f,x:x,z:z,r:8,mul:.6});addStatic(x,z,.9);if(!silent){S.camps.push({x:x,z:z});toast("Feu de camp installé : zone sûre.");sfx("pick");}}
function craft(id){var r=RECIPES.filter(function(q){return q.id===id;})[0];if(!r)return;for(var k in r.cost)if((S.inv[k]||0)<r.cost[k]){sfx("ui");return;}
 for(var k2 in r.cost)S.inv[k2]-=r.cost[k2];r.give();sfx("mask");toast(r.n+" fabriqué !");renderModal();}
function playerDie(){var P=PL;P.dead=true;S.mode="dead";P.atk.on=false;sfx("die");
 setTimeout(function(){var m=document.getElementById("modal");m.style.display="block";m.innerHTML='<div class="panel" style="text-align:center;margin-top:20vh"><h2 style="color:#ff8a6a">Vous êtes tombé…</h2><p>Les ancêtres vous relèvent près du feu du village.</p><button class="btn big" onclick="respawn()">Se relever</button></div>';},900);}
function respawn(){if(window.gpAdBreak)gpAdBreak();document.getElementById("modal").style.display="none";var P=PL;P.dead=false;S.hp=S.hpMax;S.st=S.stMax;P.x=2;P.z=6;P.vx=P.vz=0;P.inv=1.5;P.lock=null;E.forEach(function(e){if(!e.dead){e.aggro=false;e.state="wander";}});PJ.forEach(function(p){scene.remove(p.m);});PJ.length=0;S.mode="play";toast("Vous reprenez conscience…");}
function updatePlayer(dt){var P=PL,a=P.atk,r=P.roll;P.inv-=dt;P.stun-=dt;P.potCd-=dt;P.useCd-=dt;
 if(!a.on&&!r.on&&P.stDelay<=0)S.st=Math.min(S.stMax,S.st+(S.st<22?24:34)*dt);P.stDelay-=dt;if(a.chain>0)a.chain-=dt;
 var mx=input.mx+input.kx,my=input.my+input.ky,ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;}
 var cy=CAM.yaw,wx=Math.sin(cy)*my-Math.cos(cy)*mx,wz=Math.cos(cy)*my+Math.sin(cy)*mx,wl=Math.hypot(wx,wz);
 if(input.lock){input.lock=false;if(P.lock){P.lock=null;}else{var t=nearestEnemy(26,0);if(t){P.lock=t;sfx("ui");}}}
 if(P.lock&&(P.lock.dead||Math.hypot(P.lock.x-P.x,P.lock.z-P.z)>34))P.lock=null;
 if(input.pot){input.pot=false;if(P.potCd<=0){P.potCd=.8;if(S.inv.potion)useItem("potion");else if(S.inv.cooked)useItem("cooked");else if(S.inv.meat)useItem("meat");else toast("Plus de soins !");}}
 if(input.roll){input.roll=false;if(!r.on&&S.st>=20&&P.stun<=0){S.st-=20;P.stDelay=.6;r.on=true;r.t=0;a.on=false;var dx=wl>.1?wx/wl:Math.sin(P.yaw),dz=wl>.1?wz/wl:Math.cos(P.yaw);r.dx=dx;r.dz=dz;P.yaw=Math.atan2(dx,dz);sfx("roll");}}
 if(input.atk){input.atk=false;if(!a.on&&!r.on&&P.stun<=0&&S.st>=8){a.last=a.chain>0?a.combo:null;playerAttack(false);}}
 if(input.use){input.use=false;doInteract();}
 var sp=6.4,vx=0,vz=0;
 if(r.on){r.t+=dt;var k=r.t/r.dur;vx=r.dx*11*(1-k*.45);vz=r.dz*11*(1-k*.45);if(r.t>=r.dur)r.on=false;P.vx=vx;P.vz=vz;}
 else{if(a.on)sp*=.3;if(P.stun>0)sp*=.15;var tx=wx*sp,tz=wz*sp;if(wl>1){tx/=wl;tz/=wl;}P.vx=lerp(P.vx,tx,Math.min(1,dt*(P.stun>0?3:13)));P.vz=lerp(P.vz,tz,Math.min(1,dt*(P.stun>0?3:13)));}
 tryMove(P,P.vx*dt,P.vz*dt,.45,true);P.y=hAt(P.x,P.z);var spd=Math.hypot(P.vx,P.vz);P.speed=spd;
 if(!a.on&&!r.on){if(P.lock){P.yaw+=angDiff(P.yaw,Math.atan2(P.lock.x-P.x,P.lock.z-P.z))*Math.min(1,dt*12);}else if(spd>.8){P.yaw+=angDiff(P.yaw,Math.atan2(P.vx,P.vz))*Math.min(1,dt*14);}}
 if(a.on){a.t+=dt;if(!a.hit&&a.t>=a.dur*.42){a.hit=true;if(!a.noHit)playerHit();}if(a.t>=a.dur){a.on=false;a.chain=.5;a.last=a.combo;}}
 P.anim+=dt*(.6+spd*.16);P.A.g.position.set(P.x,P.y,P.z);P.A.g.rotation.y=P.yaw;
 animHuman(P.A,P.anim,clamp(spd/6.4,0,1.2),a.on?a.t/a.dur:0,r.on?r.t/r.dur:0,a.combo);
 var vis=P.inv>0&&Math.floor(P.inv*20)%2===0;P.A.g.visible=!vis;
 if(S.combat===false&&inSafe(P.x,P.z)&&S.hp<S.hpMax)S.hp=Math.min(S.hpMax,S.hp+2.2*dt);}
/* ---------- interactions ---------- */
function findInteract(){var P=PL,best=null,bd=99;
 NPCS.forEach(function(n){var d=Math.hypot(n.x-P.x,n.z-P.z);if(d<3&&d<bd){bd=d;best={k:"npc",o:n,p:"Parler — "+n.name};}});
 W3.shrines.forEach(function(s){var d=Math.hypot(s.site.x-P.x,s.site.z-P.z);if(d<3.4&&s.state===1&&d<bd){bd=d;best={k:"altar",o:s,p:"Prendre le masque sacré"};}if(d<3.4&&s.state===0&&d<bd){bd=d;best={k:"deadaltar",o:s,p:"Autel corrompu — vainquez son gardien"};}});
 W3.huts.forEach(function(h,i){var d=Math.hypot(h.fx-P.x,h.fz-P.z);if(i===0&&d<2.4&&d<bd){bd=d;best={k:"hut",o:h,p:isNight()?"Dormir jusqu'à l'aube":"Se reposer (revenez la nuit pour dormir)"};}});
 W3.fires.forEach(function(f){var d=Math.hypot(f.x-P.x,f.z-P.z);if(d<3&&d<bd){bd=d;best={k:"fire",o:f,p:"Feu — cuisiner / fabriquer"};}});
 for(var i=0;i<W3.nodes.length;i++){var n=W3.nodes[i];if(!n.alive)continue;var d2=Math.hypot(n.x-P.x,n.z-P.z)-n.r;if(d2<1.7&&d2<bd){bd=d2;best={k:"node",o:n,p:n.type==="tree"?"Couper l'arbre":n.type==="rock"?"Miner la roche":"Cueillir des herbes"};}}
 return best;}
function doInteract(){var it=findInteract();if(!it||PL.dead)return;var P=PL;
 if(it.k==="npc"){talkNPC(it.o);}
 else if(it.k==="deadaltar"){toast("Un gardien corrompu protège cet autel.");}
 else if(it.k==="altar"){var s=it.o;setShrineState(s,2);S.masks[s.idx]=1;S.sh[s.idx]=2;sfx("mask");toast("Masque sacré récupéré ! ("+MC()+"/5)",3200);
  if(MC()>=5){if(S.quest<3)S.quest=3;if(W3.barrier)W3.barrier.visible=false;setTimeout(function(){toast("La barrière du Baobab Sacré s'est dissipée !",3500);},3300);}saveGame();}
 else if(it.k==="hut"){if(!isNight()){toast("Il n'est pas l'heure de dormir. Revenez à la nuit.");return;}sleep();}
 else if(it.k==="fire"){openModal("craft","fire");}
 else if(it.k==="node"&&P.useCd<=0&&!P.atk.on&&!P.roll.on){var n=it.o;P.useCd=.55;P.yaw=Math.atan2(n.x-P.x,n.z-P.z);P.atk.combo=n.type==="tree"?2:0;playerAttack(true);
  n.hits++;if(n.type==="tree"){sfx("chop");S.inv.wood++;floatText(n.x,n.y+2,n.z,"+1 bois","#d9b070");}else if(n.type==="rock"){sfx("chop");S.inv.stone++;floatText(n.x,n.y+1.2,n.z,"+1 pierre","#c8c8d0");}else{sfx("pick");S.inv.herb+=2;floatText(n.x,n.y+1,n.z,"+2 herbes","#8aff8a");}
  if(n.hits>=n.max){n.alive=false;n.rt=n.type==="herb"?150:260;nodeApply(n);}}}
function sleep(){if(sleepBusy)return;if(window.gpAdBreak)gpAdBreak();sleepBusy=true;fadeScreen(function(){S.time=.27;S.day++;S.hp=S.hpMax;S.st=S.stMax;E.forEach(function(e){if(e.night&&!e.dead){e.dead=true;e.fade=0;}});saveGame();toast("Vous vous réveillez à l'aube, reposé.",2800);sleepBusy=false;},700);}
/* ---------- dialogues & quêtes ---------- */
function questInfo(){var q=S.quest,mc=MC();
 if(q===0)return{txt:"Parler à Kossi, le chef, près du feu du village.",t:{x:3,z:2}};
 if(q===1)return{txt:"Forger la lance de pierre chez Atsu (bois "+Math.min(S.inv.wood,5)+"/5, pierre "+Math.min(S.inv.stone,5)+"/5).",t:{x:-8,z:-6}};
 if(q===2){var b=null,bd=1e9;W3.shrines.forEach(function(s){if(s.state>=2)return;var d=Math.hypot(s.site.x-PL.x,s.site.z-PL.z);if(d<bd){bd=d;b=s;}});return{txt:"Purifier les sanctuaires ("+mc+"/5) : "+(b?b.site.n+(b.state===1?" — prenez le masque":""):"…"),t:b?{x:b.site.x,z:b.site.z}:null};}
 if(q===3)return{txt:"Affronter le Zangbéto Corrompu au Baobab Sacré (sud).",t:{x:SITES[6].x,z:SITES[6].z}};
 return{txt:"Akpé est sauvé. Explorez librement ou parlez à Kossi.",t:null};}
var HUNT=["La nuit, les esprits sortent des ombres. Reste près des feux : ils ne franchissent pas leur lumière.","Esquive juste avant le coup : l'esquive te rend intouchable un court instant.","Les hyènes attaquent en bondissant. Recule, puis frappe pendant qu'elles reprennent leur souffle.","Appuie sur Cible pour garder un ennemi en vue. Pratique contre les gardiens.","Un feu de camp portable coûte 5 bois et 2 pierres. Pose-le avant d'attaquer un sanctuaire !"];
function talkNPC(n){var L=[],q=S.quest,mc=MC();sfx("ui");n.A.g.rotation.y=Math.atan2(PL.x-n.x,PL.z-n.z);
 if(n.id==="chief"){
  if(q===0)L=[{n:"Kossi",t:"Enfant d'Akpé, approche. Sens-tu ce vent froid ? La nuit n'est plus ce qu'elle était."},{n:"Kossi",t:"Les Zangbéto, nos gardiens, veillaient sur nous depuis les temps anciens. Une ombre venue du sud les a corrompus : ils errent désormais et attaquent les vivants."},{n:"Kossi",t:"Cinq masques sacrés dorment dans cinq sanctuaires : Terre, Eau, Feu, Vent et Ancêtres. Chacun est gardé par un esprit tourmenté. Purifie-les, rapporte les masques, et le Baobab Sacré s'ouvrira."},{n:"Kossi",t:"Mais ta lance de bois ne suffira pas. Coupe du bois, casse de la pierre, puis va voir Atsu le forgeron. Prends ces potions."},{fn:function(){S.quest=1;S.inv.potion+=2;toast("Quête : forger une lance de pierre");sfx("mask");saveGame();}}];
  else if(q===1)L=[{n:"Kossi",t:"Coupe des arbres, brise des rochers, cueille des herbes (touche E). Atsu forgera ta lance : 5 bois et 5 pierres."},{n:"Kossi",t:"Et méfie-toi de la nuit : les feux protègent. Tu peux aussi fabriquer un feu de camp portable dans ton sac."}];
  else if(q===2){var rem=W3.shrines.filter(function(s){return s.state<2;}).map(function(s){return s.site.short;});L=[{n:"Kossi",t:"Tu as rapporté "+mc+" masque"+(mc>1?"s":"")+" sur cinq. Il reste : "+rem.join(", ")+"."},{n:"Kossi",t:mc>=3?"Atsu peut maintenant forger la Lance du Gardien, si tu as assez d'essence d'esprit.":"Chaque gardien vaincu te donne de l'essence d'esprit. Atsu l'utilise pour forger de meilleures lances."}];}
  else if(q===3)L=[{n:"Kossi",t:"Les cinq masques sont réunis. Le Baobab Sacré est au sud, au-delà du lac. Le Zangbéto Corrompu t'y attend."},{n:"Kossi",t:"Prépare-toi : potions, bonne lance, bonne armure. Que les ancêtres guident ton bras."}];
  else L=[{n:"Kossi",t:"Les nuits sont de nouveau paisibles. Les Zangbéto veillent sur nous comme avant. Merci, gardien d'Akpé."}];}
 else if(n.id==="smith"){L=[{n:"Atsu",t:q<2?"Une lance, hein ? Apporte-moi bois et pierre, je te forge ça.":"Montre-moi ce que tu as ramassé. Je forge, tu combats."},{fn:function(){setTimeout(function(){openModal("craft","forge");},50);}}];}
 else if(n.id==="healer"){L=[{n:"Dédé",t:"Approche, mon enfant. Laisse-moi soigner tes blessures."},{fn:function(){S.hp=S.hpMax;sfx("heal");}},{n:"Dédé",t:"Voilà. Les herbes que tu cueilles peuvent devenir des potions ou des talismans : regarde ce que je peux préparer."},{fn:function(){setTimeout(function(){openModal("craft","healer");},50);}}];}
 else L=[{n:"Yao",t:HUNT[(Math.random()*HUNT.length)|0]}];
 openDialog(L);}
function bossVictory(){if(window.gpAdBreak)gpAdBreak();sfx("win");S.quest=4;toast("Le Zangbéto est purifié !",4000);S.hitstop=.3;setTimeout(function(){fadeScreen(function(){var m=document.getElementById("modal");S.mode="menu";m.style.display="block";
  m.innerHTML='<div class="panel" style="text-align:center;margin-top:12vh"><h1 style="color:#ffd24a;font-family:Georgia,serif">FIN</h1><p>Le Zangbéto Corrompu se dissout en poussière de raphia. Les cinq masques s\'illuminent et la nuit redevient douce. Akpé est sauvé.</p><p style="opacity:.8">Merci d\'avoir joué à <b>Zangbéto — Les Gardiens de la Nuit</b>.</p><button class="btn big" onclick="closeModal()">Continuer à explorer</button></div>';saveGame();},900);},3000);}
/* ---------- caméra, ciel ---------- */
function updateCamera(dt){var P=PL;CAM.yaw-=input.camdx;CAM.pitch=clamp(CAM.pitch+input.camdy,.08,1.1);var manual=Math.abs(input.camdx)+Math.abs(input.camdy)>.001;input.camdx=input.camdy=0;
 if(P.lock&&!P.lock.dead&&!manual){var want=Math.atan2(P.lock.x-P.x,P.lock.z-P.z);CAM.yaw+=angDiff(CAM.yaw,want)*Math.min(1,dt*3);}
 var cp=Math.cos(CAM.pitch),tx=P.x,ty=P.y+1.7,tz=P.z,px=tx-Math.sin(CAM.yaw)*cp*CAM.dist,pz=tz-Math.cos(CAM.yaw)*cp*CAM.dist,py=ty+Math.sin(CAM.pitch)*CAM.dist;
 var g=hAt(px,pz)+.9;if(py<g)py=g;var k=1-Math.exp(-dt*14);camera.position.x+=(px-camera.position.x)*k;camera.position.y+=(py-camera.position.y)*k;camera.position.z+=(pz-camera.position.z)*k;
 if(S.shake>0){S.shake-=dt;camera.position.x+=(Math.random()-.5)*S.shake*.5;camera.position.y+=(Math.random()-.5)*S.shake*.4;}camera.lookAt(tx,ty,tz);}
function updateSky(dt){var dl=daylight(),sy=Math.sin((S.time-.25)*TAU),sx=Math.cos((S.time-.25)*TAU);var dusk=clamp(1-Math.abs(sy-.04)/.3,0,1);
 var col=new THREE.Color(0x070b1c).lerp(new THREE.Color(0x9fd2f0),dl).lerp(new THREE.Color(0xe8905a),dusk*.7*(sy>-.3?1:0));scene.background=col;scene.fog.color.copy(col);scene.fog.near=lerp(14,55,dl);scene.fog.far=lerp(95,210,dl);
 hemi.color.setHex(0x3a4c8a).lerp(new THREE.Color(0xbfe0ff),dl);hemi.groundColor.setHex(0x303a62).lerp(new THREE.Color(0x6a5a3a),dl);hemi.intensity=lerp(1.15,1.25,dl);
 sunL.intensity=2.9*dl;sunL.color.setHex(0xfff0d0).lerp(new THREE.Color(0xff9a5a),dusk*.6);var qx=Math.round(PL.x),qy=Math.round(PL.y),qz=Math.round(PL.z);sunL.position.set(qx+sx*60,qy+Math.max(14,sy*90),qz+30);sunL.target.position.set(qx,qy,qz);
 moonL.intensity=(1-dl)*1.9;moonL.position.set(PL.x-sx*60,PL.y+60,PL.z-30);moonL.target.position.set(PL.x,PL.y,PL.z);
 W3.sun.position.set(camera.position.x+sx*380,camera.position.y+sy*380,camera.position.z+60);W3.moon.position.set(camera.position.x-sx*380,camera.position.y-sy*380,camera.position.z-60);W3.stars.position.copy(camera.position);W3.stars.material.opacity=1-dl;
 W3.water.material.color.setHex(0x1a4a70).lerp(new THREE.Color(0x2f86b8),dl);}
function nightSpawns(dt){if(!isNight()){nightT=0;return;}nightT-=dt;if(nightT>0)return;nightT=4;var c=0;E.forEach(function(e){if(e.night&&!e.dead)c++;});if(c>=5||inSafe(PL.x,PL.z))return;
 for(var i=0;i<8;i++){var a=Math.random()*TAU,x=PL.x+Math.cos(a)*(26+Math.random()*10),z=PL.z+Math.sin(a)*(26+Math.random()*10);if(hAt(x,z)<.4||inSafe(x,z)||Math.abs(x)>HALF-12||Math.abs(z)>HALF-12||siteNear(x,z,0)&&Math.hypot(x,z)<24)continue;var e=spawnEnemy("spirit",x,z,{night:true});e.aggro=true;break;}}
function onNewDay(){E.forEach(function(e){if(e.night&&!e.dead){e.dead=true;e.fade=0;}});}
/* ---------- sauvegarde ---------- */
function saveGame(manual){if(!started||!PL||S.mode==="title")return;try{var o={v:1,time:S.time,day:S.day,hp:S.hp,hpMax:S.hpMax,st:S.st,stMax:S.stMax,inv:S.inv,masks:S.masks,weapon:S.weapon,armor:S.armor,quest:S.quest,flags:S.flags,killed:S.killed,camps:S.camps,bossDead:S.bossDead,sh:S.sh,px:PL.x,pz:PL.z,yaw:PL.yaw};localStorage.setItem("zb_save",JSON.stringify(o));if(manual)toast("Partie sauvegardée.");}catch(e){}}
function readSave(){try{var j=localStorage.getItem("zb_save");return j?JSON.parse(j):null;}catch(e){return null;}}
function resetWorldDynamic(){E.slice().forEach(eRemove);PJ.forEach(function(p){scene.remove(p.m);});PJ.length=0;
 W3.fires=W3.fires.filter(function(f){if(f.village)return true;scene.remove(f.g);return false;});W3.nodes.forEach(function(n){if(!n.alive){n.alive=true;n.hits=0;nodeApply(n);}});
 W3.shrines.forEach(function(s){setShrineState(s,0);});if(W3.barrier)W3.barrier.visible=true;}
function startGame(load){var sv=load?readSave():null;resetWorldDynamic();S=newState();if(sv){["time","day","hp","hpMax","st","stMax","inv","masks","weapon","armor","quest","flags","killed","camps","bossDead","sh"].forEach(function(k){if(sv[k]!==undefined)S[k]=sv[k];});S.px=sv.px;S.pz=sv.pz;S.yaw=sv.yaw||0;}
 S.mode="play";started=true;
 for(var i=0;i<5;i++){setShrineState(W3.shrines[i],S.sh[i]||0);}if(MC()>=5||S.bossDead){if(W3.barrier)W3.barrier.visible=false;}
 S.camps.forEach(function(c){placeCamp(c.x,c.z,true);});
 for(var s=0;s<5;s++){var site=SITES[s+1];if(S.sh[s]===0&&!S.killed["g"+s])spawnEnemy("guardian",site.x+3.5,site.z+4.5,{id:"g"+s,shrine:s,tint:site.tint});
  for(var j=0;j<3;j++){var id="h"+s+"_"+j;if(S.killed[id])continue;var a=j/3*TAU+s;spawnEnemy("hyena",site.x+Math.cos(a)*7,site.z+Math.sin(a)*7,{id:id});}
  if(!S.killed["s"+s])spawnEnemy("spirit",site.x-4,site.z-5,{id:"s"+s});}
 var rnd=mulberry(777),np=0,tr=0;while(np<10&&tr<500){tr++;var x=(rnd()*2-1)*(HALF-25),z=(rnd()*2-1)*(HALF-25),h=hAt(x,z);if(h<.6||Math.hypot(x,z)<45)continue;var near=false;for(var q=1;q<SITES.length;q++)if(Math.hypot(x-SITES[q].x,z-SITES[q].z)<26)near=true;if(near)continue;
  var cnt=2+(rnd()<.5?1:0);for(var m=0;m<cnt;m++)spawnEnemy("hyena",x+m*2,z+(m%2)*2,{});np++;}
 if(!S.bossDead)spawnEnemy("boss",SITES[6].x,SITES[6].z,{id:"boss"});
 setSpearTier(PL.A,S.weapon);
 if(sv){PL.x=S.px;PL.z=S.pz;PL.yaw=S.yaw;CAM.yaw=PL.yaw;}else{PL.x=0;PL.z=7;PL.yaw=PI;CAM.yaw=PI;}PL.y=hAt(PL.x,PL.z);PL.dead=false;PL.lock=null;PL.vx=PL.vz=0;camera.position.set(PL.x,PL.y+8,PL.z-9);
 document.getElementById("title").style.display="none";document.getElementById("hud").style.display="block";document.getElementById("modal").style.display="none";
 if(!sv)openDialog([{n:"",t:"Akpé, village du fleuve, à la lisière de la grande savane. Depuis quelques nuits, les gardiens Zangbéto ont perdu la raison…"},{n:"",t:"Allez voir Kossi, le chef, près du feu au centre du village."},{fn:function(){toast("Touche E : parler / agir — Attaque : J ou clic",3500);}}]);
 AU.muted=AU.muted||false;}
function toggleSound(){AU.muted=!AU.muted;var b=document.getElementById("tSnd");if(b)b.textContent="Son : "+(AU.muted?"non":"oui");if(S.mode==="menu")renderModal();}
function toTitle(){saveGame();location.reload();}
/* ---------- boucle ---------- */
var tAcc=0;
function frame(){requestAnimationFrame(frame);var dt=Math.min(.05,clock.getDelta());tAcc+=dt;
 if(started){var m=S.mode;
  if(m==="play"){var d2=dt;if(S.hitstop>0){S.hitstop-=dt;d2=dt*.08;}
   S.time+=d2/DAY_LEN;if(S.time>=1){S.time-=1;S.day++;onNewDay();}if(S.lastHitT>0)S.lastHitT-=dt;
   updatePlayer(d2);updateEnemies(d2);updateProjectiles(d2);updateFX(d2);nightSpawns(dt);
   var it=findInteract();setPrompt(it?(("ontouchstart" in window)?"":"[E] ")+it.p:"");saveT+=dt;if(saveT>30){saveT=0;saveGame();}
   auUpdate(dt,isNight(),S.combat);}
  else if(m==="talk"){dlgTick(dt);setPrompt("");updateEnemiesIdle(dt);}
  else{setPrompt("");}
  NPCS.forEach(function(n){var show=(n.id==="chief"&&(S.quest===0||(S.quest===2&&MC()>=5)))||(n.id==="smith"&&S.quest===1);n.mark.visible=show;n.mark.position.y=2.5+Math.sin(tAcc*3)*.12;n.mark.rotation.y=tAcc*2;});
  worldUpdate(dt,tAcc);updateCamera(dt);updateSky(dt);updateHUD();drawMini(dt);}
 else{CAM.yaw+=dt*.1;var r=60;camera.position.set(Math.sin(CAM.yaw)*r,22+hAt(0,0),Math.cos(CAM.yaw)*r);camera.lookAt(0,hAt(0,0)+4,0);S.time=.78+((tAcc*.004)%.2);updateSky(dt);worldUpdate(dt,tAcc);}
 g3Update(dt,tAcc,daylight(),PL?PL.x:0,PL?PL.z:0);renderer.render(scene,camera);}
function updateEnemiesIdle(dt){}
/* ---------- démarrage ---------- */
initGL();
(function(){var sv=readSave();var c=document.getElementById("tCont");if(!sv){c.disabled=true;}
 document.getElementById("tNew").onclick=function(){auInit();auResume();if(sv&&!confirm("Une sauvegarde existe. L'écraser avec une nouvelle aventure ?"))return;try{localStorage.removeItem("zb_save");}catch(e){}startGame(false);};
 c.onclick=function(){auInit();auResume();startGame(true);};document.getElementById("tSnd").onclick=function(){toggleSound();};})();
window.GAME={get S(){return S;},get PL(){return PL;},E:E,spawnEnemy:spawnEnemy,startGame:startGame,hAt:hAt,CAM:CAM,W3:W3,craft:craft,talkNPC:talkNPC,doInteract:doInteract};
frame();
