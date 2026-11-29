/* ===== Données du jeu : cartes, ennemis, objets, compétences, dialogues ===== */
var DATA=(function(){
function grid(w,h,ch){var a=[];for(var y=0;y<h;y++){var r=[];for(var x=0;x<w;x++)r.push(ch);a.push(r);}return a;}
function R(a,x,y,w,h,ch){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)if(a[j]&&a[j][i]!==undefined)a[j][i]=ch;}
function P(a,x,y,ch){if(a[y]&&a[y][x]!==undefined)a[y][x]=ch;}
function house(a,x,y,w,d){R(a,x,y,w,2,"r");R(a,x,y+2,w,1,"w");P(a,x+d,y+2,"d");}
function rnd(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function border(a,ch){var h=a.length,w=a[0].length;R(a,0,0,w,1,ch);R(a,0,h-1,w,1,ch);R(a,0,0,1,h,ch);R(a,w-1,0,1,h,ch);}
var PAL={
 hero:{skin:"#8d5a3b",hair:"#15110e",body:"#c0562a",leg:"#3b2a1a",acc:"#f2c14e"},
 sena:{skin:"#7a4a30",hair:"#2a1c12",body:"#3f8a4a",leg:"#5a3a22",acc:"#e8d9a8"},
 elder:{skin:"#6e4a34",hair:"#e6e6e6",body:"#6a3d8f",leg:"#3a2a4a",acc:"#f2c14e"},
 shop:{skin:"#8a5a3c",hair:"#1b1b1b",body:"#d9a21b",leg:"#4a3a2a",acc:"#fff3cf"},
 inn:{skin:"#7a4e34",hair:"#3a2a1a",body:"#2f7fc4",leg:"#4a3a2a",acc:"#fff"},
 kid:{skin:"#8d5a3b",hair:"#15110e",body:"#e0e0e0",leg:"#4a6aa8"},
 farmer:{skin:"#7a4e34",hair:"#8a8a8a",body:"#8a6a3a",leg:"#4a3a2a",hat:"#d9c070"},
 guard:{skin:"#6e4a34",hair:"#15110e",body:"#8a2a2a",leg:"#3a3a3a",acc:"#c0c0c0",hat:"#7a7a7a"},
 kofi:{skin:"#6e4a30",hair:"#15110e",body:"#e8b830",leg:"#5a2a6a",acc:"#c0392b",hat:"#c0392b"},
 elder2:{skin:"#7a4e34",hair:"#d8d8d8",body:"#2f6f6a",leg:"#3a2a2a",acc:"#f2c14e"},
 man2:{skin:"#6e4a34",hair:"#222",body:"#9a4a2a",leg:"#3a3a4a",acc:"#d9a21b"},
 woman:{skin:"#8a5a3c",hair:"#15110e",body:"#b04a8a",leg:"#4a3a2a",acc:"#f2c14e"}
};
/* ---------- objets ---------- */
var ITEMS={
 potion:{n:"Potion d'herbes",d:"Rend 30 PV",k:"use",heal:30,price:20},
 forte:{n:"Herbe forte",d:"Rend 80 PV",k:"use",heal:80,price:65},
 eau:{n:"Calebasse d'eau",d:"Rend 12 PM",k:"use",mp:12,price:40},
 antidote:{n:"Antidote",d:"Soigne le poison",k:"use",cure:true,price:15},
 lance1:{n:"Lance de fer",d:"ATQ +4",k:"weapon",who:"mawuli",atk:4,price:120},
 lance0:{n:"Lance de bois",d:"ATQ +0",k:"weapon",who:"mawuli",atk:0},
 arc0:{n:"Arc court",d:"ATQ +0",k:"weapon",who:"sena",atk:0},
 arc1:{n:"Arc de bois noir",d:"ATQ +4",k:"weapon",who:"sena",atk:4,price:120},
 pagne0:{n:"Pagne tissé",d:"DEF +0",k:"armor",who:"all",def:0},
 tunique:{n:"Tunique renforcée",d:"DEF +3",k:"armor",who:"all",def:3,price:90},
 amulette:{n:"Amulette d'Yao",d:"PV max +15",k:"armor",who:"all",def:1,hp:15},
 lance2:{n:"Lance des collines",d:"ATQ +9",k:"weapon",who:"mawuli",atk:9,price:260},
 arc2:{n:"Arc d'ébène",d:"ATQ +9",k:"weapon",who:"sena",atk:9,price:260},
 baton0:{n:"Bâton de griot",d:"MAG +0",k:"weapon",who:"kofi",atk:1,mag:0},
 baton1:{n:"Bâton de baobab",d:"MAG +5",k:"weapon",who:"kofi",atk:2,mag:5,price:180},
 baton2:{n:"Bâton d'éclat",d:"MAG +10",k:"weapon",who:"kofi",atk:3,mag:10,price:300},
 tunique2:{n:"Cuirasse de cuir",d:"DEF +6",k:"armor",who:"all",def:6,price:230},
 lance3:{n:"Lance du Foyer",d:"ATQ +15",k:"weapon",who:"mawuli",atk:15,price:520},
 arc3:{n:"Arc des Ancêtres",d:"ATQ +15",k:"weapon",who:"sena",atk:15,price:520},
 baton3:{n:"Bâton des Ancêtres",d:"MAG +17",k:"weapon",who:"kofi",atk:4,mag:17,price:540},
 tunique3:{n:"Armure d'écailles",d:"DEF +10",k:"armor",who:"all",def:10,price:480},
 onguent:{n:"Onguent des Ancêtres",d:"Rend 200 PV",k:"use",heal:200,price:140},
 elixirmax:{n:"Élixir sacré",d:"Rend 60 PM",k:"use",mp:60,price:200},
 pagaie:{n:"Pagaie du Passeur",d:"Appartient à Tété",k:"key"},
 braise3:{n:"Troisième Braise",d:"La braise des Ancêtres",k:"key"},
 elixir:{n:"Élixir de baobab",d:"Rend 30 PM",k:"use",mp:30,price:110},
 braise2:{n:"Deuxième Braise",d:"Une braise née des cendres",k:"key"},
 braise1:{n:"Première Braise",d:"Une braise du Grand Feu",k:"key"},
 calebasse:{n:"Calebasse de Papa Yao",d:"Gravée au nom d'Yao",k:"key"}
};
/* ---------- compétences ---------- */
var SKILLS={
 estoc:{n:"Estoc",mp:3,t:"enemy",pow:1.7,d:"Coup de lance puissant"},
 cri:{n:"Cri de guerre",mp:4,t:"allies",buff:{atk:.3,turns:3},d:"ATQ du groupe +30 %"},
 tourb:{n:"Tourbillon",mp:6,t:"enemies",pow:1.1,d:"Frappe tous les ennemis"},
 tir2:{n:"Tir double",mp:3,t:"enemy",pow:.85,hits:2,d:"Deux flèches"},
 herbes:{n:"Herbes",mp:4,t:"ally",heal:22,magic:2,d:"Soigne un allié"},
 toxique:{n:"Flèche toxique",mp:4,t:"enemy",pow:1.0,poison:1,d:"Empoisonne la cible"},
 coup:{n:"Coup du Foyer",mp:12,t:"enemy",pow:3.4,d:"Frappe du gardien du foyer"},
 ancetre:{n:"Flèche d'Ancêtre",mp:12,t:"enemy",pow:3.2,d:"Flèche guidée par les esprits"},
 meteore:{n:"Pluie de météores",mp:14,t:"enemies",pow:2.0,mag:true,d:"Météores sur tous les ennemis"},
 hymne:{n:"Hymne des Ancêtres",mp:16,t:"allies",heal:40,magic:2.2,d:"Soigne fortement le groupe"},
 brasier:{n:"Lance ardente",mp:8,t:"enemy",pow:2.6,d:"Estoc enflammé"},
 pluie:{n:"Pluie de flèches",mp:9,t:"enemies",pow:1.0,d:"Frappe tous les ennemis"},
 foudre:{n:"Foudre",mp:4,t:"enemy",pow:2.1,mag:true,d:"Éclair du griot (MAG)"},
 tempete:{n:"Tempête",mp:9,t:"enemies",pow:1.3,mag:true,d:"Orage sur tous les ennemis"},
 chant:{n:"Chant d'espoir",mp:7,t:"allies",heal:14,magic:1.7,d:"Soigne tout le groupe"},
 rempart:{n:"Rempart",mp:6,t:"allies",buffDef:.35,turns:3,d:"DEF du groupe +35 %"},
 soin2:{n:"Cercle d'herbes",mp:8,t:"allies",heal:16,magic:1.5,d:"Soigne tout le groupe"}
};
/* ---------- héros ---------- */
var HEROES={
 mawuli:{n:"Mawuli",cls:"Gardien du foyer",pal:PAL.hero,base:{hp:44,mp:8,atk:9,def:4,mag:3,spd:6},grow:{hp:9,mp:2,atk:2,def:1.3,mag:.6,spd:.8},learn:{1:["estoc"],3:["cri"],5:["tourb"],8:["brasier"],11:["coup"]},w:"lance0",a:"pagne0"},
 kofi:{n:"Kofi",cls:"Griot",pal:PAL.kofi,base:{hp:36,mp:20,atk:6,def:3,mag:11,spd:7},grow:{hp:7,mp:3.5,atk:1.1,def:.8,mag:2.2,spd:.9},learn:{1:["foudre"],2:["chant"],4:["rempart"],7:["tempete"],11:["meteore"],14:["hymne"]},w:"baton0",a:"pagne0"},
 sena:{n:"Sena",cls:"Chasseuse",pal:PAL.sena,base:{hp:34,mp:14,atk:8,def:3,mag:7,spd:8},grow:{hp:7,mp:3,atk:1.6,def:.9,mag:1.6,spd:1},learn:{1:["tir2"],2:["herbes"],4:["toxique"],6:["soin2"],9:["pluie"],12:["ancetre"]},w:"arc0",a:"pagne0"}
};
function xpFor(l){return Math.round(8*Math.pow(l,1.5));}
/* ---------- ennemis ---------- */
var ENEMIES={
 rat:{n:"Rat des cendres",kind:"rat",hp:14,atk:6,def:1,spd:5,xp:6,g:4,drop:["potion",.08]},
 snake:{n:"Serpent vert",kind:"snake",hp:19,atk:7,def:2,spd:6,xp:8,g:6,poison:.35,drop:["antidote",.12]},
 hyena:{n:"Hyène maigre",kind:"hyena",hp:30,atk:10,def:3,spd:7,xp:13,g:9,drop:["potion",.12]},
 mush:{n:"Champignon toxique",kind:"mush",hp:22,atk:6,def:2,spd:3,xp:10,g:7,poison:.5,drop:["antidote",.15]},
 bat:{n:"Chauve-souris de cendre",kind:"bat",hp:17,atk:9,def:1,spd:11,xp:10,g:6,drop:["potion",.08]},
 wisp:{n:"Esprit errant",kind:"wisp",hp:28,atk:12,def:2,spd:8,xp:16,g:12,magic:true,drop:["eau",.12]},
 golem:{n:"Golem de racines",kind:"golem",hp:64,atk:14,def:6,spd:3,xp:28,g:22,drop:["potion",.3]},
 jackal:{n:"Chacal de cendre",kind:"hyena",hp:48,atk:15,def:4,spd:9,xp:28,g:14,drop:["potion",.1]},
 vulture:{n:"Vautour de braise",kind:"bat",hp:36,atk:16,def:3,spd:12,xp:26,g:13,drop:["potion",.1]},
 spore:{n:"Spore ardente",kind:"mush",hp:40,atk:12,def:3,spd:3,xp:26,g:12,poison:.5,drop:["antidote",.2]},
 ashwisp:{n:"Esprit de cendre",kind:"wisp",hp:50,atk:19,def:4,spd:9,xp:36,g:18,magic:true,drop:["eau",.15]},
 sentinel:{n:"Sentinelle de pierre",kind:"golem",hp:110,atk:21,def:9,spd:3,xp:62,g:34,drop:["forte",.2]},
 alpha:{n:"Chacal alpha",kind:"hyena",boss:true,ai:"alpha",hp:210,atk:19,def:5,spd:10,xp:100,g:90,sc:1.9},
 shade:{n:"Ombre de Cendre",kind:"shade",boss:true,ai:"shade",hp:720,atk:27,def:10,spd:8,xp:420,g:320,sc:1.7},
 piranha:{n:"Poisson-lame",kind:"bat",hp:62,atk:30,def:5,spd:13,xp:42,g:24,drop:["potion",.1]},
 spirit:{n:"Esprit des eaux",kind:"wisp",hp:90,atk:36,def:6,spd:9,xp:56,g:28,magic:true,drop:["eau",.15]},
 crab:{n:"Crabe cuirassé",kind:"golem",hp:170,atk:34,def:16,spd:3,xp:70,g:38,drop:["forte",.2]},
 hyena2:{n:"Hyène spectrale",kind:"hyena",hp:110,atk:36,def:7,spd:10,xp:50,g:30,drop:["forte",.1]},
 mold:{n:"Moisissure du fleuve",kind:"mush",hp:95,atk:28,def:4,spd:3,xp:44,g:22,poison:.5,drop:["antidote",.25]},
 croc:{n:"Caïman du fleuve",kind:"snake",boss:true,ai:"alpha",hp:420,atk:33,def:9,spd:8,xp:200,g:160,sc:2.4},
 riverboss:{n:"Esprit du Fleuve",kind:"wisp",boss:true,ai:"river",hp:1300,atk:42,def:13,spd:9,xp:700,g:500,sc:3.2},
 lavagolem:{n:"Golem de lave",kind:"golem",hp:260,atk:44,def:18,spd:3,xp:100,g:60,drop:["onguent",.15]},
 phoenix:{n:"Phénix noir",kind:"bat",hp:150,atk:46,def:9,spd:14,xp:90,g:50,drop:["forte",.15]},
 flame:{n:"Flamme errante",kind:"wisp",hp:170,atk:48,def:9,spd:9,xp:100,g:55,magic:true,drop:["elixirmax",.1]},
 emberhound:{n:"Hyène de braise",kind:"hyena",hp:200,atk:45,def:11,spd:10,xp:95,g:55,drop:["onguent",.1]},
 king:{n:"Roi de Cendre",kind:"shade",boss:true,ai:"king",hp:1500,atk:50,def:15,spd:9,xp:1500,g:2000,sc:1.75},
 root:{n:"Gardien-Racine",kind:"root",boss:true,hp:260,atk:15,def:5,spd:5,xp:140,g:160}
};
var FORMS={forest:[["rat"],["rat","rat"],["snake"],["hyena"],["mush","rat"],["snake","rat"],["bat","bat"]],hills:[["jackal"],["jackal","vulture"],["vulture","vulture"],["spore","jackal"],["ashwisp"],["jackal","jackal"]],temple:[["ashwisp","vulture"],["sentinel"],["ashwisp","ashwisp"],["jackal","sentinel"],["spore","ashwisp"],["vulture","vulture","jackal"]],river:[["piranha","piranha"],["spirit"],["crab"],["hyena2","piranha"],["mold","spirit"],["piranha","piranha","spirit"]],sanct:[["spirit","spirit"],["crab","piranha"],["crab","crab"],["spirit","hyena2"],["mold","mold","piranha"]],mount:[["lavagolem"],["phoenix","phoenix"],["flame","flame"],["emberhound","phoenix"],["lavagolem","flame"],["emberhound","emberhound"]],cave:[["bat","bat"],["wisp"],["bat","wisp"],["golem"],["mush","mush"],["wisp","bat"]]};
/* ---------- cartes ---------- */
var MAPS={};
/* VILLAGE */
(function(){var a=grid(30,22,"."),r=rnd(7);
 border(a,"#");
 for(var i=0;i<26;i++){var x=1+((r()*28)|0),y=1+((r()*20)|0);if(a[y][x]===".")a[y][x]=r()<.5?"f":".";}
 house(a,3,3,6,2);house(a,12,3,6,2);house(a,21,3,6,2);
 R(a,5,6,1,5,"p");R(a,14,6,1,5,"p");R(a,23,6,1,5,"p");R(a,1,11,29,2,"p");
 R(a,3,14,6,4,"~");R(a,2,18,8,1,"f");
 P(a,15,15,"S");R(a,14,14,3,1,"s");R(a,14,16,3,1,"s");R(a,14,15,1,1,"s");R(a,16,15,1,1,"s");
 P(a,27,10,"T");P(a,10,10,"T");
 R(a,19,14,3,1,"z");
 for(var t=0;t<14;t++){var tx=11+((r()*17)|0),ty=14+((r()*6)|0);if(a[ty][tx]==="."&&!(tx>=13&&tx<=17&&ty>=13&&ty<=17))a[ty][tx]="#";}
 for(var u=2;u<9;u+=2)P(a,u,1+((r()*2)|0)*0,"#");
 a[11][29]="p";a[12][29]="p";R(a,1,0,2,11,"p");
 MAPS.village={id:"village",name:"Atsu",t:a,music:"village",
  warps:[{x:5,y:5,to:"elder",tx:5,ty:6,dir:1},{x:14,y:5,to:"shop",tx:5,ty:6,dir:1},{x:23,y:5,to:"inn",tx:5,ty:6,dir:1},{x:29,y:11,to:"forest",tx:1,ty:13,dir:3},{x:29,y:12,to:"forest",tx:1,ty:13,dir:3},{x:1,y:0,to:"mount",tx:5,ty:31,dir:1,need:"ch4start",needMsg:"La route de la montagne est coupée par des rochers fumants. Parlez d'abord à Nana Adjo."},{x:2,y:0,to:"mount",tx:5,ty:31,dir:1,need:"ch4start",needMsg:"La route de la montagne est coupée par des rochers fumants. Parlez d'abord à Nana Adjo."}],
  signs:[{x:27,y:10,t:["Forêt de Kpoli →","« Ne quittez pas le sentier après la tombée de la nuit. »"]},{x:10,y:10,t:["Place d'Atsu.","Maison de Nana Adjo à gauche, boutique au centre, auberge à droite."]}],
  altar:{x:15,y:15},
  npcs:[
   {id:"kid",x:7,y:13,pal:PAL.kid,dir:2,say:function(F){return F.ember1?[{n:"Enfant",t:"Tu as rapporté une Braise ?! Tu es un vrai héros !"}]:[{n:"Enfant",t:"On dit que les braises dorment dans des grottes. Moi, j'ai trop peur."},{n:"Enfant",t:"Si tu trouves la calebasse de Papa Yao, dis-lui que je n'y suis pour rien !"}];}},
   {id:"farmer",x:18,y:9,pal:PAL.farmer,dir:3,say:function(F){return F.calebasse&&!F.calebasse_back?[{n:"Papa Yao",t:"Ma calebasse ! Gravée à mon nom ! Où l'as-tu trouvée ?"},{n:"Papa Yao",t:"Prends cette amulette en remerciement. Elle protégeait mon père."},{act:"giveCalebasse"}]:F.calebasse_back?[{n:"Papa Yao",t:"Que les ancêtres te protègent, petit."}]:[{n:"Papa Yao",t:"J'ai perdu ma calebasse en cueillant des herbes dans la forêt."},{n:"Papa Yao",t:"Elle est gravée à mon nom. Si tu la vois, rapporte-la-moi !"},{act:"startCalebasse"}];}},
   {id:"woman",x:24,y:14,pal:PAL.woman,dir:0,say:function(F){return F.ember1?[{n:"Villageoise",t:"Le feu du foyer est revenu ! Je sens déjà sa chaleur."}]:[{n:"Villageoise",t:"Depuis que le foyer s'est éteint, les nuits sont glaciales."},{n:"Villageoise",t:"Repose-toi à l'auberge avant de partir. Dix pièces, ça vaut le coup."}];}},
   {id:"guard",x:28,y:10,pal:PAL.guard,dir:2,say:function(F){return F.met_elder?[{n:"Garde",t:"Nana Adjo m'a prévenu. Le chemin est ouvert. Reviens vivant."}]:[{n:"Garde",t:"Halte ! Personne ne quitte le village sans l'accord de Nana Adjo."}];},block:function(F){return !F.met_elder;}}
  ],
  chests:[{x:20,y:15,id:"v1",item:"potion",n:2}],
  enc:null};
 a[15][20]="X";})();
/* INTÉRIEURS */
function interior(id,name,npcs,extra){var a=grid(10,8,"=");R(a,0,0,10,1,"w");R(a,0,0,1,8,"w");R(a,9,0,1,8,"w");R(a,0,7,10,1,"w");a[7][5]="d";if(extra)extra(a);
 return {id:id,interior:true,name:name,t:a,music:"village",warps:[{x:5,y:7,to:"village",tx:null,ty:null,dir:0,back:true}],npcs:npcs,signs:[],chests:[],enc:null};}
MAPS.elder=interior("elder","Maison de Nana Adjo",[{id:"elder",x:5,y:3,pal:PAL.elder,dir:0,say:function(F){var e2=F.end2||F.ember2;return F.end4?[{n:"Nana Adjo",t:"Le Grand Foyer brûle de nouveau. Atsu, Dzogbe, Mawu-Sika… tout le pays a chaud, grâce à vous. Merci, mes enfants."}]:F.end3&&!F.ch4start?[{act:"elder4"}]:F.end3?[{n:"Nana Adjo",t:"La route du Grand Foyer part du nord-ouest d'Atsu, là où le chemin monte vers la montagne. Prenez des vivres."}]:e2&&!F.ch3start?[{act:"elder3"}]:e2&&F.ch3start&&!F.ember3?[{n:"Nana Adjo",t:"Le Fleuve des Ancêtres est à l'est de Dzogbe. Trouvez le passeur Tété : sans pagaie, il ne traversera pas."}]:F.end1&&!F.ch2start?[{act:"elder2"}]:F.end1&&F.ember2?[{n:"Nana Adjo",t:"Deux Braises brûlent de nouveau à Atsu. Reposez-vous : la troisième nous attend, bien plus loin."}]:F.end1?[{n:"Nana Adjo",t:"Les Collines de Cendre sont au nord-est de la forêt de Kpoli, par le sentier qui monte. Cherchez le griot Kofi."}]:F.ember1&&!F.end1?[{act:"ending1"}]:F.met_elder?[{n:"Nana Adjo",t:"La Grotte des Racines est à l'est, au bout du sentier de Kpoli."},{n:"Nana Adjo",t:"Sena t'attend à l'entrée de la forêt. Écoute-la : elle connaît chaque racine."}]:[{act:"elderIntro"}];}}],function(a){R(a,1,1,2,1,"h");R(a,7,1,2,1,"h");R(a,3,5,1,1,"k");R(a,6,5,1,1,"k");});
MAPS.shop=interior("shop","Boutique de Mama Akou",[{id:"shop",x:5,y:2,pal:PAL.shop,dir:0,say:function(F){return [{act:"shop"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,1,2,"k");R(a,8,1,1,2,"k");});
MAPS.inn=interior("inn","Auberge du Baobab",[{id:"inn",x:5,y:2,pal:PAL.inn,dir:0,say:function(F){return [{act:"inn"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,2,1,"h");R(a,7,1,2,1,"h");});
/* FORÊT DE KPOLI */
(function(){var W=40,H=26,a=grid(W,H,"."),r=rnd(21),res=grid(W,H,0);
 function reserve(x,y,w,h){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)if(res[j]&&res[j][i]!==undefined)res[j][i]=1;}
 reserve(0,11,40,4);reserve(10,5,1,7);reserve(20,3,1,9);reserve(30,15,1,6);reserve(4,15,1,6);reserve(34,8,1,4);reserve(36,1,2,11);
 R(a,0,12,40,3,"p");
 R(a,3,3,10,6,",");R(a,16,16,12,7,",");R(a,26,4,9,5,",");R(a,5,18,9,6,",");R(a,15,8,10,3,",");R(a,28,16,10,4,",");
 for(var i=0;i<W;i++){a[0][i]="#";a[H-1][i]="#";}for(var j=0;j<H;j++){a[j][0]="#";a[j][W-1]="#";}
 for(var n=0;n<150;n++){var x=1+((r()*(W-2))|0),y=1+((r()*(H-2))|0);if(!res[y][x]&&a[y][x]!=="p")a[y][x]="#";}
 R(a,0,12,2,3,"p");R(a,38,12,2,3,"c");R(a,0,11,1,1,"#");R(a,0,15,1,1,"#");
 P(a,10,5,"X");P(a,20,3,"X");P(a,30,20,"X");P(a,4,20,"X");P(a,34,8,"T");R(a,36,1,2,11,"p");R(a,36,0,2,1,"p");
 for(var q=0;q<6;q++)R(a,1+q*6,13,1,1,"p");
 MAPS.forest={id:"forest",name:"Forêt de Kpoli",t:a,music:"forest",
  warps:[{x:0,y:12,to:"village",tx:28,ty:11,dir:2},{x:0,y:13,to:"village",tx:28,ty:11,dir:2},{x:0,y:14,to:"village",tx:28,ty:12,dir:2},{x:39,y:12,to:"cave",tx:14,ty:25,dir:1},{x:39,y:13,to:"cave",tx:14,ty:25,dir:1},{x:39,y:14,to:"cave",tx:14,ty:25,dir:1},{x:36,y:0,to:"hills",tx:6,ty:30,dir:1,need:"end1",needMsg:"Le sentier du nord est obstrué par des éboulis fumants. Il faut d'abord rallumer le foyer d'Atsu."},{x:37,y:0,to:"hills",tx:6,ty:30,dir:1,need:"end1",needMsg:"Le sentier du nord est obstrué par des éboulis fumants. Il faut d'abord rallumer le foyer d'Atsu."}],
  signs:[{x:34,y:8,t:["« Grotte des Racines — Danger. »","Quelqu'un a griffonné dessous : « Le gardien déteste qu'on le réveille. »"]}],
  npcs:[],chests:[{x:10,y:5,id:"f1",item:"potion",n:2},{x:20,y:3,id:"f2",item:"calebasse",n:1,flag:"calebasse"},{x:30,y:20,id:"f3",gold:60},{x:4,y:20,id:"f4",item:"antidote",n:2}],
  enc:{rate:.075,tiles:",",groups:"forest"},events:[{x:2,y:13,flag:"sena_joined",act:"senaJoin"}]};})();
/* GROTTE DES RACINES */
(function(){var W=28,H=28,a=grid(W,H,"W");
 R(a,13,24,3,4,"c");R(a,8,17,13,7,"c");R(a,13,12,3,5,"c");R(a,6,8,17,4,"c");R(a,2,9,4,2,"c");R(a,23,9,4,2,"c");R(a,13,7,3,1,"g");R(a,13,4,3,3,"c");R(a,7,1,15,6,"c");
 R(a,13,26,3,2,"c");
 P(a,9,19,"x");P(a,19,19,"x");P(a,11,21,"x");P(a,17,21,"x");P(a,9,10,"x");P(a,19,10,"x");
 P(a,9,18,"Y");P(a,25,10,"Y");P(a,3,9,"L");
 P(a,12,17,"F");P(a,16,17,"F");P(a,12,2,"F");P(a,16,2,"F");P(a,8,2,"F");P(a,20,2,"F");
 P(a,14,2,"e");
 MAPS.cave={id:"cave",name:"Grotte des Racines",t:a,music:"cave",
  warps:[{x:13,y:27,to:"forest",tx:37,ty:13,dir:2},{x:14,y:27,to:"forest",tx:37,ty:13,dir:2},{x:15,y:27,to:"forest",tx:37,ty:13,dir:2}],
  signs:[],npcs:[],chests:[{x:9,y:18,id:"c1",item:"forte",n:1},{x:25,y:10,id:"c2",item:"lance1",n:1,gold:0}],
  enc:{rate:.07,tiles:"c",groups:"cave",skipRect:{x:7,y:1,w:15,h:6}},
  events:[{x:14,y:5,flag:"boss1_started",act:"bossRoot",rect:{x:7,y:4,w:15,h:1}}],
  levers:[{x:3,y:9,flag:"lever"}],gateReq:["lever"],pedestal:{x:14,y:2}};})();

/* ===== CHAPITRE 2 : COLLINES DE CENDRE ===== */
MAPS.shop2=interior("shop2","Boutique de Tonton Selom",[{id:"shop2",x:5,y:2,pal:PAL.man2,dir:0,say:function(F){return [{act:"shop2"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,1,2,"k");R(a,8,1,1,2,"k");});
MAPS.inn2=interior("inn2","Auberge de Dzogbe",[{id:"inn2",x:5,y:2,pal:PAL.woman,dir:0,say:function(F){return [{act:"inn2"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,2,1,"h");R(a,7,1,2,1,"h");});
/* VILLAGE DZOGBE */
(function(){var a=grid(26,20,"."),r=rnd(11);border(a,"#");
 for(var i=0;i<40;i++){var x=1+((r()*24)|0),y=1+((r()*18)|0);if(a[y][x]===".")a[y][x]=r()<.6?"a":".";}
 house(a,3,3,6,2);house(a,14,3,6,2);R(a,5,6,1,5,"p");R(a,16,6,1,5,"p");R(a,1,11,24,2,"p");a[11][0]="p";a[12][0]="p";a[11][25]="p";a[12][25]="p";
 P(a,13,15,"S");R(a,12,14,3,1,"s");R(a,12,16,3,1,"s");P(a,12,15,"s");P(a,14,15,"s");
 P(a,21,6,"A");P(a,22,8,"A");P(a,8,14,"A");P(a,6,16,"A");P(a,20,15,"z");P(a,21,15,"z");P(a,10,10,"T");
 MAPS.dz={id:"dz",name:"Dzogbe",t:a,music:"village",
  warps:[{x:5,y:5,to:"shop2",tx:5,ty:6,dir:1},{x:16,y:5,to:"inn2",tx:5,ty:6,dir:1},{x:0,y:11,to:"hills",tx:42,ty:13,dir:2},{x:0,y:12,to:"hills",tx:42,ty:14,dir:2},{x:25,y:11,to:"river",tx:1,ty:13,dir:3,need:"ch3start",needMsg:"Le sentier de l'est est fermé. Il faut d'abord que Nana Adjo vous donne la direction à suivre."},{x:25,y:12,to:"river",tx:1,ty:14,dir:3,need:"ch3start",needMsg:"Le sentier de l'est est fermé. Il faut d'abord que Nana Adjo vous donne la direction à suivre."}],
  signs:[{x:10,y:10,t:["Dzogbe — « Le village qui refuse de s'éteindre »","Boutique à gauche, auberge à droite."]}],altar:{x:13,y:15},
  npcs:[
   {id:"komla",x:11,y:8,pal:PAL.elder2,dir:3,say:function(F){return F.kofi?[{n:"Papa Komla",t:"Kofi est avec vous ? Les ancêtres soient loués. Le Temple des Cendres s'ouvre à qui sait chanter… et allume trois leviers."}]:[{n:"Papa Komla",t:"Les cendres tombent chaque jour plus épaisses. Kofi, notre griot, est parti vers le temple et n'est jamais revenu."},{n:"Papa Komla",t:"Un chacal énorme rôde sur le sentier du nord. Prenez garde."}];}},
   {id:"dzw",x:20,y:13,pal:PAL.woman,dir:2,say:function(F){return [{n:"Villageoise",t:F.ember2?"La cendre cesse de tomber ! Vous avez réussi !":"Mon mari est parti chercher du bois ce matin. Les vautours de braise sont nombreux, ces temps-ci."}];}},
   {id:"dzk",x:8,y:12,pal:PAL.kid,dir:0,say:function(F){return [{n:"Enfant",t:"Kofi chante si bien que même les chacals s'arrêtent pour l'écouter ! Enfin… presque."}];}}],
  chests:[{x:23,y:16,id:"d1",item:"elixir",n:1},{x:3,y:16,id:"d2",gold:70}],enc:null};
 a[16][23]="X";a[16][3]="X";})();
/* COLLINES DE CENDRE */
(function(){var W=44,H=32,a=grid(W,H,"a"),r=rnd(33),res=grid(W,H,0);
 function resv(x,y,w,h){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)if(res[j]&&res[j][i]!==undefined)res[j][i]=1;}
 resv(5,24,18,2);resv(5,24,2,8);resv(21,3,2,23);resv(21,13,23,2);resv(13,20,1,5);resv(30,8,1,6);resv(14,18,7,1);resv(36,15,1,8);resv(12,5,9,1);resv(18,6,9,6);resv(18,0,9,4);
 for(var i=0;i<W;i++){a[0][i]="A";a[H-1][i]="A";}for(var j=0;j<H;j++){a[j][0]="A";a[j][W-1]="A";}
 for(var n=0;n<190;n++){var x=1+((r()*(W-2))|0),y=1+((r()*(H-2))|0);if(!res[y][x])a[y][x]="A";}
 R(a,5,24,18,2,"p");R(a,5,24,2,8,"p");R(a,21,3,2,23,"p");R(a,21,13,23,2,"p");
 R(a,18,0,9,3,"W");P(a,22,2,"d");
 P(a,13,20,"Y");P(a,30,8,"Y");P(a,14,18,"Y");P(a,36,22,"Y");P(a,12,5,"Y");P(a,8,26,"T");
 for(var q=0;q<5;q++){var yy=[20,8,18,22,5][q],xx=[13,30,14,36,12][q];a[yy][xx]="X";}
 MAPS.hills={id:"hills",name:"Collines de Cendre",t:a,music:"forest",
  warps:[{x:5,y:31,to:"forest",tx:36,ty:1,dir:0},{x:6,y:31,to:"forest",tx:37,ty:1,dir:0},{x:43,y:13,to:"dz",tx:1,ty:11,dir:3},{x:43,y:14,to:"dz",tx:1,ty:12,dir:3},
   {x:22,y:2,to:"temple",tx:14,ty:26,dir:1,need:"kofi",needMsg:"La porte de pierre est scellée par un chant ancien. Il vous faudrait un griot pour la faire parler…"}],
  signs:[{x:8,y:26,t:["Collines de Cendre.","« Village de Dzogbe : à l'est. Temple : au nord. Bêtes : partout. »"]}],
  npcs:[{id:"kofic",x:24,y:8,pal:PAL.kofi,dir:2,hide:function(F){return F.kofi;},say:function(F){return [{n:"Kofi",t:"Attention au chacal !"}];}}],
  chests:[{x:13,y:20,id:"h1",item:"forte",n:2},{x:30,y:8,id:"h2",gold:140},{x:14,y:18,id:"h3",item:"eau",n:2},{x:36,y:22,id:"h4",item:"baton1",n:1},{x:12,y:5,id:"h5",gold:120}],
  enc:{rate:.085,tiles:"a",groups:"hills"},events:[{x:0,y:0,flag:"alpha1",act:"alphaFight",rect:{x:20,y:9,w:4,h:1}}]};})();
/* TEMPLE DES CENDRES */
(function(){var a=grid(30,30,"W");
 R(a,12,22,6,6,"m");R(a,13,28,4,1,"m");R(a,14,16,2,6,"m");R(a,8,10,14,6,"m");R(a,1,11,6,4,"m");R(a,7,12,1,2,"m");R(a,23,11,6,4,"m");R(a,22,12,1,2,"m");
 R(a,1,19,6,5,"m");R(a,6,21,6,2,"m");R(a,18,21,5,2,"m");R(a,23,19,6,5,"m");
 R(a,13,9,3,1,"g");R(a,8,1,14,8,"m");
 P(a,2,11,"L");P(a,27,11,"L");P(a,27,19,"L");
 P(a,5,14,"Y");P(a,24,14,"Y");P(a,24,23,"Y");P(a,2,23,"Y");
 P(a,9,10,"P");P(a,20,10,"P");P(a,9,15,"P");P(a,20,15,"P");P(a,12,22,"P");P(a,17,22,"P");P(a,9,3,"P");P(a,20,3,"P");P(a,9,7,"P");P(a,20,7,"P");
 P(a,10,15,"F");P(a,19,15,"F");P(a,12,1,"F");P(a,17,1,"F");P(a,14,1,"e");
 MAPS.temple={id:"temple",name:"Temple des Cendres",t:a,music:"cave",
  warps:[{x:14,y:28,to:"hills",tx:22,ty:3,dir:0},{x:15,y:28,to:"hills",tx:22,ty:3,dir:0},{x:16,y:28,to:"hills",tx:22,ty:3,dir:0},{x:13,y:28,to:"hills",tx:22,ty:3,dir:0}],
  signs:[],npcs:[],chests:[{x:5,y:14,id:"t1",item:"tunique2",n:1},{x:24,y:14,id:"t2",item:"lance2",n:1},{x:24,y:23,id:"t3",item:"arc2",n:1},{x:2,y:23,id:"t4",item:"baton2",n:1}],
  enc:{rate:.075,tiles:"m",groups:"temple",skipRect:{x:8,y:1,w:14,h:8}},
  events:[{x:0,y:0,flag:"boss2_started",act:"boss2",rect:{x:8,y:4,w:14,h:1}}],
  pedFlag:"ember2",floorCh:"m",levers:[{x:2,y:11,flag:"lv1"},{x:27,y:11,flag:"lv2"},{x:27,y:19,flag:"lv3"}],gateReq:["lv1","lv2","lv3"],pedestal:{x:14,y:1}};})();

/* ===== CHAPITRE 3 : FLEUVE DES ANCÊTRES ===== */
MAPS.shop3=interior("shop3","Boutique de Mama Sika",[{id:"shop3",x:5,y:2,pal:PAL.woman,dir:0,say:function(F){return [{act:"shop3"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,1,2,"k");R(a,8,1,1,2,"k");});
MAPS.inn3=interior("inn3","Auberge du Pêcheur",[{id:"inn3",x:5,y:2,pal:PAL.man2,dir:0,say:function(F){return [{act:"inn3"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,2,1,"h");R(a,7,1,2,1,"h");});
(function(){var a=grid(28,20,"."),r=rnd(19);border(a,"#");
 for(var i=0;i<30;i++){var x=1+((r()*26)|0),y=1+((r()*18)|0);if(a[y][x]===".")a[y][x]=r()<.5?"f":",";}
 R(a,22,2,5,16,"~");house(a,4,3,6,2);house(a,14,3,6,2);R(a,6,6,1,5,"p");R(a,16,6,1,5,"p");R(a,1,11,21,2,"p");a[11][0]="p";a[12][0]="p";
 P(a,13,15,"S");R(a,12,14,3,1,"s");R(a,12,16,3,1,"s");P(a,12,15,"s");P(a,14,15,"s");P(a,10,10,"T");P(a,3,15,"#");P(a,4,17,"#");P(a,19,16,"#");
 MAPS.mw={id:"mw",name:"Mawu-Sika",t:a,music:"village",
  warps:[{x:6,y:5,to:"shop3",tx:5,ty:6,dir:1},{x:16,y:5,to:"inn3",tx:5,ty:6,dir:1},{x:0,y:11,to:"river",tx:46,ty:13,dir:2},{x:0,y:12,to:"river",tx:46,ty:14,dir:2}],
  signs:[{x:10,y:10,t:["Mawu-Sika — « Village sur l'eau, village des ancêtres »","Boutique à gauche, auberge à droite."]}],altar:{x:13,y:15},
  npcs:[
   {id:"ayele",x:9,y:9,pal:PAL.woman,dir:3,say:function(F){return F.ember3?[{n:"Maman Ayélé",t:"Le fleuve chante de nouveau. Les poissons sont revenus. Merci, mes enfants."}]:[{n:"Maman Ayélé",t:"Le fleuve est en colère depuis que la Braise s'est cachée dans le sanctuaire. Nos ancêtres dorment sous ses eaux."},{n:"Maman Ayélé",t:"Le sanctuaire est au nord de la rive est. On dit que trois leviers ouvrent le cœur du lieu."}];}},
   {id:"pech",x:18,y:13,pal:PAL.farmer,dir:2,say:function(F){return [{n:"Pêcheur",t:"Le passeur Tété est un vieux têtu, mais il connaît le fleuve comme sa paume."}];}},
   {id:"mwk",x:20,y:9,pal:PAL.kid,dir:2,say:function(F){return [{n:"Enfant",t:"Mon grand-père dit que les ancêtres nous regardent depuis l'eau. Moi je les salue tous les matins !"}];}}],
  chests:[{x:3,y:17,id:"w1",item:"onguent",n:1},{x:20,y:17,id:"w2",gold:150}],enc:null};
 a[17][3]="X";a[17][20]="X";})();
(function(){var W=48,H=28,a=grid(W,H,"."),r=rnd(57),res=grid(W,H,0);
 function resv(x,y,w,h){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)if(res[j]&&res[j][i]!==undefined)res[j][i]=1;}
 resv(0,13,48,2);resv(10,13,2,12);resv(6,7,1,6);resv(12,23,3,1);resv(5,20,5,1);resv(42,7,1,6);resv(31,15,1,8);resv(41,15,1,7);resv(8,18,6,7);resv(36,3,2,10);resv(33,0,8,3);resv(18,13,10,2);
 R(a,2,3,12,8,",");R(a,2,16,6,10,",");R(a,29,16,16,10,",");R(a,30,4,10,8,",");
 R(a,19,0,8,28,"~");
 for(var i=0;i<W;i++){a[0][i]="#";a[H-1][i]="#";}for(var j=0;j<H;j++){a[j][0]="#";a[j][W-1]="#";}
 for(var n=0;n<150;n++){var x=1+((r()*(W-2))|0),y=1+((r()*(H-2))|0);if(!res[y][x]&&a[y][x]!=="~")a[y][x]="#";}
 R(a,0,13,19,2,"p");R(a,27,13,21,2,"p");R(a,36,3,2,10,"p");R(a,10,13,2,12,"p");R(a,33,0,8,3,"W");P(a,36,2,"d");
 P(a,6,7,"X");P(a,14,23,"X");P(a,5,20,"X");P(a,42,7,"X");P(a,31,22,"X");P(a,41,21,"X");P(a,3,12,"T");
 MAPS.river={id:"river",name:"Fleuve des Ancêtres",t:a,music:"forest",
  warps:[{x:0,y:13,to:"dz",tx:24,ty:11,dir:2},{x:0,y:14,to:"dz",tx:24,ty:12,dir:2},{x:47,y:13,to:"mw",tx:1,ty:11,dir:3},{x:47,y:14,to:"mw",tx:1,ty:12,dir:3},{x:36,y:2,to:"sanct",tx:14,ty:26,dir:1}],
  signs:[{x:3,y:12,t:["Fleuve des Ancêtres.","« Passeur Tété : au gué. Sanctuaire : rive est, au nord. Caïmans : partout. »"]}],
  npcs:[{id:"ferryW",x:18,y:13,pal:PAL.farmer,dir:3,say:function(F){return [{act:"ferry"}];}},{id:"ferryE",x:27,y:13,pal:PAL.farmer,dir:2,say:function(F){return [{act:"ferry"}];}}],
  chests:[{x:6,y:7,id:"r1",item:"forte",n:3},{x:14,y:23,id:"r2",gold:200},{x:5,y:20,id:"r3",item:"elixir",n:2},{x:42,y:7,id:"r4",item:"onguent",n:1},{x:31,y:22,id:"r5",gold:260},{x:41,y:21,id:"r6",item:"elixirmax",n:1}],
  enc:{rate:.085,tiles:",",groups:"river"},events:[{x:0,y:0,flag:"croc1",act:"crocFight",rect:{x:10,y:21,w:2,h:1}}]};})();
(function(){var a=grid(30,30,"W");
 R(a,12,23,6,5,"m");R(a,13,28,4,1,"m");R(a,14,17,2,6,"m");R(a,6,11,18,6,"m");R(a,12,12,6,3,"~");
 R(a,1,12,4,4,"m");R(a,5,13,1,2,"m");R(a,25,12,4,4,"m");R(a,24,13,1,2,"m");R(a,20,19,9,6,"m");R(a,18,23,2,1,"m");
 R(a,13,10,3,1,"g");R(a,7,1,16,9,"m");R(a,8,2,2,6,"~");R(a,20,2,2,6,"~");
 P(a,2,12,"L");P(a,27,12,"L");P(a,27,19,"L");
 P(a,4,15,"Y");P(a,25,15,"Y");P(a,22,24,"Y");P(a,7,16,"Y");
 P(a,8,11,"P");P(a,21,11,"P");P(a,8,16,"P");P(a,21,16,"P");P(a,12,23,"P");P(a,17,23,"P");P(a,12,2,"P");P(a,17,2,"P");
 P(a,10,16,"F");P(a,19,16,"F");P(a,12,1,"F");P(a,17,1,"F");P(a,14,1,"e");
 MAPS.sanct={id:"sanct",name:"Sanctuaire des Ancêtres",t:a,music:"cave",
  warps:[{x:13,y:28,to:"river",tx:36,ty:3,dir:0},{x:14,y:28,to:"river",tx:36,ty:3,dir:0},{x:15,y:28,to:"river",tx:37,ty:3,dir:0},{x:16,y:28,to:"river",tx:37,ty:3,dir:0}],
  signs:[],npcs:[],chests:[{x:4,y:15,id:"s1",item:"tunique3",n:1},{x:25,y:15,id:"s2",item:"baton3",n:1},{x:22,y:24,id:"s3",item:"lance3",n:1},{x:7,y:16,id:"s4",item:"arc3",n:1}],
  enc:{rate:.075,tiles:"m",groups:"sanct",skipRect:{x:7,y:1,w:16,h:9}},
  events:[{x:0,y:0,flag:"boss3_started",act:"boss3",rect:{x:7,y:4,w:16,h:1}}],
  pedFlag:"ember3",floorCh:"m",levers:[{x:2,y:12,flag:"sv1"},{x:27,y:12,flag:"sv2"},{x:27,y:19,flag:"sv3"}],gateReq:["sv1","sv2","sv3"],pedestal:{x:14,y:1}};})();
(function(){var a=grid(40,34,"W");
 R(a,3,28,6,5,"c");R(a,4,33,3,1,"c");R(a,5,20,2,8,"c");R(a,3,12,10,8,"c");R(a,6,14,4,3,"v");R(a,13,15,10,2,"c");R(a,23,8,10,12,"c");R(a,27,3,2,5,"c");
 R(a,7,26,7,2,"c");R(a,14,25,8,5,"c");R(a,26,20,2,4,"c");R(a,24,24,8,5,"c");
 R(a,25,10,3,2,"v");R(a,30,14,2,3,"v");R(a,16,27,2,2,"v");R(a,27,26,2,2,"v");
 P(a,27,14,"S");P(a,5,13,"F");P(a,12,13,"F");P(a,24,9,"F");P(a,31,9,"F");P(a,27,2,"d");
 P(a,4,13,"Y");P(a,31,18,"Y");P(a,20,26,"Y");P(a,20,28,"Y");P(a,30,28,"Y");
 MAPS.mount={id:"mount",name:"Montagne du Grand Foyer",t:a,music:"cave",altar:{x:27,y:14},
  warps:[{x:4,y:33,to:"village",tx:2,ty:2,dir:0},{x:5,y:33,to:"village",tx:2,ty:2,dir:0},{x:6,y:33,to:"village",tx:2,ty:2,dir:0},{x:27,y:2,to:"foyer",tx:12,ty:18,dir:1}],
  signs:[],npcs:[],chests:[{x:4,y:13,id:"m1",item:"onguent",n:2},{x:31,y:18,id:"m2",item:"elixirmax",n:2},{x:20,y:26,id:"m3",item:"onguent",n:2},{x:20,y:28,id:"m4",gold:400},{x:30,y:28,id:"m5",item:"forte",n:3}],
  enc:{rate:.08,tiles:"c",groups:"mount"},events:[]};})();
(function(){var a=grid(24,22,"W");
 R(a,4,2,16,15,"m");R(a,11,17,2,3,"m");R(a,6,7,2,2,"v");R(a,16,7,2,2,"v");
 P(a,8,5,"e");P(a,12,3,"e");P(a,16,5,"e");P(a,5,3,"F");P(a,18,3,"F");P(a,5,10,"F");P(a,18,10,"F");P(a,4,2,"P");P(a,19,2,"P");P(a,4,16,"P");P(a,19,16,"P");P(a,9,15,"S");
 MAPS.foyer={id:"foyer",name:"Le Grand Foyer",t:a,music:"cave",altar:{x:9,y:15},
  warps:[{x:11,y:19,to:"mount",tx:27,ty:4,dir:0},{x:12,y:19,to:"mount",tx:28,ty:4,dir:0}],
  signs:[],npcs:[],chests:[],enc:null,pedFlag:"end4",
  events:[{x:0,y:0,flag:"final_started",act:"finalBoss",rect:{x:4,y:9,w:16,h:1}}]};})();
return {MAPS:MAPS,ITEMS:ITEMS,SKILLS:SKILLS,HEROES:HEROES,ENEMIES:ENEMIES,FORMS:FORMS,PAL:PAL,xpFor:xpFor};
})();
