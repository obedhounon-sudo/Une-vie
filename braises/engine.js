/* ===== Moteur : affichage, entrées, état, monde, dialogues, sauvegarde ===== */
var W=320,H=192,T=16,FONT="bold 8px monospace";
var cv=document.getElementById("c"),cx=cv.getContext("2d");
cv.width=W;cv.height=H;
var DX=[0,0,-1,1],DY=[1,-1,0,0],OPP=[1,0,3,2];
var G=null,F=null,MAP=null,mode=null,dlg=null,fade=null,banner=null,gtime=0,shake=0;
var hero={x:0,y:0,px:0,py:0,dir:0,mv:null,fr:0},fol=[];
function addFollower(id){fol.push({id:id,x:hero.x,y:hero.y,px:hero.x*T,py:hero.y*T,dir:hero.dir,mv:null});}
var held={up:0,down:0,left:0,right:0},lastDir=null,DUR=150;
function fit(){var w=window.innerWidth,hh=window.innerHeight,ctl=document.getElementById("ctl"),ch=(ctl&&ctl.offsetParent)?ctl.offsetHeight:0;
 var land=w>hh*1.15;var availH=land?hh:hh-ch;var s=Math.min(w/W,availH/H);if(s>=2)s=Math.floor(s*2)/2;
 cv.style.width=Math.floor(W*s)+"px";cv.style.height=Math.floor(H*s)+"px";}
window.addEventListener("resize",fit);
/* ---------- utilitaires de dessin ---------- */
function txt(s,x,y,col,al){cx.textBaseline="top";cx.font=FONT;cx.textAlign=al||"left";cx.fillStyle="#000";cx.fillText(s,x+1,y+1);cx.fillStyle=col||"#fff";cx.fillText(s,x,y);}
function panel(x,y,w,h,a){cx.fillStyle="rgba(14,16,40,"+(a||.95)+")";cx.fillRect(x,y,w,h);cx.strokeStyle="#e8d9a8";cx.lineWidth=1;cx.strokeRect(x+.5,y+.5,w-1,h-1);cx.strokeStyle="#6a5a3a";cx.strokeRect(x+2.5,y+2.5,w-5,h-5);}
function bar(x,y,w,v,m,col){cx.fillStyle="#000";cx.fillRect(x,y,w,4);cx.fillStyle="#3a3a4a";cx.fillRect(x+1,y+1,w-2,2);cx.fillStyle=col;cx.fillRect(x+1,y+1,Math.max(0,Math.round((w-2)*Math.max(0,v)/m)),2);}
function wrap(s,mw){cx.font=FONT;var ws=s.split(" "),ls=[],l="";for(var i=0;i<ws.length;i++){var t=l?l+" "+ws[i]:ws[i];if(cx.measureText(t).width>mw&&l){ls.push(l);l=ws[i];}else l=t;}if(l)ls.push(l);return ls;}
function menuList(items,sel,x,y,w,rows,lh){lh=lh||11;var top=0;if(sel>=rows)top=sel-rows+1;
 for(var i=top;i<Math.min(items.length,top+rows);i++){var it=items[i],yy=y+(i-top)*lh,dis=it.dis;
  if(i===sel){cx.fillStyle="rgba(255,210,90,.22)";cx.fillRect(x-2,yy-1,w,lh);txt("▶",x,yy,"#ffd24a");}
  txt(it.l,x+9,yy,dis?"#777":"#fff");if(it.r!==undefined)txt(String(it.r),x+w-6,yy,dis?"#777":"#cfe8ff","right");}
 if(top>0)txt("▲",x+w-8,y-9,"#ffd24a");if(top+rows<items.length)txt("▼",x+w-8,y+rows*lh-2,"#ffd24a");}
/* ---------- état du joueur ---------- */
function lvStat(h,k){var d=DATA.HEROES[h.id];return Math.round(d.base[k]+d.grow[k]*(h.lv-1));}
function maxHp(h){return lvStat(h,"hp")+(DATA.ITEMS[h.a].hp||0);}
function maxMp(h){return lvStat(h,"mp");}
function hAtk(h){var v=lvStat(h,"atk")+(DATA.ITEMS[h.w].atk||0);if(h.buff)v*=1+h.buff.atk;return v;}
function hDef(h){var v=lvStat(h,"def")+(DATA.ITEMS[h.a].def||0);if(h.bd)v*=1+h.bd.v;return v;}
function hMag(h){return lvStat(h,"mag")+(DATA.ITEMS[h.w].mag||0);}
function hSpd(h){return lvStat(h,"spd");}
function skillsFor(h){var d=DATA.HEROES[h.id],r=[];for(var l in d.learn)if(+l<=h.lv)r=r.concat(d.learn[l]);return r;}
function mkHero(id,lv){var d=DATA.HEROES[id],h={id:id,lv:lv,xp:0,w:d.w,a:d.a,hp:1,mp:1,poison:0,buff:null};h.hp=maxHp(h);h.mp=maxMp(h);return h;}
function hname(h){return DATA.HEROES[h.id].n;}
function giveItem(id,n){G.inv[id]=(G.inv[id]||0)+(n||1);}
function itemCount(id){return G.inv[id]||0;}
function takeItem(id){if(G.inv[id]){G.inv[id]--;if(G.inv[id]<=0)delete G.inv[id];}}
function newGame(){G={v:1,map:"village",x:14,y:10,dir:0,gold:30,steps:0,time:0,ret:null,F:{},inv:{potion:3},party:[mkHero("mawuli",1)],noenc:6};F=G.F;}
function healAll(){for(var i=0;i<G.party.length;i++){var h=G.party[i];h.hp=maxHp(h);h.mp=maxMp(h);h.poison=0;h.buff=null;h.bd=null;}}
function useOnHero(id,h){var it=DATA.ITEMS[id],ok=false;if(it.heal&&h.hp>0&&h.hp<maxHp(h)){h.hp=Math.min(maxHp(h),h.hp+it.heal);ok=true;}
 if(it.mp&&h.mp<maxMp(h)){h.mp=Math.min(maxMp(h),h.mp+it.mp);ok=true;}if(it.cure&&h.poison){h.poison=0;ok=true;}return ok;}
