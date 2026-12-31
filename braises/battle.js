/* ===== Combats au tour par tour ===== */
var bt=null;
var BG={forest:["#0b2a1a","#1f5a2a","#2e7a38"],cave:["#0a0a14","#241c33","#3a2f50"],boss:["#1a0606","#4a1410","#6a2a18"],hills:["#2a1810","#5a4a44","#7a6a60"],boss2:["#07040e","#241038","#4a2050"],river:["#07202e","#175a78","#2a7a98"]};
function startBattle(ids,opts){opts=opts||{};AUD.sfx("encounter");
 var n=ids.length,xs=n===1?[100]:n===2?[72,132]:[48,102,156];
 var en=ids.map(function(id,i){var d=DATA.ENEMIES[id];return {id:id,d:d,n:d.n,kind:d.kind,hp:d.hp,max:d.hp,atk:d.atk,def:d.def,spd:d.spd,poison:0,flash:0,dead:false,fade:1,x:d.boss?100:xs[i],y:d.boss?(d.sc&&d.sc<2.05?82:72):74+(i%2)*10,sc:d.sc||(d.boss?2.1:1.15)};});
 for(var i=0;i<G.party.length;i++){G.party[i].guard=false;}
 bt={en:en,opts:opts,phase:"intro",wait:900,m:null,acts:[],ci:0,q:[],msg:"",floats:[],round:0,res:null,bg:opts.bg||"forest",enr:false,regen:0};
 var names=en.map(function(e){return e.n;});bt.msg=(en.length===1?names[0]+" apparaît !":en.length===2?names.join(" et ")+" apparaissent !":"Un groupe d'ennemis apparaît !");
 if(opts.boss)bt.msg=en[0].n+" se dresse devant vous !";
 fadeTo(function(){setMode(battleMode);AUD.play(opts.boss?"boss":"battle");},"#fff");}
function alive(a){return a.filter(function(x){return x.hp>0&&!x.dead;});}
function aliveHeroes(){return G.party.filter(function(h){return h.hp>0;});}
function aliveEn(){return bt.en.filter(function(e){return !e.dead;});}
function heroPos(i){return {x:236+(i%2)*6,y:G.party.length>2?14+i*38:34+i*40};}
function flo(x,y,s,c){bt.floats.push({x:x,y:y,s:String(s),c:c||"#fff",t:0});}
function mainItems(){var h=G.party[bt.ci];return [{l:"Attaque"},{l:"Compétence",dis:skillsFor(h).length===0},{l:"Objet",dis:usable().length===0},{l:"Garde"},{l:"Fuite",dis:!!bt.opts.boss}];}
function usable(){var r=[];for(var id in G.inv){var it=DATA.ITEMS[id];if(it&&it.k==="use")r.push(id);}return r;}
function nextCmd(){bt.acts=bt.acts||[];while(bt.ci<G.party.length&&G.party[bt.ci].hp<=0)bt.ci++;
 if(bt.ci>=G.party.length){bt.phase="exec";buildRound();return;}
 bt.phase="cmd";bt.m={stage:"main",sel:0};}
function buildRound(){var list=[];
 bt.acts.forEach(function(a){list.push({k:"h",a:a,spd:(a.t==="guard"?99:hSpd(G.party[a.who]))+Math.random()*3});});
 bt.en.forEach(function(e,i){if(!e.dead)list.push({k:"e",i:i,spd:e.spd+Math.random()*3});});
 list.sort(function(a,b){return b.spd-a.spd;});
 bt.q=list.map(function(o){return function(){if(o.k==="h")execHero(o.a);else execEnemy(o.i);};});bt.q.push(endRound);bt.wait=200;}
