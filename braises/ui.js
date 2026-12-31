/* ===== Interface : titre, menu pause, boutique, fin de chapitre ===== */
var emb=[];for(var _i=0;_i<40;_i++)emb.push({x:Math.random()*W,y:Math.random()*H,v:6+Math.random()*18,s:1+(Math.random()*2|0)});
function drawEmbers(dt){for(var i=0;i<emb.length;i++){var e=emb[i];e.y-=e.v*dt/1000;e.x+=Math.sin((gtime+i*300)/700)*.2;if(e.y<-4){e.y=H+4;e.x=Math.random()*W;}
 cx.fillStyle=i%3===0?"#ffd24a":i%3===1?"#ff8a1f":"#ff5a1f";cx.globalAlpha=.4+.6*(e.y/H);cx.fillRect(Math.round(e.x),Math.round(e.y),e.s,e.s);}cx.globalAlpha=1;}
function bgNight(){var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0a0814");g.addColorStop(.7,"#2a1020");g.addColorStop(1,"#5a2410");cx.fillStyle=g;cx.fillRect(0,0,W,H);}
/* ---------- titre ---------- */
var titleSt={stage:"press",sel:0,load:false,lsel:0};
var titleMode={upd:function(dt){titleSt.dt=dt;},counts:false,
 draw:function(){bgNight();drawEmbers(titleSt.dt||16);
  cx.fillStyle="#0a0610";cx.beginPath();cx.moveTo(0,H);for(var i=0;i<=W;i+=8)cx.lineTo(i,150-Math.abs(Math.sin(i/37))*18-Math.abs(Math.sin(i/13))*5);cx.lineTo(W,H);cx.fill();
  var f=1+Math.sin(gtime/180)*.05;cx.fillStyle="rgba(255,150,40,.18)";cx.beginPath();cx.arc(160,92,34*f,0,7);cx.fill();cx.fillStyle="rgba(255,210,90,.3)";cx.beginPath();cx.arc(160,92,20*f,0,7);cx.fill();
  GFX.monster&&0;cx.drawImage(GFX.tile("e",0,((gtime/250)|0)%2),152,84,16,16);
  cx.save();cx.translate(160,30);cx.scale(2.4,2.4);txt("LES TROIS BRAISES",0,-4,"#ffd24a","center");cx.restore();
  txt("Chapitre 1 — Le Foyer éteint",160,52,"#e8d9a8","center");
  if(titleSt.stage==="press"){if(((gtime/450)|0)%2===0)txt("Touchez l'écran / appuyez sur A",160,150,"#fff","center");}
  else if(titleSt.load){panel(40,110,240,76);var L=[];for(var s=0;s<4;s++){var k=s===0?"a":s,d=readSlot(k);L.push({l:(s===0?"Auto":"Slot "+s)+(d?" — "+mapOf(d.map).name:" — vide"),r:d?"Nv"+d.party[0].lv+"  "+fmtTime(d.time):"",dis:!d});}menuList(L,titleSt.lsel,50,120,220,4,12);}
  else{panel(100,112,120,56);menuList([{l:"Nouvelle partie"},{l:"Continuer",dis:!anySave()},{l:"Son : "+(AUD.isMuted()?"non":"oui")}],titleSt.sel,108,122,106,3,13);}
  txt("v1.2",314,182,"#888","right");},
 key:function(b){var t=titleSt;
  if(t.stage==="press"){if(b==="a"||b==="b"){t.stage="menu";AUD.play("title");AUD.sfx("ok");}return;}
  if(t.load){if(b==="up"||b==="down"){t.lsel=(t.lsel+(b==="down"?1:3))%4;AUD.sfx("move");}else if(b==="b"){t.load=false;AUD.sfx("cancel");}
   else if(b==="a"){var k=t.lsel===0?"a":t.lsel;if(readSlot(k)){AUD.sfx("ok");t.load=false;fadeTo(function(){loadSlot(k);enterMap(G.map,G.x,G.y,G.dir);setMode(worldMode);});}else AUD.sfx("error");}return;}
  if(b==="up"||b==="down"){t.sel=(t.sel+(b==="down"?1:2))%3;AUD.sfx("move");}
  else if(b==="a"){if(t.sel===0){AUD.sfx("ok");fadeTo(function(){newGame();enterMap("village",14,10,0);setMode(worldMode);
    say([{n:"",t:"Atsu, village des Braises. Depuis mille ans, un feu veille sur ses habitants."},{n:"",t:"Cette nuit, il s'est éteint. Vous êtes Mawuli, gardien du foyer."},
     {n:"",t:"Allez voir Nana Adjo, l'ancienne : sa maison est la première à gauche, au nord. (A : parler / B : menu)"}]);});}
   else if(t.sel===1){if(anySave()){AUD.sfx("ok");t.load=true;t.lsel=0;}else AUD.sfx("error");}
   else{AUD.setMute(!AUD.isMuted());AUD.sfx("ok");}}}};
/* ---------- menu pause ---------- */
var mm=null;
function openMenu(){mm={st:"root",sel:0,hs:0,sl:0,msg:""};setMode(menuMode);}
function closeMenu(){setMode(worldMode);}
function heroCard(h,x,y,w){txt(hname(h),x,y,"#ffd24a");txt("Nv"+h.lv+"  "+DATA.HEROES[h.id].cls,x+44,y,"#9bb8ff");if(h.poison)txt("PSN",x+w-18,y,"#8aff4a");
 txt("PV",x,y+10,"#fff");bar(x+14,y+11,w-60,h.hp,maxHp(h),"#e0553a");txt(h.hp+"/"+maxHp(h),x+w-40,y+10,"#fff");
 txt("PM",x,y+20,"#fff");bar(x+14,y+21,w-60,h.mp,Math.max(1,maxMp(h)),"#4aa0ff");txt(h.mp+"/"+maxMp(h),x+w-40,y+20,"#fff");
 txt("PX",x,y+30,"#fff");bar(x+14,y+31,w-60,h.xp,DATA.xpFor(h.lv),"#d9c24a");}
function invList(){var r=[],o=["use","weapon","armor","key"];o.forEach(function(k){for(var id in G.inv){if(DATA.ITEMS[id].k===k)r.push(id);}});return r;}
function equipCands(h,slot){var r=[];for(var id in G.inv){var it=DATA.ITEMS[id];if(slot===0&&it.k==="weapon"&&it.who===h.id)r.push(id);if(slot===1&&it.k==="armor")r.push(id);}return r;}
function journal(){var L=[];
 if(!F.met_elder)L.push("• Parler à Nana Adjo (maison au nord-ouest du village).");
 else if(!F.ember1){L.push("• Rapporter la Première Braise de la Grotte des Racines (est de la forêt de Kpoli).");if(!F.sena_joined)L.push("  Sena vous attend à l'orée de la forêt.");else if(!F.lever)L.push("  La grille au nord de la grotte est fermée : cherchez un levier.");}
 else if(!F.end1)L.push("• Rapporter la Braise à Nana Adjo.");
 else{L.push("✔ Chapitre 1 terminé.");
  if(!F.ch2start)L.push("• Chapitre 2 : parler à Nana Adjo.");
  else if(!F.kofi)L.push("• Gagner les Collines de Cendre (sentier nord de la forêt) et trouver le griot Kofi.");
  else if(!F.ember2)L.push("• Ouvrir le Temple des Cendres (nord des collines). Trois leviers ouvrent la salle du fond.");
  else if(!(F.end2||F.ember2)){}
  else L.push("✔ Chapitre 2 terminé.");
  if(F.end2||F.ember2){if(!F.ch3start)L.push("• Chapitre 3 : parler à Nana Adjo.");
   else if(!F.pagaie)L.push("• Retrouver la pagaie du passeur Tété (marais au sud du chemin, à l'est de Dzogbe).");
   else if(!F.ember3)L.push("• Traverser le fleuve et ouvrir le Sanctuaire des Ancêtres (3 leviers).");
   else L.push("✔ Chapitre 3 terminé.");}
  if(F.end3){if(!F.ch4start)L.push("• Chapitre 4 : parler à Nana Adjo.");else if(!F.end4)L.push("• Gravir la montagne (nord-ouest d'Atsu) jusqu'au Grand Foyer.");else L.push("✔ Le Grand Foyer est rallumé. Fin du jeu !");}}
 if(F.calebasse_back)L.push("✔ La calebasse de Papa Yao (terminée)");else if(F.q_cal)L.push(F.calebasse?"• Rapporter la calebasse à Papa Yao.":"• Retrouver la calebasse de Papa Yao (forêt de Kpoli).");return L;}
function menuKey(b){var m=mm;AUD.resume();
 var rootL=["Objets","Équipement","Compétences","Statut","Journal","Sauvegarder","Son","Titre"];
 function cyc(n,s,b2){return (s+(b2==="down"?1:n-1))%n;}
 if(m.st==="root"){if(b==="up"||b==="down"){m.sel=cyc(rootL.length,m.sel,b);AUD.sfx("move");}
  else if(b==="b"){AUD.sfx("cancel");closeMenu();}
  else if(b==="a"){AUD.sfx("ok");var s=m.sel;m.msg="";
   if(s===0){m.st="items";m.sel2=0;}else if(s===1||s===2||s===3){m.st="hero"+s;m.hs=0;}else if(s===4)m.st="journal";else if(s===5){m.st="save";m.sl=0;}
   else if(s===6){AUD.setMute(!AUD.isMuted());}else if(s===7){m.st="confirm";m.c=1;}}return;}
 if(m.st==="items"){var L=invList();if(b==="b"){AUD.sfx("cancel");m.st="root";return;}if(!L.length)return;if(b==="up"||b==="down"){m.sel2=cyc(L.length,m.sel2,b);AUD.sfx("move");}
  else if(b==="a"){var it=DATA.ITEMS[L[m.sel2]];if(it.k==="use"){AUD.sfx("ok");m.st="itemTgt";m.item=L[m.sel2];m.hs=0;}else AUD.sfx("error");}return;}
 if(m.st==="itemTgt"){if(b==="b"){AUD.sfx("cancel");m.st="items";return;}if(b==="up"||b==="down"){m.hs=cyc(G.party.length,m.hs,b);AUD.sfx("move");}
  else if(b==="a"){var h=G.party[m.hs];if(useOnHero(m.item,h)){takeItem(m.item);AUD.sfx("heal");if(!itemCount(m.item)){m.st="items";m.sel2=0;}}else AUD.sfx("error");}return;}
 if(m.st==="hero1"||m.st==="hero2"||m.st==="hero3"){if(b==="b"){AUD.sfx("cancel");m.st="root";return;}if(b==="up"||b==="down"){m.hs=cyc(G.party.length,m.hs,b);AUD.sfx("move");}
  else if(b==="a"){AUD.sfx("ok");m.st=m.st==="hero1"?"eqSlot":m.st==="hero2"?"skills":"status";m.slot=0;}return;}
 if(m.st==="skills"||m.st==="status"){if(b==="b"||b==="a"){AUD.sfx("cancel");m.st=m.st==="skills"?"hero2":"hero3";}return;}
 if(m.st==="eqSlot"){if(b==="b"){AUD.sfx("cancel");m.st="hero1";return;}if(b==="up"||b==="down"){m.slot=1-m.slot;AUD.sfx("move");}
  else if(b==="a"){var hh=G.party[m.hs],c=equipCands(hh,m.slot);if(!c.length){AUD.sfx("error");return;}AUD.sfx("ok");m.st="eqList";m.sel3=0;}return;}
 if(m.st==="eqList"){var h2=G.party[m.hs],c2=equipCands(h2,m.slot);if(b==="b"||!c2.length){AUD.sfx("cancel");m.st="eqSlot";return;}if(b==="up"||b==="down"){m.sel3=cyc(c2.length,m.sel3,b);AUD.sfx("move");}
  else if(b==="a"){var id=c2[m.sel3],old=m.slot===0?h2.w:h2.a;takeItem(id);giveItem(old,1);if(m.slot===0)h2.w=id;else h2.a=id;h2.hp=Math.min(h2.hp,maxHp(h2));AUD.sfx("ok");m.st="eqSlot";}return;}
 if(m.st==="journal"){if(b==="a"||b==="b"){AUD.sfx("cancel");m.st="root";}return;}
 if(m.st==="save"){if(b==="b"){AUD.sfx("cancel");m.st="root";return;}if(b==="up"||b==="down"){m.sl=cyc(3,m.sl,b);AUD.sfx("move");}
  else if(b==="a"){if(saveSlot(m.sl+1)){AUD.sfx("lvl");m.msg="Partie sauvegardée !";}else{AUD.sfx("error");m.msg="Sauvegarde impossible.";}}return;}
 if(m.st==="confirm"){if(b==="up"||b==="down"){m.c=1-m.c;AUD.sfx("move");}else if(b==="b"){m.st="root";}
  else if(b==="a"){if(m.c===0){AUD.sfx("ok");autosave();fadeTo(function(){titleSt.stage="menu";titleSt.load=false;setMode(titleMode);AUD.play("title");});}else{AUD.sfx("cancel");m.st="root";}}return;}}
function menuDraw(){drawWorld();cx.fillStyle="rgba(0,0,20,.55)";cx.fillRect(0,0,W,H);var m=mm;
 var rootL=["Objets","Équipement","Compétences","Statut","Journal","Sauvegarder","Son : "+(AUD.isMuted()?"non":"oui"),"Titre"];
 panel(6,6,92,126);menuList(rootL.map(function(l){return {l:l};}),m.st==="root"?m.sel:-1,14,16,80,10,11);
 panel(6,136,92,50);txt("Pièces",14,144,"#ffd24a");txt(String(G.gold),90,144,"#fff","right");txt("Temps",14,156,"#9bb8ff");txt(fmtTime(G.time),90,156,"#fff","right");txt(MAP.name,12,170,"#e8d9a8");
 panel(102,6,212,180);var x=110,y=14;
 if(m.st==="root"||m.st==="confirm"||m.st==="hero1"||m.st==="hero2"||m.st==="hero3"||m.st==="itemTgt"||m.st==="save"){
  if(m.st==="save"){txt("Choisir un emplacement",x,y,"#ffd24a");var L=[];for(var s=1;s<=3;s++){var d=readSlot(s);L.push({l:"Slot "+s+(d?" — "+mapOf(d.map).name:" — vide"),r:d?"Nv"+d.party[0].lv+" "+fmtTime(d.time):""});}menuList(L,m.sl,x,y+16,196,3,13);if(m.msg)txt(m.msg,x,y+64,"#8aff8a");}
  else{for(var i=0;i<G.party.length;i++){var h=G.party[i],sel=(m.st==="hero1"||m.st==="hero2"||m.st==="hero3"||m.st==="itemTgt")&&m.hs===i;if(sel)txt("▶",x-8,y+i*50+2,"#ffd24a");heroCard(h,x,y+i*50,196);}
   if(m.st==="itemTgt")txt("Utiliser : "+DATA.ITEMS[m.item].n,x,y+104,"#fff");
   if(m.st==="confirm"){panel(130,70,150,50);txt("Retourner au titre ?",205,78,"#fff","center");txt("(sauvegarde automatique)",205,88,"#9bb8ff","center");menuList([{l:"Oui"},{l:"Non"}],m.c,170,100,70,2,11);}}}
 else if(m.st==="items"){txt("Objets",x,y,"#ffd24a");var L2=invList();if(!L2.length)txt("Aucun objet.",x,y+16,"#aaa");else{menuList(L2.map(function(id){return {l:DATA.ITEMS[id].n,r:"x"+G.inv[id]};}),m.sel2,x,y+16,196,10,11);txt(DATA.ITEMS[L2[m.sel2]].d,x,172,"#cfe8ff");}}
 else if(m.st==="eqSlot"||m.st==="eqList"){var h3=G.party[m.hs];txt("Équipement de "+hname(h3),x,y,"#ffd24a");
  var slots=[{l:"Arme",r:DATA.ITEMS[h3.w].n},{l:"Armure",r:DATA.ITEMS[h3.a].n}];menuList(slots,m.st==="eqSlot"?m.slot:-1,x,y+16,196,2,12);
  txt("ATQ "+Math.round(hAtk(h3))+"   DEF "+Math.round(hDef(h3))+"   PV max "+maxHp(h3),x,y+48,"#fff");
  if(m.st==="eqList"){var c=equipCands(h3,m.slot);panel(110,96,196,84);menuList(c.map(function(id){return {l:DATA.ITEMS[id].n,r:DATA.ITEMS[id].d};}),m.sel3,118,106,180,6,11);}
  else txt(equipCands(h3,m.slot).length?"A : changer":"Rien à équiper.",x,y+64,"#9bb8ff");}
 else if(m.st==="skills"){var h4=G.party[m.hs];txt("Compétences de "+hname(h4),x,y,"#ffd24a");var sk=skillsFor(h4);sk.forEach(function(id,i){var s=DATA.SKILLS[id];txt(s.n,x,y+16+i*22,"#fff");txt(s.mp+" PM",x+190,y+16+i*22,"#9bd0ff","right");txt(s.d,x+6,y+26+i*22,"#cfe8ff");});}
 else if(m.st==="status"){var h5=G.party[m.hs];txt(hname(h5)+" — "+DATA.HEROES[h5.id].cls,x,y,"#ffd24a");heroCard(h5,x,y+14,196);
  var st=[["Attaque",Math.round(hAtk(h5))],["Défense",Math.round(hDef(h5))],["Magie",hMag(h5)],["Vitesse",hSpd(h5)],["Arme",DATA.ITEMS[h5.w].n],["Armure",DATA.ITEMS[h5.a].n],["PX suivant",DATA.xpFor(h5.lv)-h5.xp]];
  st.forEach(function(r,i){txt(r[0],x,y+58+i*11,"#9bb8ff");txt(String(r[1]),x+190,y+58+i*11,"#fff","right");});}
 else if(m.st==="journal"){txt("Journal",x,y,"#ffd24a");var yy=y+16;journal().forEach(function(l){wrap(l,196).forEach(function(w){txt(w,x,yy,"#fff");yy+=10;});yy+=4;});}}
var menuMode={upd:function(){},key:menuKey,draw:menuDraw,rep:true,counts:true};
/* ---------- boutique ---------- */
var SHOPS={shop:["potion","forte","eau","antidote","lance1","arc1","tunique"],shop2:["forte","eau","elixir","antidote","lance2","arc2","baton1","baton2","tunique2"],shop3:["forte","onguent","elixirmax","antidote","lance3","arc3","baton3","tunique3"]},sh=null;
function openShop(id){sh={tab:0,sel:0,msg:"",id:id||"shop"};setMode(shopMode);}
function owned(id){if(G.inv[id])return true;for(var i=0;i<G.party.length;i++)if(G.party[i].w===id||G.party[i].a===id)return true;return false;}
function shopList(){if(sh.tab===0)return SHOPS[sh.id].map(function(id){var it=DATA.ITEMS[id],eq=it.k!=="use";return {id:id,l:it.n,r:eq&&owned(id)?"possédé":it.price+" po",dis:G.gold<it.price||(eq&&owned(id))};});
 var r=[];invList().forEach(function(id){var it=DATA.ITEMS[id];if(it.price)r.push({id:id,l:it.n+" x"+G.inv[id],r:Math.floor(it.price/2)+" po"});});return r;}
var shopMode={upd:function(){},rep:true,counts:true,
 key:function(b){var L=shopList();if(b==="b"){AUD.sfx("cancel");setMode(worldMode);say([{n:sh.id==="shop3"?"Mama Sika":sh.id==="shop2"?"Tonton Selom":"Mama Akou",t:"Revenez quand vous voulez !"}]);return;}
  if(b==="left"||b==="right"){sh.tab=1-sh.tab;sh.sel=0;AUD.sfx("move");return;}if(!L.length)return;
  if(b==="up"||b==="down"){sh.sel=(sh.sel+(b==="down"?1:L.length-1))%L.length;AUD.sfx("move");}
  else if(b==="a"){var s=L[Math.min(sh.sel,L.length-1)],it=DATA.ITEMS[s.id];
   if(sh.tab===0){if(s.dis){AUD.sfx("error");sh.msg=G.gold<it.price?"Pas assez de pièces.":"Vous l'avez déjà.";return;}G.gold-=it.price;giveItem(s.id,1);AUD.sfx("buy");sh.msg="Merci !";}
   else{G.gold+=Math.floor(it.price/2);takeItem(s.id);AUD.sfx("buy");sh.msg="Vendu.";sh.sel=0;}}},
 draw:function(){drawWorld();cx.fillStyle="rgba(0,0,20,.6)";cx.fillRect(0,0,W,H);panel(20,10,280,172);
  txt(sh.id==="shop3"?"Boutique de Mama Sika":sh.id==="shop2"?"Boutique de Tonton Selom":"Boutique de Mama Akou",160,18,"#ffd24a","center");txt("Pièces : "+G.gold,290,18,"#fff","right");
  txt("◀ ACHETER ▶",90,32,sh.tab===0?"#ffd24a":"#777","center");txt("VENDRE",230,32,sh.tab===1?"#ffd24a":"#777","center");
  var L=shopList();if(!L.length)txt("Rien à vendre.",40,56,"#aaa");else menuList(L,Math.min(sh.sel,L.length-1),32,48,256,9,11);
  if(L.length){var it=DATA.ITEMS[L[Math.min(sh.sel,L.length-1)].id];txt(it.d,32,160,"#cfe8ff");var have=G.inv[L[Math.min(sh.sel,L.length-1)].id]||0;txt("Possédé : "+have,290,160,"#fff","right");}
  if(sh.msg)txt(sh.msg,32,171,"#8aff8a");}};
/* ---------- fin de chapitre ---------- */
function endMode(ch){if(window.gpAdBreak)gpAdBreak();ch=ch||1;var t0=gtime;var TX={1:["FIN DU CHAPITRE 1","Le feu d'Atsu est rallumé… mais deux Braises restent à trouver.","À suivre : Chapitre 2 — Les Collines de Cendre"],2:["FIN DU CHAPITRE 2","Deux Braises brûlent. L'Ombre de Cendre n'est plus.","À suivre : Chapitre 3 — Le Fleuve des Ancêtres"],3:["FIN DU CHAPITRE 3","Les trois Braises sont réunies.","À suivre : Chapitre 4 — Le Grand Foyer"],4:["FIN","Le Grand Foyer brûle de nouveau. Le pays est sauvé.","LES TROIS BRAISES"]};var T1=TX[ch];
 return {counts:false,upd:function(){},draw:function(){bgNight();drawEmbers(16);var a=Math.min(1,(gtime-t0)/1500);cx.globalAlpha=a;
  cx.save();cx.translate(160,34);cx.scale(2,2);txt(T1[0],0,0,"#ffd24a","center");cx.restore();
  txt(T1[1],160,70,"#fff","center");txt(T1[2],160,90,"#e8d9a8","center");
  var lv=Math.max.apply(null,G.party.map(function(h){return h.lv;}));txt("Temps de jeu : "+fmtTime(G.time)+"    Niveau : "+lv,160,118,"#9bb8ff","center");
  txt("Merci d'avoir joué !",160,140,"#fff","center");if(((gtime/450)|0)%2===0&&a>=1)txt("Appuyez sur A pour continuer",160,168,"#aaa","center");cx.globalAlpha=1;},
  key:function(b){if(b==="a"&&gtime-t0>1500){AUD.sfx("ok");autosave();fadeTo(function(){enterMap("village",15,14,0);setMode(worldMode);say([{n:"",t:ch===1?"Parlez à Nana Adjo pour lancer le Chapitre 2 !":ch===2?"De retour à Atsu. Parlez à Nana Adjo pour le Chapitre 3 !":ch===3?"De retour à Atsu. Parlez à Nana Adjo : le Grand Foyer vous attend !":"Merci d'avoir joué à Les Trois Braises ! Vous pouvez continuer à explorer."}]);});}}};}
/* ---------- démarrage ---------- */
cv.addEventListener("pointerdown",function(e){if(mode===titleMode||(mode===worldMode&&dlg)){press("a");setTimeout(function(){release("a");},60);}});
window.addEventListener("load",function(){fit();setMode(titleMode);requestAnimationFrame(loop);});