/* ---------- sauvegarde ---------- */
function slotKey(s){return "br_slot"+s;}
function saveSlot(s){try{G.at=Date.now();G.time=Math.round(G.time);localStorage.setItem(slotKey(s),JSON.stringify(G));return true;}catch(e){return false;}}
function readSlot(s){try{var j=localStorage.getItem(slotKey(s));return j?JSON.parse(j):null;}catch(e){return null;}}
function loadSlot(s){var d=readSlot(s);if(!d)return false;G=d;F=G.F;return true;}
function autosave(){saveSlot("a");}
function anySave(){for(var i=0;i<4;i++){if(readSlot(i===0?"a":i))return true;}return false;}
function fmtTime(ms){var m=Math.floor(ms/60000);return Math.floor(m/60)+"h"+("0"+(m%60)).slice(-2);}
/* ---------- transitions ---------- */
function fadeTo(cb,col){fade={t:0,ph:0,cb:cb,col:col||"#000"};}
function fadeUpd(dt){if(!fade)return;fade.t+=dt;if(fade.ph===0&&fade.t>=220){fade.ph=1;fade.t=0;var c=fade.cb;if(c)c();}else if(fade.ph===1&&fade.t>=220)fade=null;}
function fadeDraw(){if(!fade)return;var a=fade.ph===0?fade.t/220:1-fade.t/220;cx.fillStyle=fade.col;cx.globalAlpha=Math.max(0,Math.min(1,a));cx.fillRect(0,0,W,H);cx.globalAlpha=1;}
function setMode(m){mode=m;}
/* ---------- carte ---------- */
function mapOf(id){return DATA.MAPS[id];}
function isInterior(id){return !!(DATA.MAPS[id]&&DATA.MAPS[id].interior);}
function gateOpen(){var q=MAP.gateReq;if(!q)return !!F.lever;for(var i=0;i<q.length;i++)if(!F[q[i]])return false;return true;}
function leverAt(x,y){var l=MAP.levers||[];for(var i=0;i<l.length;i++)if(l[i].x===x&&l[i].y===y)return l[i];return null;}
function pedLit(){return !!F[MAP.pedFlag||"ember1"];}
function enterMap(id,x,y,dir){G.map=id;MAP=mapOf(id);hero.x=G.x=x;hero.y=G.y=y;hero.px=x*T;hero.py=y*T;hero.dir=G.dir=dir;hero.mv=null;
 fol=[];for(var fi=1;fi<G.party.length;fi++)fol.push({id:G.party[fi].id,x:x,y:y,px:x*T,py:y*T,dir:dir,mv:null});
 AUD.play(MAP.music);banner={t:0,s:MAP.name};if(!isInterior(id))autosave();}
function npcAt(x,y){var n=MAP.npcs;for(var i=0;i<n.length;i++)if(n[i].x===x&&n[i].y===y&&!(n[i].hide&&n[i].hide(F)))return n[i];return null;}
function chestAt(x,y){var c=MAP.chests;for(var i=0;i<c.length;i++)if(c[i].x===x&&c[i].y===y)return c[i];return null;}
function solidAt(x,y){var t=MAP.t;if(y<0||x<0||y>=t.length||x>=t[0].length)return true;var c=t[y][x];
 if(c==="g")return !gateOpen();if("#wrTXYOZSkhzWxFe~APv".indexOf(c)>=0)return true;return !!npcAt(x,y);}
function tileCh(x,y){var c=MAP.t[y][x];if(c==="g"&&gateOpen())return MAP.floorCh||"c";if(c==="X"&&F["c_"+MAP.id+x+"_"+y])return "O";if(c==="Y"&&F["c_"+MAP.id+x+"_"+y])return "Z";if(c==="e"&&pedLit())return "S";if(c==="e"&&MAP.id==="foyer")return "e";return c;}
/* ---------- dialogues ---------- */
function say(list,cb){dlg={list:list.slice(),cb:cb,n:"",full:"",lines:[],pos:0,done:true,ch:null,sel:0};dlgNext();}
function dlgNext(){var d=dlg;if(!d)return;
 while(d.list.length){var it=d.list.shift();
  if(it.fn){var r=it.fn();if(r&&r.length)d.list=r.concat(d.list);continue;}
  if(it.act){var l=ACTS[it.act]?ACTS[it.act]():null;if(l&&l.length)d.list=l.concat(d.list);if(dlg!==d)return;continue;}
  if(it.choice){d.ch=it.choice;d.sel=0;d.n=it.n||"";d.full=it.t||"";d.lines=wrap(d.full,276);d.pos=d.full.length;d.done=true;return;}
  d.ch=null;d.n=it.n||"";d.full=it.t;d.lines=wrap(d.full,276);d.pos=0;d.done=false;return;}
 var cb=d.cb;dlg=null;if(cb)cb();}