function pickEnemy(a){var e=bt.en[a.tgt];if(!e||e.dead){var l=aliveEn();e=l[0];}return e;}
function dmgEn(e,d,crit){e.hp-=d;e.flash=220;flo(e.x,e.y-24,d,crit?"#ffd24a":"#fff");AUD.sfx(crit?"crit":"hit");if(e.hp<=0){if(e.d.ai==="king"&&!bt.rev){bt.rev=true;e.hp=Math.round(e.max*.5);e.atk=Math.round(e.atk*1.2);bt.q.unshift(function(){bt.msg="Le Roi de Cendre se relève : le Feu noir l'enveloppe !";AUD.sfx("encounter");shake=500;bt.wait=1300;});return;}e.hp=0;e.dead=true;}}
function dmgHero(h,d){var i=G.party.indexOf(h),p=heroPos(i);h.hp-=d;h.flash=220;flo(p.x+8,p.y,d,"#ff8a8a");AUD.sfx("hit");shake=160;if(h.hp<=0){h.hp=0;h.poison=0;}}
function execHero(a){var h=G.party[a.who];if(h.hp<=0){bt.wait=0;return;}
 if(a.t==="guard"){h.guard=true;bt.msg=hname(h)+" se met en garde.";bt.wait=450;return;}
 if(a.t==="flee"){if(Math.random()<.6){bt.msg="Vous prenez la fuite !";bt.phase="flee";bt.q=[];bt.wait=700;return;}bt.msg="Impossible de fuir !";bt.wait=600;return;}
 if(a.t==="atk"){var e=pickEnemy(a);if(!e){bt.wait=0;return;}var crit=Math.random()<.08,d=Math.max(1,Math.round((hAtk(h)-e.def*.5)*(.9+Math.random()*.2)*(crit?1.6:1)));bt.msg=hname(h)+" attaque "+e.n+(crit?" — coup critique !":"");dmgEn(e,d,crit);bt.wait=650;return;}
 if(a.t==="item"){var it=DATA.ITEMS[a.item];if(!itemCount(a.item)){bt.wait=0;return;}var t=G.party[a.tgt];takeItem(a.item);useOnHero(a.item,t);AUD.sfx("heal");
  if(it.heal)flo(heroPos(a.tgt).x+8,heroPos(a.tgt).y,"+"+it.heal,"#8aff8a");bt.msg=hname(h)+" utilise "+it.n+".";bt.wait=650;return;}
 if(a.t==="skill"){var s=DATA.SKILLS[a.skill];if(h.mp<s.mp){bt.msg="Pas assez de PM !";bt.wait=500;return;}h.mp-=s.mp;bt.msg=hname(h)+" : "+s.n+" !";
  if(s.t==="enemy"||s.t==="enemies"){var tg=s.t==="enemies"?aliveEn():[pickEnemy(a)].filter(Boolean);if(!tg.length){bt.wait=0;return;}AUD.sfx("magic");
   tg.forEach(function(e){var hits=s.hits||1;for(var k=0;k<hits;k++){if(e.dead)break;var crit=Math.random()<.06,d=Math.max(1,Math.round(((s.mag?hMag(h):hAtk(h))*s.pow-e.def*(s.mag?.3:.5))*(.9+Math.random()*.2)*(crit?1.5:1)));dmgEn(e,d,crit);}if(s.poison&&!e.dead){e.poison=4;flo(e.x,e.y-34,"Poison","#8aff4a");}});bt.wait=800;return;}
  if(s.t==="ally"||s.t==="allies"){var tgs=s.t==="allies"?aliveHeroes():[G.party[a.tgt]];AUD.sfx("heal");
   tgs.forEach(function(t){if(s.heal){var v=Math.round(s.heal+hMag(h)*s.magic);t.hp=Math.min(maxHp(t),t.hp+v);var p=heroPos(G.party.indexOf(t));flo(p.x+8,p.y,"+"+v,"#8aff8a");}
    if(s.buff){t.buff={atk:s.buff.atk,t:s.buff.turns};}if(s.buffDef){t.bd={v:s.buffDef,t:s.turns};}});bt.wait=800;return;}}
 bt.wait=0;}
