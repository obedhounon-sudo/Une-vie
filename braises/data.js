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
 soin2:{n:"Cercle d'herbes",mp:8,t:"allies",heal:16,magic:1.5,d:"Soigne tout le groupe"}
};
/* ---------- héros ---------- */
var HEROES={
 mawuli:{n:"Mawuli",cls:"Gardien du foyer",pal:PAL.hero,base:{hp:44,mp:8,atk:9,def:4,mag:3,spd:6},grow:{hp:9,mp:2,atk:2,def:1.3,mag:.6,spd:.8},learn:{1:["estoc"],3:["cri"],5:["tourb"]},w:"lance0",a:"pagne0"},
 sena:{n:"Sena",cls:"Chasseuse",pal:PAL.sena,base:{hp:34,mp:14,atk:8,def:3,mag:7,spd:8},grow:{hp:7,mp:3,atk:1.6,def:.9,mag:1.6,spd:1},learn:{1:["tir2"],2:["herbes"],4:["toxique"],6:["soin2"]},w:"arc0",a:"pagne0"}
};
function xpFor(l){return Math.round(10*Math.pow(l,1.7));}
/* ---------- ennemis ---------- */
var ENEMIES={
 rat:{n:"Rat des cendres",kind:"rat",hp:14,atk:6,def:1,spd:5,xp:6,g:4,drop:["potion",.08]},
 snake:{n:"Serpent vert",kind:"snake",hp:19,atk:7,def:2,spd:6,xp:8,g:6,poison:.35,drop:["antidote",.12]},
 hyena:{n:"Hyène maigre",kind:"hyena",hp:30,atk:10,def:3,spd:7,xp:13,g:9,drop:["potion",.12]},
 mush:{n:"Champignon toxique",kind:"mush",hp:22,atk:6,def:2,spd:3,xp:10,g:7,poison:.5,drop:["antidote",.15]},
 bat:{n:"Chauve-souris de cendre",kind:"bat",hp:17,atk:9,def:1,spd:11,xp:10,g:6,drop:["potion",.08]},
 wisp:{n:"Esprit errant",kind:"wisp",hp:28,atk:12,def:2,spd:8,xp:16,g:12,magic:true,drop:["eau",.12]},
 golem:{n:"Golem de racines",kind:"golem",hp:64,atk:14,def:6,spd:3,xp:28,g:22,drop:["potion",.3]},
 root:{n:"Gardien-Racine",kind:"root",boss:true,hp:260,atk:15,def:5,spd:5,xp:140,g:160}
};
var FORMS={forest:[["rat"],["rat","rat"],["snake"],["hyena"],["mush","rat"],["snake","rat"],["bat","bat"]],cave:[["bat","bat"],["wisp"],["bat","wisp"],["golem"],["mush","mush"],["wisp","bat"]]};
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
 a[11][29]="p";a[12][29]="p";
 MAPS.village={id:"village",name:"Atsu",t:a,music:"village",
  warps:[{x:5,y:5,to:"elder",tx:5,ty:6,dir:1},{x:14,y:5,to:"shop",tx:5,ty:6,dir:1},{x:23,y:5,to:"inn",tx:5,ty:6,dir:1},{x:29,y:11,to:"forest",tx:1,ty:13,dir:3},{x:29,y:12,to:"forest",tx:1,ty:13,dir:3}],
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
 return {id:id,name:name,t:a,music:"village",warps:[{x:5,y:7,to:"village",tx:null,ty:null,dir:0,back:true}],npcs:npcs,signs:[],chests:[],enc:null};}
MAPS.elder=interior("elder","Maison de Nana Adjo",[{id:"elder",x:5,y:3,pal:PAL.elder,dir:0,say:function(F){return F.ember1&&!F.end1?[{act:"ending1"}]:F.met_elder?[{n:"Nana Adjo",t:"La Grotte des Racines est à l'est, au bout du sentier de Kpoli."},{n:"Nana Adjo",t:"Sena t'attend à l'entrée de la forêt. Écoute-la : elle connaît chaque racine."}]:[{act:"elderIntro"}];}}],function(a){R(a,1,1,2,1,"h");R(a,7,1,2,1,"h");R(a,3,5,1,1,"k");R(a,6,5,1,1,"k");});
MAPS.shop=interior("shop","Boutique de Mama Akou",[{id:"shop",x:5,y:2,pal:PAL.shop,dir:0,say:function(F){return [{act:"shop"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,1,2,"k");R(a,8,1,1,2,"k");});
MAPS.inn=interior("inn","Auberge du Baobab",[{id:"inn",x:5,y:2,pal:PAL.inn,dir:0,say:function(F){return [{act:"inn"}];}}],function(a){R(a,2,3,6,1,"k");R(a,1,1,2,1,"h");R(a,7,1,2,1,"h");});
/* FORÊT DE KPOLI */
(function(){var W=40,H=26,a=grid(W,H,"."),r=rnd(21),res=grid(W,H,0);
 function reserve(x,y,w,h){for(var j=y;j<y+h;j++)for(var i=x;i<x+w;i++)if(res[j]&&res[j][i]!==undefined)res[j][i]=1;}
 reserve(0,11,40,4);reserve(10,5,1,7);reserve(20,3,1,9);reserve(30,15,1,6);reserve(4,15,1,6);reserve(34,8,1,4);
 R(a,0,12,40,3,"p");
 R(a,3,3,10,6,",");R(a,16,16,12,7,",");R(a,26,4,9,5,",");R(a,5,18,9,6,",");R(a,15,8,10,3,",");R(a,28,16,10,4,",");
 for(var i=0;i<W;i++){a[0][i]="#";a[H-1][i]="#";}for(var j=0;j<H;j++){a[j][0]="#";a[j][W-1]="#";}
 for(var n=0;n<150;n++){var x=1+((r()*(W-2))|0),y=1+((r()*(H-2))|0);if(!res[y][x]&&a[y][x]!=="p")a[y][x]="#";}
 R(a,0,12,2,3,"p");R(a,38,12,2,3,"c");R(a,0,11,1,1,"#");R(a,0,15,1,1,"#");
 P(a,10,5,"X");P(a,20,3,"X");P(a,30,20,"X");P(a,4,20,"X");P(a,34,8,"T");
 for(var q=0;q<6;q++)R(a,1+q*6,13,1,1,"p");
 MAPS.forest={id:"forest",name:"Forêt de Kpoli",t:a,music:"forest",
  warps:[{x:0,y:12,to:"village",tx:28,ty:11,dir:2},{x:0,y:13,to:"village",tx:28,ty:11,dir:2},{x:0,y:14,to:"village",tx:28,ty:12,dir:2},{x:39,y:12,to:"cave",tx:14,ty:25,dir:1},{x:39,y:13,to:"cave",tx:14,ty:25,dir:1},{x:39,y:14,to:"cave",tx:14,ty:25,dir:1}],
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
  lever:{x:3,y:9,flag:"lever"},gate:{x:13,y:7,w:3,flag:"lever"},pedestal:{x:14,y:2}};})();
return {MAPS:MAPS,ITEMS:ITEMS,SKILLS:SKILLS,HEROES:HEROES,ENEMIES:ENEMIES,FORMS:FORMS,PAL:PAL,xpFor:xpFor};
})();