function dlgUpd(dt){var d=dlg;if(!d||d.done)return;d.pos+=dt*0.05;if(d.pos>=d.full.length){d.pos=d.full.length;d.done=true;}}
function dlgKey(b){var d=dlg;if(!d)return;
 if(d.ch){if(b==="up"||b==="down"){d.sel=(d.sel+1)%d.ch.length;AUD.sfx("move");}else if(b==="a"){AUD.sfx("ok");var c=d.ch[d.sel];d.ch=null;var r=c[1]?c[1]():null;if(r&&r.length)d.list=r.concat(d.list);if(dlg===d)dlgNext();}else if(b==="b"){AUD.sfx("cancel");d.sel=d.ch.length-1;}return;}
 if(b==="a"||b==="b"){if(!d.done){d.pos=d.full.length;d.done=true;}else{AUD.sfx("move");dlgNext();}}}
function dlgDraw(){var d=dlg;if(!d)return;var y=H-58;panel(8,y,304,52);
 if(d.n){cx.fillStyle="#2a2f6a";cx.fillRect(14,y-8,Math.max(40,d.n.length*5+14),12);cx.strokeStyle="#e8d9a8";cx.strokeRect(14.5,y-7.5,Math.max(40,d.n.length*5+14)-1,11);txt(d.n,20,y-6,"#ffd24a");}
 var shown=d.full.substr(0,Math.floor(d.pos)),ls=wrap(shown,276);
 if(d.pos>=d.full.length)ls=d.lines;
 for(var i=0;i<Math.min(ls.length,4);i++)txt(ls[i],16,y+8+i*10,"#fff");
 if(d.ch){var c=d.ch,w=0;for(var k=0;k<c.length;k++)w=Math.max(w,c[k][0].length*5+22);var bx=312-w-4,by=y-c.length*12-6;panel(bx,by,w,c.length*12+6);
  for(var j=0;j<c.length;j++){if(j===d.sel)txt("▶",bx+6,by+5+j*12,"#ffd24a");txt(c[j][0],bx+16,by+5+j*12,"#fff");}}
 else if(d.done&&((gtime/300)|0)%2===0)txt("▼",296,y+40,"#ffd24a");}