function execEnemy(i){var e=bt.en[i];if(e.dead){bt.wait=0;return;}var hs=aliveHeroes();if(!hs.length){bt.wait=0;return;}
 function hitHero(h,mult,ign){var d=(e.atk*mult-hDef(h)*(ign?.3:.6))*(.85+Math.random()*.3);if(h.guard)d*=.5;d=Math.max(1,Math.round(d));dmgHero(h,d);
  if(e.d.poison&&h.hp>0&&Math.random()<e.d.poison&&!h.poison){h.poison=4;var p=heroPos(G.party.indexOf(h));flo(p.x+8,p.y-10,"Poison","#8aff4a");}}
 var h=hs[(Math.random()*hs.length)|0];
if(e.d.ai==="alpha"){var ra=bt.round%3;
  if(ra===1){bt.msg="Chacal alpha : Hurlement !";AUD.sfx("encounter");hs.forEach(function(x){hitHero(x,.5,true);});bt.wait=900;return;}
  if(ra===2){bt.msg="Chacal alpha : Morsure féroce !";hitHero(h,1.4,false);bt.wait=800;return;}
  bt.msg="Chacal alpha mord "+hname(h)+".";hitHero(h,1,false);bt.wait=700;return;}
 if(e.d.ai==="shade"){var ph=e.hp<e.max*.45,rs=bt.round%4;
  if(ph&&!bt.enr){bt.enr=true;e.atk=Math.round(e.atk*1.2);bt.msg="L'Ombre hurle : les torches s'éteignent une à une !";AUD.sfx("encounter");shake=400;bt.wait=1000;return;}
  if(rs===0){bt.msg="Ombre de Cendre : Souffle de cendre !";AUD.sfx("magic");hs.forEach(function(x){hitHero(x,.6,true);if(x.hp>0&&!x.poison&&Math.random()<.35){x.poison=4;var pp=heroPos(G.party.indexOf(x));flo(pp.x+8,pp.y-10,"Poison","#8aff4a");}});bt.wait=950;return;}
  if(rs===1){var low=hs.slice().sort(function(a,b){return a.hp-b.hp;})[0];bt.msg="Ombre de Cendre : Griffes de braise sur "+hname(low)+" !";hitHero(low,1.15,false);bt.wait=800;return;}
  if(rs===2){bt.msg="Ombre de Cendre : Absorption !";var v=40;e.hp=Math.min(e.max,e.hp+v);flo(e.x,e.y-50,"+"+v,"#8aff8a");AUD.sfx("heal");hitHero(h,.8,false);bt.wait=900;return;}
  bt.msg="Ombre de Cendre : Vague d'ombre !";var two=hs.slice().sort(function(){return Math.random()-.5;}).slice(0,2);two.forEach(function(x){hitHero(x,.8,true);});bt.wait=900;return;}
 if(e.d.ai==="river"){var phr=e.hp<e.max*.45,rr=bt.round%4;
  if(phr&&!bt.enr){bt.enr=true;e.atk=Math.round(e.atk*1.2);bt.msg="Le fleuve déborde ! L'Esprit se déchaîne.";AUD.sfx("encounter");shake=400;bt.wait=1000;return;}
  if(phr&&rr===1){bt.msg="Esprit du Fleuve : Déluge !";AUD.sfx("magic");hs.forEach(function(x){hitHero(x,.75,true);});bt.wait=950;return;}
  if(rr===0){bt.msg="Esprit du Fleuve : Vague !";AUD.sfx("magic");hs.forEach(function(x){hitHero(x,.6,true);});bt.wait=900;return;}
  if(rr===1){var lw=hs.slice().sort(function(a,b){return a.hp-b.hp;})[0];bt.msg="Esprit du Fleuve : Tourbillon sur "+hname(lw)+" !";hitHero(lw,1.2,false);bt.wait=800;return;}
  if(rr===2){bt.msg="Esprit du Fleuve : Brume guérisseuse.";var vv=70;e.hp=Math.min(e.max,e.hp+vv);flo(e.x,e.y-60,"+"+vv,"#8aff8a");AUD.sfx("heal");hitHero(h,.7,false);bt.wait=900;return;}
  bt.msg="Esprit du Fleuve : Lames d'eau !";hs.slice().sort(function(){return Math.random()-.5;}).slice(0,2).forEach(function(x){hitHero(x,.9,true);});bt.wait=900;return;}
 if(e.d.ai==="king"){var rk=bt.round%4;
  if(bt.rev&&rk%2===0){bt.msg="Roi de Cendre : Feu noir !";AUD.sfx("magic");hs.forEach(function(x){hitHero(x,.75,true);if(x.hp>0&&!x.poison&&Math.random()<.4){x.poison=4;var pk=heroPos(G.party.indexOf(x));flo(pk.x+8,pk.y-10,"Poison","#8aff4a");}});bt.wait=1000;return;}
  if(rk===0){bt.msg="Roi de Cendre : Couronne de cendre !";AUD.sfx("magic");hs.forEach(function(x){hitHero(x,.65,true);if(x.hp>0&&!x.poison&&Math.random()<.35){x.poison=4;var pq=heroPos(G.party.indexOf(x));flo(pq.x+8,pq.y-10,"Poison","#8aff4a");}});bt.wait=950;return;}
  if(rk===1){var lk=hs.slice().sort(function(a,b){return a.hp-b.hp;})[0];bt.msg="Roi de Cendre : Coup du Roi sur "+hname(lk)+" !";hitHero(lk,bt.rev?1.4:1.25,false);bt.wait=850;return;}
  if(rk===2){bt.msg="Roi de Cendre : Absorption !";var va=60;e.hp=Math.min(e.max,e.hp+va);flo(e.x,e.y-50,"+"+va,"#8aff8a");AUD.sfx("heal");hitHero(h,.8,false);bt.wait=900;return;}
  bt.msg="Roi de Cendre : Éclipse !";hs.slice().sort(function(){return Math.random()-.5;}).slice(0,2).forEach(function(x){hitHero(x,.95,true);});bt.wait=900;return;}
 if(e.d.boss&&!e.d.ai||e.d.boss&&e.d.ai==="root"){var ph2=e.hp<e.max*.5;
  if(ph2&&!bt.enr){bt.enr=true;e.atk=Math.round(e.atk*1.25);bt.msg="Le Gardien rugit ! Ses racines s'embrasent.";AUD.sfx("encounter");shake=300;bt.wait=900;return;}
  var r=bt.round%4;
  if(r===2){bt.msg="Gardien-Racine : Ronces !";hs.forEach(function(x){hitHero(x,.65,true);});bt.wait=900;return;}
  if(ph2&&r===0&&bt.regen<2){bt.regen++;var v=28;e.hp=Math.min(e.max,e.hp+v);flo(e.x,e.y-40,"+"+v,"#8aff8a");AUD.sfx("heal");bt.msg="Le Gardien puise dans le sol et se régénère.";bt.wait=800;return;}
  bt.msg="Gardien-Racine : Coup de racine !";hitHero(h,1,false);bt.wait=750;return;}
 if(e.d.magic){bt.msg=e.n+" lance un éclair froid sur "+hname(h)+".";AUD.sfx("magic");hitHero(h,1,true);bt.wait=750;return;}
 bt.msg=e.n+" attaque "+hname(h)+".";hitHero(h,1,false);bt.wait=700;}