/* ---------- actions scénarisées ---------- */
var ACTS={
 elderIntro:function(){return [{n:"Nana Adjo",t:"Mawuli… le foyer d'Atsu s'est éteint cette nuit, pour la première fois depuis mille ans."},
  {n:"Nana Adjo",t:"Le Grand Feu qui nous protège s'est brisé en trois Braises, dispersées aux quatre vents."},
  {n:"Nana Adjo",t:"La plus proche dort dans la Grotte des Racines, à l'est de la forêt de Kpoli. Va la chercher."},
  {n:"Nana Adjo",t:"Sena, la chasseuse, t'attend à l'orée de la forêt. Ne t'aventure pas seul dans la grotte."},
  {n:"Nana Adjo",t:"Prends ceci. Et passe voir Mama Akou avant de partir : un guerrier bien équipé revient toujours."},
  {fn:function(){F.met_elder=1;giveItem("potion",2);G.gold+=50;AUD.sfx("chest");return [{n:"",t:"Vous recevez 2 Potions d'herbes et 50 pièces."}];}}];},
 senaJoin:function(){return [{n:"Sena",t:"Tu en as mis du temps, Mawuli. Nana Adjo m'a tout expliqué."},
  {n:"Mawuli",t:"Tu viens avec moi ? La grotte est dangereuse."},
  {n:"Sena",t:"Mon arc connaît cette forêt mieux que toi. Allons-y, avant que la nuit tombe."},
  {fn:function(){F.sena_joined=1;var h=mkHero("sena",Math.max(2,G.party[0].lv));G.party.push(h);addFollower("sena");AUD.sfx("lvl");return [{n:"",t:"Sena rejoint l'équipe !"}];}}];},
 startCalebasse:function(){return [{fn:function(){F.q_cal=1;}}];},
 giveCalebasse:function(){return [{fn:function(){F.calebasse_back=1;takeItem("calebasse");giveItem("amulette",1);AUD.sfx("chest");return [{n:"",t:"Vous recevez l'Amulette d'Yao !"}];}}];},
 shop:function(){return [{n:"Mama Akou",t:"Ayé ! Bienvenue chez Mama Akou, mon petit. Regarde, choisis, ne casse rien."},{fn:function(){openShop();}}];},
 inn:function(){return [{n:"Gérant",t:"Une nuit au Baobab ? 10 pièces, et vous repartez comme neufs."},
  {choice:[["Se reposer (10 po)",function(){if(G.gold<10){AUD.sfx("error");return [{n:"Gérant",t:"Il vous manque quelques pièces…"}];}
    G.gold-=10;return [{fn:function(){fadeTo(function(){healAll();autosave();AUD.sfx("heal");},"#000");}},{n:"",t:"Vous dormez à poings fermés. Santé et énergie restaurées. (Partie sauvegardée)"}];}],["Non merci",function(){return [{n:"Gérant",t:"À bientôt !"}];}]],t:"Se reposer ?"}];},
 bossRoot:function(){return [{n:"",t:"Un grondement monte du sol. Les racines de la grotte se tordent et se dressent…"},
  {n:"Gardien-Racine",t:"Qui ose troubler le sommeil de la Braise ?"},{n:"Mawuli",t:"Nous venons chercher ce qui appartient à Atsu !"},
  {fn:function(){F.boss1_started=1;startBattle(["root"],{boss:true,bg:"boss",after:"bossWon"});}}];},
 bossWon:function(){return [{n:"",t:"Le Gardien s'effondre en poussière de bois. Au centre de la salle, la Braise s'élève, chaude et vivante."},
  {fn:function(){F.boss1=1;F.ember1=1;giveItem("braise1",1);AUD.sfx("ember");AUD.play("victory");return [{n:"",t:"Vous obtenez la Première Braise !"}];}},
  {n:"Sena",t:"Elle est tiède… comme un cœur. Rentrons vite à Atsu."},{n:"Mawuli",t:"Oui. Le village doit la voir."},
  {fn:function(){AUD.play("cave");}}];},
 elder2:function(){return [{n:"Nana Adjo",t:"Mawuli, Sena… la flamme d'Atsu est faible, mais elle vit. Une deuxième Braise est tombée dans les Collines de Cendre."},
  {n:"Nana Adjo",t:"Suivez le sentier qui monte, au nord-est de la forêt de Kpoli. Un village y résiste encore : Dzogbe."},
  {n:"Nana Adjo",t:"Et cherchez Kofi, le griot. Lui seul sait faire parler la porte du Temple des Cendres."},
  {fn:function(){F.ch2start=1;giveItem("forte",2);giveItem("eau",2);G.gold+=120;AUD.sfx("chest");return [{n:"",t:"Vous recevez 2 Herbes fortes, 2 Calebasses d'eau et 120 pièces."}];}}];},
 shop2:function(){return [{n:"Tonton Selom",t:"Dzogbe est petit, mais mon étal est riche. Regardez, touchez, payez !"},{fn:function(){openShop("shop2");}}];},
 inn2:function(){return [{n:"Maman Dédé",t:"Un lit chaud pour 20 pièces. La cendre ne passe pas mes murs !"},
  {choice:[["Se reposer (20 po)",function(){if(G.gold<20){AUD.sfx("error");return [{n:"Maman Dédé",t:"Revenez quand vous aurez de quoi, mes enfants."}];}
    G.gold-=20;return [{fn:function(){fadeTo(function(){healAll();autosave();AUD.sfx("heal");},"#000");}},{n:"",t:"Une nuit paisible. Santé et énergie restaurées. (Partie sauvegardée)"}];}],["Non merci",function(){return [{n:"Maman Dédé",t:"À bientôt !"}];}]],t:"Se reposer ?"}];},
 alphaFight:function(){return [{n:"Kofi",t:"Ne restez pas là ! Ce chacal alpha garde le sentier du temple, et je suis coincé derrière ses crocs !"},
  {n:"",t:"Un énorme chacal gris, les flancs noircis de cendre, se retourne vers vous en grondant…"},
  {fn:function(){startBattle(["alpha"],{boss:true,bg:"hills",after:"alphaWon"});}}];},
 alphaWon:function(){return [{n:"",t:"Le chacal alpha s'enfuit dans les cendres en gémissant."},
  {n:"Kofi",t:"Merci, étrangers ! Je suis Kofi, griot de Dzogbe. J'étais parti chanter devant le temple quand ces bêtes m'ont encerclé."},
  {n:"Kofi",t:"Le Temple des Cendres abrite une Braise, je le sens dans mes os. Je connais le chant qui ouvre sa porte. Laissez-moi vous suivre !"},
  {n:"Mawuli",t:"Un griot nous sera précieux. Bienvenue, Kofi."},
  {fn:function(){F.alpha1=1;F.kofi=1;var h=mkHero("kofi",Math.max(3,G.party[0].lv-1));G.party.push(h);addFollower("kofi");AUD.sfx("lvl");return [{n:"",t:"Kofi rejoint l'équipe !"}];}}];},
 boss2:function(){return [{n:"",t:"La salle s'assombrit. Les braises des torches se couchent, comme écrasées par une main invisible."},
  {n:"Ombre de Cendre",t:"Je suis ce qui reste quand le feu meurt. Pourquoi réveiller le silence ?"},
  {n:"Kofi",t:"Elle se nourrit de nos peurs. Chantons plus fort qu'elle !"},
  {fn:function(){F.boss2_started=1;startBattle(["shade"],{boss:true,bg:"boss2",after:"boss2Won"});}}];},
 boss2Won:function(){return [{n:"",t:"L'Ombre se dissout en fumée grise. Au centre de la salle, une braise rouge pulse, plus vive que la première."},
  {fn:function(){F.boss2=1;F.ember2=1;F.end2=1;giveItem("braise2",1);AUD.sfx("ember");AUD.play("victory");return [{n:"",t:"Vous obtenez la Deuxième Braise !"}];}},
  {n:"Kofi",t:"Je vais composer un chant pour elle. Mais d'abord, rentrons à Atsu."},
  {fn:function(){fadeTo(function(){setMode(endMode(2));AUD.play("title");},"#000");}}];},
 elder3:function(){return [{n:"Nana Adjo",t:"Deux Braises brûlent… la troisième dort sous le Fleuve des Ancêtres, à l'est de Dzogbe."},
  {n:"Nana Adjo",t:"Le passeur Tété vous fera traverser, s'il retrouve sa pagaie. Un caïman l'a emportée vers le sud, dit-on."},
  {n:"Nana Adjo",t:"Au-delà du fleuve, le village de Mawu-Sika vous accueillera. Le sanctuaire des Ancêtres est au nord de la rive est."},
  {fn:function(){F.ch3start=1;giveItem("onguent",1);giveItem("elixir",2);G.gold+=200;AUD.sfx("chest");return [{n:"",t:"Vous recevez 1 Onguent, 2 Élixirs de baobab et 200 pièces."}];}}];},
 elder4:function(){return [{n:"Nana Adjo",t:"Trois Braises… Mawuli, tu portes maintenant le feu de tout un peuple."},
  {n:"Nana Adjo",t:"Le Grand Foyer est au sommet de la montagne, au nord-ouest d'Atsu. C'est là que le Roi de Cendre, premier gardien du feu, attend."},
  {n:"Nana Adjo",t:"Autrefois il a perdu espoir, et son feu s'est changé en cendre. Rendez-lui sa flamme… ou éteignez-le pour toujours."},
  {fn:function(){F.ch4start=1;giveItem("onguent",3);giveItem("elixirmax",2);G.gold+=300;AUD.sfx("chest");return [{n:"",t:"Vous recevez 3 Onguents, 2 Élixirs sacrés et 300 pièces."}];}}];},
 shop3:function(){return [{n:"Mama Sika",t:"Le fleuve m'apporte des merveilles. Tout est de première qualité !"},{fn:function(){openShop("shop3");}}];},
 inn3:function(){return [{n:"Pêcheur",t:"Un lit au bord de l'eau, 30 pièces. Le clapotis vous berce."},
  {choice:[["Se reposer (30 po)",function(){if(G.gold<30){AUD.sfx("error");return [{n:"Pêcheur",t:"Revenez avec quelques pièces de plus."}];}
    G.gold-=30;return [{fn:function(){fadeTo(function(){healAll();autosave();AUD.sfx("heal");},"#000");}},{n:"",t:"Le fleuve vous berce. Santé et énergie restaurées. (Partie sauvegardée)"}];}],["Non merci",function(){return [{n:"Pêcheur",t:"À bientôt !"}];}]],t:"Se reposer ?"}];},
 ferry:function(){if(!F.pagaie)return [{n:"Passeur Tété",t:"Plus de pagaie, plus de passage ! Un caïman l'a emportée dans le marais, au sud du chemin."}];
  return [{n:"Passeur Tété",t:"Ma pagaie ! Montez, je vous passe de l'autre côté."},{fn:function(){var west=hero.x<23;fadeTo(function(){enterMap("river",west?28:17,13,west?3:2);},"#102040");}}];},
 crocFight:function(){return [{n:"",t:"L'eau du marais se met à bouillonner. Un énorme caïman, la pagaie du passeur entre les crocs, se dresse devant vous !"},
  {fn:function(){startBattle(["croc"],{boss:true,bg:"river",after:"crocWon"});}}];},
 crocWon:function(){return [{n:"",t:"Le caïman lâche la pagaie et s'enfuit dans la vase."},{fn:function(){F.croc1=1;F.pagaie=1;giveItem("pagaie",1);AUD.sfx("chest");return [{n:"",t:"Vous récupérez la Pagaie du Passeur !"}];}}];},
 boss3:function(){return [{n:"",t:"L'eau du sanctuaire se soulève en colonnes. Une silhouette liquide, couronnée de lueurs, se forme devant vous."},
  {n:"Esprit du Fleuve",t:"Vous cherchez la Braise ? Elle est le cœur de mon lit. Je la garde depuis mille crues."},
  {n:"Kofi",t:"Les ancêtres nous regardent. Chantons pour eux !"},
  {fn:function(){F.boss3_started=1;startBattle(["riverboss"],{boss:true,bg:"river",after:"boss3Won"});}}];},
 boss3Won:function(){return [{n:"",t:"L'Esprit se défait en pluie douce. Sur le piédestal, une braise bleutée-rouge palpite, tiède comme un galet au soleil."},
  {fn:function(){F.boss3=1;F.ember3=1;giveItem("braise3",1);AUD.sfx("ember");AUD.play("victory");return [{n:"",t:"Vous obtenez la Troisième Braise !"}];}},
  {n:"Sena",t:"Trois Braises. Il ne reste plus qu'à les porter au Grand Foyer."},
  {fn:function(){F.end3=1;fadeTo(function(){setMode(endMode(3));AUD.play("title");},"#000");}}];},
 finalBoss:function(){return [{n:"",t:"Au centre du Grand Foyer, un trône de cendre. Les trois Braises s'élèvent d'elles-mêmes de votre sac et flottent dans l'air."},
  {n:"Roi de Cendre",t:"Vous osez rapporter le feu ici ? J'ai veillé mille ans. Mon peuple m'a oublié, alors j'ai oublié la chaleur."},
  {n:"Mawuli",t:"Nous ne vous avons pas oublié. Atsu, Dzogbe, Mawu-Sika… tous vous attendent."},
  {n:"Roi de Cendre",t:"Des mots. Prouvez-le !"},
  {fn:function(){F.final_started=1;startBattle(["king"],{boss:true,bg:"boss2",after:"finalWon"});}}];},
 finalWon:function(){return [{n:"",t:"Le Roi de Cendre vacille. Les trois Braises se posent sur son trône, et la cendre se met à rougeoyer."},
  {n:"Roi de Cendre",t:"Cette chaleur… je m'en souviens. Pardonnez-moi, mes enfants."},
  {n:"Kofi",t:"Nous chanterons votre nom, premier gardien. Désormais le feu n'est plus seul."},
  {n:"",t:"Le Grand Foyer s'embrase d'une lumière dorée. Dans toutes les vallées, les foyers se rallument."},
  {fn:function(){F.end4=1;AUD.sfx("ember");fadeTo(function(){setMode(endMode(4));AUD.play("title");},"#fff");}}];},
 ending1:function(){return [{n:"Nana Adjo",t:"Tu l'as ! La Première Braise… Pose-la sur le foyer, Mawuli."},
  {n:"",t:"Mawuli dépose la Braise sur les pierres froides. Une flamme timide s'éveille, puis s'élève."},
  {n:"Nana Adjo",t:"Atsu est sauvé pour cette nuit. Mais deux Braises dorment encore, plus loin, au-delà des collines."},
  {n:"Nana Adjo",t:"Votre voyage ne fait que commencer."},
  {fn:function(){F.end1=1;fadeTo(function(){setMode(endMode(1));AUD.play("title");},"#000");}}];}
};
/* ---------- monde ---------- */
function startWorld(){setMode(worldMode);}
function interact(){var fx=hero.x+DX[hero.dir],fy=hero.y+DY[hero.dir];
 var n=npcAt(fx,fy);if(!n&&MAP.t[fy]&&MAP.t[fy][fx]==="k"){n=npcAt(fx+DX[hero.dir],fy+DY[hero.dir]);}
 if(n){n.dir=OPP[hero.dir];AUD.sfx("ok");say(n.say(F));return;}
 var c=chestAt(fx,fy);if(c){if(F["c_"+MAP.id+fx+"_"+fy]){say([{n:"",t:"Le coffre est vide."}]);return;}openChest(c,fx,fy);return;}
 var s=MAP.signs.filter(function(q){return q.x===fx&&q.y===fy;})[0];if(s){AUD.sfx("ok");say(s.t.map(function(t){return {n:"",t:t};}));return;}
 var ch=MAP.t[fy]&&MAP.t[fy][fx];
 if(ch==="L"){var lv=leverAt(fx,fy);if(lv){var was=gateOpen();F[lv.flag]=F[lv.flag]?0:1;AUD.sfx("lever");var now=gateOpen(),multi=MAP.levers.length>1,cnt=MAP.levers.filter(function(q){return F[q.flag];}).length;say([{n:"",t:now?"Un grondement sourd… la grille s'ouvre au nord !":multi?(F[lv.flag]?"Le levier s'enclenche. ("+cnt+"/"+MAP.levers.length+")":"Le levier revient en place. ("+cnt+"/"+MAP.levers.length+")"):"Le levier revient en place. La grille se referme."}]);}return;}
 if(ch==="S"&&MAP.altar&&MAP.altar.x===fx&&MAP.altar.y===fy){say([{n:"",t:F.ember1?"L'autel du foyer brille doucement. Vous vous recueillez."+" Vos forces reviennent.":"L'autel du foyer est froid. Vous vous recueillez un instant. Vos forces reviennent."},{fn:function(){healAll();autosave();AUD.sfx("heal");}}]);return;}
 if(ch==="h"){say([{n:"",t:"Un lit simple. Ce n'est pas le moment de dormir."}]);return;}}