function endRound(){var msgs=[];
 G.party.forEach(function(h,i){if(h.hp>0&&h.poison>0){var d=Math.max(3,Math.round(maxHp(h)*.06));h.hp=Math.max(1,h.hp-d);h.poison--;var p=heroPos(i);flo(p.x+8,p.y,d,"#8aff4a");}
  if(h.buff){h.buff.t--;if(h.buff.t<=0)h.buff=null;}if(h.bd){h.bd.t--;if(h.bd.t<=0)h.bd=null;}h.guard=false;});
 bt.en.forEach(function(e){if(!e.dead&&e.poison>0){e.poison--;dmgEn(e,6,false);}});
 bt.round++;bt.acts=[];bt.ci=0;bt.msg="";bt.wait=350;bt.q=[function(){nextCmd();bt.wait=0;}];}
function checkEnd(){if(aliveEn().length===0){startWin();return true;}if(aliveHeroes().length===0){startLose();return true;}return false;}
function startWin(){bt.phase="win";bt.q=[];AUD.play("victory");var xp=0,g=0,L=[];
 bt.en.forEach(function(e){xp+=e.d.xp;g+=e.d.g;if(e.d.drop&&Math.random()<e.d.drop[1]){giveItem(e.d.drop[0],1);L.push("Trouvé : "+DATA.ITEMS[e.d.drop[0]].n);}});
 G.gold+=g;var out=["Victoire !","PX +"+xp+"    Pièces +"+g];
 G.party.forEach(function(h){h.xp+=xp;h.poison=0;h.buff=null;h.bd=null;
  while(h.lv<20&&h.xp>=DATA.xpFor(h.lv)){h.xp-=DATA.xpFor(h.lv);var oh=maxHp(h),om=maxMp(h),os=skillsFor(h);h.lv++;h.hp+=maxHp(h)-oh;h.mp+=maxMp(h)-om;AUD.sfx("lvl");
   out.push(hname(h)+" passe niveau "+h.lv+" !");skillsFor(h).forEach(function(s){if(os.indexOf(s)<0)out.push("  Nouvelle compétence : "+DATA.SKILLS[s].n);});}
  if(h.hp<=0)h.hp=Math.max(1,Math.round(maxHp(h)*.25));});
 bt.res=out.concat(L);bt.wait=900;}