function openChest(c,x,y){F["c_"+MAP.id+x+"_"+y]=1;AUD.sfx("chest");var ls=[];
 if(c.gold){G.gold+=c.gold;ls.push({n:"",t:"Vous trouvez "+c.gold+" pièces !"});}
 if(c.item){giveItem(c.item,c.n||1);if(c.flag)F[c.flag]=1;var it=DATA.ITEMS[c.item];ls.push({n:"",t:"Vous trouvez : "+it.n+((c.n||1)>1?" x"+c.n:"")+" !"});if(c.item==="calebasse")ls.push({n:"",t:"Elle porte le nom « Yao » gravé. Papa Yao la cherche sûrement."});}
 say(ls);}
function heldDir(){var order=[lastDir,"down","up","left","right"],m={down:0,up:1,left:2,right:3};for(var i=0;i<order.length;i++){var k=order[i];if(k&&held[k])return m[k];}return null;}
function tryMove(d){hero.dir=G.dir=d;var nx=hero.x+DX[d],ny=hero.y+DY[d];if(solidAt(nx,ny))return;
 var pos=[{x:hero.x,y:hero.y}];for(var k=0;k<fol.length;k++)pos.push({x:fol[k].x,y:fol[k].y});
 for(var k2=0;k2<fol.length;k2++){var f=fol[k2],t=pos[k2];if(f.x!==t.x||f.y!==t.y){f.mv={fx:f.x,fy:f.y,tx:t.x,ty:t.y,t:0};f.dir=t.x>f.x?3:t.x<f.x?2:t.y>f.y?0:1;}}
 hero.mv={fx:hero.x,fy:hero.y,tx:nx,ty:ny,t:0};}