function startLose(){bt.phase="lose";bt.q=[];AUD.play("sad");bt.msg="Le groupe est à terre…";bt.wait=1600;}
function leaveBattle(kind){if(window.gpAdBreak)gpAdBreak();var after=bt.opts.after;fadeTo(function(){setMode(worldMode);
  if(kind==="lose"){G.gold=Math.floor(G.gold/2);healAll();F.boss1_started=0;F.boss2_started=0;F.boss3_started=0;F.final_started=0;enterMap("village",15,14,0);say([{n:"",t:"Vous vous réveillez près de l'autel d'Atsu. Les braises vous ont rappelés à elles… (La moitié de vos pièces est perdue.)"}]);}
  else{AUD.play(MAP.music);if(after&&kind==="win")say([{act:after}]);}
  bt=null;});}
/* ----- mise à jour ----- */
function btUpd(dt){var i;for(i=0;i<bt.en.length;i++){var e=bt.en[i];if(e.flash>0)e.flash-=dt;if(e.dead&&e.fade>0)e.fade=Math.max(0,e.fade-dt/400);}
 G.party.forEach(function(h){if(h.flash>0)h.flash-=dt;});
 for(i=bt.floats.length-1;i>=0;i--){bt.floats[i].t+=dt;if(bt.floats[i].t>900)bt.floats.splice(i,1);}
 if(fade)return;
 if(bt.wait>0){bt.wait-=dt;return;}
 if(bt.phase==="intro"){nextCmd();return;}
 if(bt.phase==="exec"){if(checkEnd())return;if(bt.q.length){var f=bt.q.shift();f();}return;}
 if(bt.phase==="flee"){leaveBattle("flee");bt.phase="left";return;}
 if(bt.phase==="win"&&!bt.resShown){bt.resShown=true;return;}
 if(bt.phase==="lose"&&!bt.left){bt.left=true;leaveBattle("lose");}}
function btKey(b){if(fade)return;
 if(bt.phase==="win"&&bt.resShown&&b==="a"){AUD.sfx("ok");bt.phase="left";leaveBattle("win");return;}
 if(bt.phase!=="cmd"||!bt.m)return;var m=bt.m,h=G.party[bt.ci];
 function done(a){a.who=bt.ci;bt.acts.push(a);bt.ci++;nextCmd();}
 function targetE(a){var l=aliveEn();if(l.length===1){a.tgt=bt.en.indexOf(l[0]);done(a);}else{m.stage="tgtE";m.sel=bt.en.indexOf(l[0]);m.pend=a;}}
 function targetH(a,onlyAlive){m.stage="tgtH";m.sel=Math.max(0,G.party.indexOf(h));m.pend=a;m.onlyAlive=onlyAlive;}
 if(m.stage==="main"){var it=mainItems();
  if(b==="up"||b==="down"){m.sel=(m.sel+(b==="down"?1:it.length-1))%it.length;AUD.sfx("move");}
  else if(b==="b"){if(bt.ci>0){var k=bt.ci-1;while(k>0&&G.party[k].hp<=0)k--;if(G.party[k].hp>0&&bt.acts.length){bt.acts.pop();bt.ci=k;AUD.sfx("cancel");bt.m={stage:"main",sel:0};}}}
  else if(b==="a"){var sel=it[m.sel];if(sel.dis){AUD.sfx("error");return;}AUD.sfx("ok");
   if(m.sel===0)targetE({t:"atk"});
   else if(m.sel===1){m.stage="skill";m.sel=0;}
   else if(m.sel===2){m.stage="item";m.sel=0;}
   else if(m.sel===3)done({t:"guard"});
   else done({t:"flee"});}return;}
 if(m.stage==="skill"){var sk=skillsFor(h);
  if(b==="up"||b==="down"){m.sel=(m.sel+(b==="down"?1:sk.length-1))%sk.length;AUD.sfx("move");}
  else if(b==="b"){AUD.sfx("cancel");bt.m={stage:"main",sel:1};}
  else if(b==="a"){var s=DATA.SKILLS[sk[m.sel]];if(h.mp<s.mp){AUD.sfx("error");return;}AUD.sfx("ok");var a={t:"skill",skill:sk[m.sel]};
   if(s.t==="enemy")targetE(a);else if(s.t==="ally")targetH(a,true);else done(a);}return;}
 if(m.stage==="item"){var us=usable();
  if(b==="up"||b==="down"){m.sel=(m.sel+(b==="down"?1:us.length-1))%us.length;AUD.sfx("move");}
  else if(b==="b"){AUD.sfx("cancel");bt.m={stage:"main",sel:2};}
  else if(b==="a"){AUD.sfx("ok");targetH({t:"item",item:us[m.sel]},true);}return;}
 if(m.stage==="tgtE"){var le=aliveEn();
  if(b==="left"||b==="up"||b==="right"||b==="down"){var idx=le.indexOf(bt.en[m.sel]),dir=(b==="left"||b==="up")?-1:1;idx=(idx+dir+le.length)%le.length;m.sel=bt.en.indexOf(le[idx]);AUD.sfx("move");}
  else if(b==="b"){AUD.sfx("cancel");bt.m={stage:"main",sel:0};}
  else if(b==="a"){AUD.sfx("ok");m.pend.tgt=m.sel;done(m.pend);}return;}
 if(m.stage==="tgtH"){var n=G.party.length;
  if(b==="up"||b==="down"){m.sel=(m.sel+(b==="down"?1:n-1))%n;AUD.sfx("move");}
  else if(b==="b"){AUD.sfx("cancel");bt.m={stage:"main",sel:0};}
  else if(b==="a"){var tg=G.party[m.sel];if(m.onlyAlive&&tg.hp<=0){AUD.sfx("error");return;}AUD.sfx("ok");m.pend.tgt=m.sel;done(m.pend);}return;}}