function stepDone(){var m=hero.mv;hero.x=G.x=m.tx;hero.y=G.y=m.ty;hero.px=hero.x*T;hero.py=hero.y*T;hero.mv=null;hero.fr++;G.steps++;
 for(var fk=0;fk<fol.length;fk++){var ff0=fol[fk];if(ff0.mv){ff0.x=ff0.mv.tx;ff0.y=ff0.mv.ty;ff0.px=ff0.x*T;ff0.py=ff0.y*T;ff0.mv=null;}}
 for(var i=0;i<MAP.warps.length;i++){var w=MAP.warps[i];if(w.x===hero.x&&w.y===hero.y){doWarp(w);return;}}
 var ev=MAP.events||[];for(var j=0;j<ev.length;j++){var e=ev[j];if(F[e.flag])continue;var hit=e.rect?(hero.x>=e.rect.x&&hero.x<e.rect.x+e.rect.w&&hero.y>=e.rect.y&&hero.y<e.rect.y+e.rect.h):(e.x===hero.x&&e.y===hero.y);if(hit){held.up=held.down=held.left=held.right=0;say([{act:e.act}]);return;}}
 var en=MAP.enc;if(en){var ch=MAP.t[hero.y][hero.x];if(en.tiles.indexOf(ch)>=0){var sk=en.skipRect;if(sk&&hero.x>=sk.x&&hero.x<sk.x+sk.w&&hero.y>=sk.y&&hero.y<sk.y+sk.h)return;
  if(G.noenc>0){G.noenc--;return;}if(Math.random()<en.rate){var gs=DATA.FORMS[en.groups];G.noenc=5;held.up=held.down=held.left=held.right=0;startBattle(gs[(Math.random()*gs.length)|0],{bg:en.groups});}}}}