/* ----- affichage ----- */
function btDraw(){var c=BG[bt.bg]||BG.forest,g=cx.createLinearGradient(0,0,0,132);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);cx.fillStyle=g;cx.fillRect(0,0,W,132);
 cx.fillStyle=c[2];cx.fillRect(0,100,W,32);cx.fillStyle="rgba(0,0,0,.2)";for(var i=0;i<8;i++)cx.fillRect(i*44-((gtime/200)%1),104+(i%3)*8,22,2);
 if(bt.bg==="forest"){cx.fillStyle="#0e3a1c";for(var t=0;t<7;t++){var x=t*50-10;cx.fillRect(x+16,40,8,60);cx.beginPath();cx.arc(x+20,36,22,0,7);cx.fill();}}
 if(bt.bg==="cave"||bt.bg==="boss"||bt.bg==="boss2"){cx.fillStyle="rgba(0,0,0,.35)";for(var s=0;s<9;s++){var sx=s*38,sh=18+(s*37%24);cx.beginPath();cx.moveTo(sx,0);cx.lineTo(sx+14,0);cx.lineTo(sx+7,sh);cx.fill();}}
 if(bt.bg==="boss"){var rg=cx.createRadialGradient(100,72,10,100,72,110);rg.addColorStop(0,"rgba(255,120,40,.28)");rg.addColorStop(1,"rgba(255,120,40,0)");cx.fillStyle=rg;cx.fillRect(0,0,W,132);}
 var sel=bt.m&&bt.m.stage==="tgtE"?bt.m.sel:-1;
 bt.en.forEach(function(e,i){if(e.fade<=0)return;cx.globalAlpha=e.fade;GFX.monster(cx,e.kind,e.x,e.y,gtime,e.flash>0,e.sc);cx.globalAlpha=1;
  if(i===sel&&((gtime/200)|0)%2===0)txt("▼",e.x,e.y-(e.d.boss?64:36),"#ffd24a","center");});
 G.party.forEach(function(h,i){var p=heroPos(i),act=bt.phase==="cmd"&&bt.ci===i,ox=act?-8:0;if(h.hp<=0){cx.globalAlpha=.5;}
  if(!(h.flash>0&&((gtime/60)|0)%2===0)){var fr=act?((gtime/300)|0):0;cx.drawImage(GFX.charSprite(DATA.HEROES[h.id].pal,2,fr),p.x+ox,p.y+(h.hp<=0?10:0),32,40);}cx.globalAlpha=1;
  if(bt.m&&bt.m.stage==="tgtH"&&bt.m.sel===i&&((gtime/200)|0)%2===0)txt("▶",p.x-12,p.y+14,"#ffd24a");});
 bt.floats.forEach(function(f){var a=1-f.t/900;cx.globalAlpha=Math.max(0,a);txt(f.s,f.x,f.y-f.t/30,f.c,"center");cx.globalAlpha=1;});
 /* panneaux */
 panel(2,134,158,56);panel(162,134,156,56);
 var rh=G.party.length>2?17:26;G.party.forEach(function(h,i){var y=138+i*rh,act=bt.phase==="cmd"&&bt.ci===i;txt(hname(h),170,y,act?"#ffd24a":"#fff");txt("Nv"+h.lv,206,y,"#9bb8ff");if(h.poison)txt("PSN",228,y,"#8aff4a");if(h.buff)txt("ATQ+",246,y,"#ffd24a");if(h.bd)txt("DEF+",268,y,"#9bd0ff");
  txt(h.hp+"/"+maxHp(h),312,y,h.hp<=maxHp(h)*.3?"#ff8a8a":"#fff","right");
  if(rh>20){bar(170,y+11,100,h.hp,maxHp(h),"#e0553a");bar(170,y+16,100,h.mp,Math.max(1,maxMp(h)),"#4aa0ff");txt("PM "+h.mp+"/"+maxMp(h),312,y+10,"#9bd0ff","right");}
  else{bar(170,y+9,70,h.hp,maxHp(h),"#e0553a");bar(244,y+9,68,h.mp,Math.max(1,maxMp(h)),"#4aa0ff");}});
 var m=bt.m;
 if(bt.phase==="cmd"&&m){var h=G.party[bt.ci];txt(hname(h)+" ?",10,138,"#ffd24a");
  if(m.stage==="main")menuList(mainItems(),m.sel,10,150,144,3,11),(function(){var it=mainItems();})();
  else if(m.stage==="skill"){var sk=skillsFor(h).map(function(id){var s=DATA.SKILLS[id];return {l:s.n,r:s.mp+" PM",dis:h.mp<s.mp};});menuList(sk,m.sel,10,150,144,3,11);}
  else if(m.stage==="item"){var us=usable().map(function(id){return {l:DATA.ITEMS[id].n,r:"x"+itemCount(id)};});menuList(us,m.sel,10,150,144,3,11);}
  else if(m.stage==="tgtE"){var e=bt.en[m.sel];txt(e.n,10,150,"#fff");bar(10,162,140,e.hp,e.max,"#e0553a");txt("PV "+e.hp+"/"+e.max,10,168,"#cfe8ff");if(e.poison)txt("Poison",100,168,"#8aff4a");}
  else if(m.stage==="tgtH"){txt("Choisir un allié",10,150,"#fff");}
  if(m.stage==="skill"){var s2=DATA.SKILLS[skillsFor(h)[m.sel]];txt(s2.d,10,184-1,"#cfe8ff");}
  if(m.stage==="item"){var us2=usable();txt(DATA.ITEMS[us2[m.sel]].d,10,184-1,"#cfe8ff");}}
 else if(bt.phase==="intro"||bt.phase==="exec"||bt.phase==="flee"||bt.phase==="lose"){}
 if(bt.msg&&bt.phase!=="win"&&bt.phase!=="cmd"){panel(20,6,280,18,.9);txt(bt.msg,160,11,"#fff","center");}
 if(bt.phase==="win"&&bt.resShown&&bt.res){var h2=bt.res.length*11+14;panel(40,18,240,h2);bt.res.forEach(function(l,i){txt(l,52,26+i*11,i===0?"#ffd24a":(l.indexOf("niveau")>=0?"#8aff8a":"#fff"));});if(((gtime/300)|0)%2===0)txt("▼",268,10+h2,"#ffd24a");}}
var battleMode={upd:btUpd,key:btKey,draw:btDraw,counts:true,rep:true};