function doWarp(w){held.up=held.down=held.left=held.right=0;var cur=G.map;
 if(cur==="village"&&w.to==="forest"&&!F.met_elder){say([{n:"Garde",t:"Halte ! Nana Adjo veut te voir avant que tu ne partes. Sa maison est la première à gauche."},{fn:function(){G.x=hero.x-1;hero.x=G.x;hero.px=hero.x*T;}}]);AUD.sfx("error");return;}
 if(w.need&&!F[w.need]){AUD.sfx("error");say([{n:"",t:w.needMsg||"Le passage est bloqué."},{fn:function(){G.x=hero.x-DX[hero.dir];G.y=hero.y-DY[hero.dir];hero.x=G.x;hero.y=G.y;hero.px=hero.x*T;hero.py=hero.y*T;}}]);return;}
 AUD.sfx("door");fadeTo(function(){var tm,tx,ty,td=w.dir;if(w.back){tm=G.ret.map;tx=G.ret.x;ty=G.ret.y;td=0;}else{tm=w.to;tx=w.tx;ty=w.ty;if(isInterior(tm))G.ret={map:cur,x:w.x,y:w.y+1};}enterMap(tm,tx,ty,td);});}
function worldUpd(dt){if(banner){banner.t+=dt;if(banner.t>2200)banner=null;}
 if(fade)return;if(dlg){dlgUpd(dt);return;}
 if(hero.mv){hero.mv.t+=dt;var k=Math.min(1,hero.mv.t/DUR),m=hero.mv;hero.px=(m.fx+(m.tx-m.fx)*k)*T;hero.py=(m.fy+(m.ty-m.fy)*k)*T;
  for(var fj=0;fj<fol.length;fj++){var fo=fol[fj];if(fo.mv){fo.mv.t+=dt;var q=Math.min(1,fo.mv.t/DUR),n=fo.mv;fo.px=(n.fx+(n.tx-n.fx)*q)*T;fo.py=(n.fy+(n.ty-n.fy)*q)*T;}}
  if(hero.mv.t>=DUR)stepDone();return;}
 var d=heldDir();if(d!==null)tryMove(d);}
function worldKey(b){if(fade||hero.mv&&false)return;if(dlg){dlgKey(b);return;}if(hero.mv)return;if(b==="a")interact();else if(b==="b"){AUD.sfx("ok");openMenu();}}
function camPos(){var mw=MAP.t[0].length*T,mh=MAP.t.length*T,cxp=hero.px+8-W/2,cyp=hero.py+8-H/2;
 cxp=mw<=W?-(W-mw)/2:Math.max(0,Math.min(mw-W,cxp));cyp=mh<=H?-(H-mh)/2:Math.max(0,Math.min(mh-H,cyp));return [Math.round(cxp),Math.round(cyp)];}
function drawWorld(){cx.fillStyle="#000";cx.fillRect(0,0,W,H);var c=camPos(),ox=c[0],oy=c[1],t=MAP.t,f=((gtime/280)|0)%2;
 var x0=Math.max(0,Math.floor(ox/T)),x1=Math.min(t[0].length-1,Math.floor((ox+W)/T)),y0=Math.max(0,Math.floor(oy/T)),y1=Math.min(t.length-1,Math.floor((oy+H)/T));
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var ch=tileCh(x,y),v=(x*7+y*13)%3,lvv=ch==="L"?leverAt(x,y):null,ff=ch==="L"?((lvv?F[lvv.flag]:F.lever)?1:0):f;cx.drawImage(GFX.tile(ch,v,ff),x*T-ox,y*T-oy);}
 var objs=[];
 for(var i=0;i<MAP.npcs.length;i++){var n=MAP.npcs[i];if(n.hide&&n.hide(F))continue;objs.push({y:n.y*T,p:n.pal,d:n.dir,fr:0,x:n.x*T,yy:n.y*T});}
 for(var fm=0;fm<fol.length;fm++){var fo2=fol[fm];objs.push({y:fo2.py,p:DATA.HEROES[fo2.id].pal,d:fo2.dir,fr:fo2.mv?((gtime/120)|0):0,x:fo2.px,yy:fo2.py});}
 objs.push({y:hero.py+.1,p:DATA.PAL.hero,d:hero.dir,fr:hero.mv?((gtime/110)|0):0,x:hero.px,yy:hero.py});
 objs.sort(function(a,b){return a.y-b.y;});
 for(var j=0;j<objs.length;j++){var o=objs[j];cx.drawImage(GFX.charSprite(o.p,o.d,o.fr),Math.round(o.x-ox),Math.round(o.yy-oy-4));}
 if(MAP.id==="cave"){var g=cx.createRadialGradient(hero.px-ox+8,hero.py-oy+8,28,hero.px-ox+8,hero.py-oy+8,120);g.addColorStop(0,"rgba(0,0,12,0)");g.addColorStop(1,"rgba(0,0,12,.62)");cx.fillStyle=g;cx.fillRect(0,0,W,H);}
 if(banner){var a=banner.t<300?banner.t/300:banner.t>1900?(2200-banner.t)/300:1;cx.globalAlpha=Math.max(0,a);panel(100,8,120,16,.85);txt(banner.s,160,12,"#ffd24a","center");cx.globalAlpha=1;}}
var worldMode={upd:worldUpd,key:worldKey,draw:function(){drawWorld();dlgDraw();}};
/* ---------- entrées ---------- */
var KEYS={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",z:"up",s:"down",a:"left",q:"left",d:"right",Enter:"a"," ":"a",e:"a",j:"a",Escape:"b",Backspace:"b",x:"b",k:"b",Shift:"b"};
function press(b){if(window.AUD)AUD.resume();if(held.hasOwnProperty(b)){held[b]=1;lastDir=b;}if(mode&&mode.key)mode.key(b);}
function release(b){if(held.hasOwnProperty(b))held[b]=0;}
window.addEventListener("keydown",function(e){var k=KEYS[e.key]||KEYS[(e.key||"").toLowerCase()];if(!k)return;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].indexOf(e.key)>=0)e.preventDefault();if(e.repeat){if(k==="up"||k==="down"||k==="left"||k==="right"){if(mode&&mode.rep)mode.key(k);}return;}press(k);});
window.addEventListener("keyup",function(e){var k=KEYS[e.key]||KEYS[(e.key||"").toLowerCase()];if(k)release(k);});
window.addEventListener("blur",function(){held.up=held.down=held.left=held.right=0;});
(function(){var btns=document.querySelectorAll("[data-b]");btns.forEach(function(el){var b=el.getAttribute("data-b");
 el.addEventListener("pointerdown",function(e){e.preventDefault();el.classList.add("on");try{el.setPointerCapture(e.pointerId);}catch(x){}press(b);});
 var up=function(e){e.preventDefault();el.classList.remove("on");release(b);};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);el.addEventListener("contextmenu",function(e){e.preventDefault();});});})();
document.addEventListener("touchmove",function(e){e.preventDefault();},{passive:false});
/* ---------- boucle ---------- */
var last=0;
function loop(ts){var dt=Math.min(50,ts-last||16);last=ts;gtime+=dt;if(G&&mode&&(mode===worldMode||mode.counts))G.time+=dt;
 fadeUpd(dt);if(mode&&mode.upd)mode.upd(dt);
 cx.save();if(shake>0){cx.translate((Math.random()*4-2)|0,(Math.random()*4-2)|0);shake-=dt;}
 if(mode&&mode.draw)mode.draw();cx.restore();fadeDraw();requestAnimationFrame(loop);}
