/* ===== Interface : HUD, dialogues, menus, entrées ===== */
function $(id){return document.getElementById(id);}
var input={mx:0,my:0,kx:0,ky:0,camdx:0,camdy:0,atk:false,roll:false,use:false,lock:false,pot:false,bag:false},keys={};
var UIS={dlg:null,tab:"bag",station:"any",toastT:0,pr:"",mini:null,miniT:0,lastQ:""};
function setPrompt(t){if(t===UIS.pr)return;UIS.pr=t;var p=$("prompt");p.style.display=t?"block":"none";p.textContent=t||"";}
function toast(t,ms){var e=$("toast");e.textContent=t;e.style.opacity=1;clearTimeout(UIS.toastT);UIS.toastT=setTimeout(function(){e.style.opacity=0;},ms||2200);}
function floatText(x,y,z,t,c){if(!window.camera)return;var v=new THREE.Vector3(x,y,z).project(camera);if(v.z>1)return;var d=document.createElement("div");d.textContent=t;d.style.color=c||"#fff";d.style.left=((v.x+1)/2*innerWidth)+"px";d.style.top=((1-v.y)/2*innerHeight)+"px";$("floats").appendChild(d);setTimeout(function(){d.remove();},950);}
function hurtFlash(){var v=$("vig");v.style.opacity=1;setTimeout(function(){v.style.opacity=0;},180);}
function fadeScreen(cb,ms){var f=$("fade");f.style.opacity=1;setTimeout(function(){if(cb)cb();setTimeout(function(){f.style.opacity=0;},250);},ms||550);}
/* dialogue */
function openDialog(lines,done){UIS.dlg={l:lines.slice(),done:done,full:"",pos:0,fin:true,cur:null};S.mode="talk";$("dlg").style.display="block";dlgNext();}
function dlgNext(){var d=UIS.dlg;if(!d)return;
 while(d.l.length){var it=d.l.shift();if(it.fn){it.fn();continue;}d.cur=it;d.full=it.t;d.pos=0;d.fin=false;$("dn").textContent=it.n||"";$("dn").style.display=it.n?"block":"none";$("dt").textContent="";return;}
 $("dlg").style.display="none";var cb=d.done;UIS.dlg=null;if(S.mode==="talk")S.mode="play";if(cb)cb();}
function dlgAdvance(){var d=UIS.dlg;if(!d)return;if(!d.fin){d.pos=d.full.length;d.fin=true;$("dt").textContent=d.full;}else{sfx("ui");dlgNext();}}
function dlgTick(dt){var d=UIS.dlg;if(!d||d.fin)return;d.pos+=dt*55;var n=Math.floor(d.pos);if(n>=d.full.length){d.fin=true;n=d.full.length;}$("dt").textContent=d.full.substr(0,n);}
/* HUD */
function dirName(dx,dz){var a=Math.atan2(dx,-dz)*180/PI;if(a<0)a+=360;return["N","NE","E","SE","S","SO","O","NO"][Math.round(a/45)%8];}
function updateHUD(){$("hpf").style.width=(S.hp/S.hpMax*100)+"%";$("hpt").textContent=Math.ceil(S.hp)+" / "+S.hpMax;$("stf").style.width=(S.st/S.stMax*100)+"%";
 var h=Math.floor(S.time*24+6)%24,m=Math.floor((S.time*24*60)%60);$("clock").textContent="Jour "+S.day+" · "+("0"+h).slice(-2)+":"+("0"+m).slice(-2)+(isNight()?" 🌙":" ☀");
 var q=questInfo(),txt=q.txt;if(q.t){var d=Math.round(Math.hypot(q.t.x-PL.x,q.t.z-PL.z));txt+=" — "+d+" m "+dirName(q.t.x-PL.x,q.t.z-PL.z);}if(txt!==UIS.lastQ){UIS.lastQ=txt;$("quest").textContent=txt;}
 var tg=PL.lock&&!PL.lock.dead?PL.lock:(S.lastHit&&!S.lastHit.dead&&S.lastHitT>0?S.lastHit:null);var T=$("target");if(tg){T.style.display="block";$("tname").textContent=tg.name;$("tf").style.width=(tg.hp/tg.hpMax*100)+"%";}else T.style.display="none";}
function drawMini(dt){UIS.miniT-=dt;if(UIS.miniT>0)return;UIS.miniT=.12;var c=$("mini"),g=c.getContext("2d");if(!UIS.mini)UIS.mini=W3.mini;var N=160,vw=62;
 g.save();g.clearRect(0,0,104,104);g.beginPath();g.arc(52,52,52,0,TAU);g.clip();var sx=(PL.x/HALF+1)/2*N-vw/2,sz=(PL.z/HALF+1)/2*N-vw/2;g.imageSmoothingEnabled=false;g.drawImage(UIS.mini,sx,sz,vw,vw,0,0,104,104);
 var k=104/(vw*2*HALF/N);function pt(x,z){return[52+(x-PL.x)*k,52+(z-PL.z)*k];}
 var v=pt(0,0);g.fillStyle="#fff";g.fillRect(v[0]-3,v[1]-3,6,6);
 W3.shrines.forEach(function(s){var p=pt(s.site.x,s.site.z);g.fillStyle=s.state===2?"#aaa":"#"+("000000"+s.site.tint.toString(16)).slice(-6);g.beginPath();g.arc(p[0],p[1],s.state===2?3:5,0,TAU);g.fill();g.strokeStyle="#000";g.stroke();});
 var b=pt(SITES[6].x,SITES[6].z);g.fillStyle="#c0f";g.beginPath();g.arc(b[0],b[1],5,0,TAU);g.fill();
 W3.fires.forEach(function(f){if(f.village)return;var p=pt(f.x,f.z);g.fillStyle="#ffa21a";g.fillRect(p[0]-2,p[1]-2,4,4);});
 g.fillStyle="#ff3a2a";E.forEach(function(e){if(e.dead||!e.aggro)return;var p=pt(e.x,e.z);g.fillRect(p[0]-2,p[1]-2,4,4);});
 var ax=Math.sin(PL.yaw),az=Math.cos(PL.yaw);g.fillStyle="#ffd24a";g.beginPath();g.moveTo(52+ax*8,52+az*8);g.lineTo(52-ax*4-az*5,52-az*4+ax*5);g.lineTo(52-ax*4+az*5,52-az*4-ax*5);g.closePath();g.fill();g.restore();}
/* menus */
function openModal(tab,station){S.prevMode=S.mode;S.mode="menu";UIS.tab=tab||"bag";UIS.station=station||"any";$("modal").style.display="block";renderModal();}
function closeModal(){$("modal").style.display="none";if(S.mode==="menu")S.mode="play";}
function itemName(k){return{wood:"Bois",stone:"Pierre",herb:"Herbes",meat:"Viande crue",cooked:"Viande cuite",essence:"Essence d'esprit",potion:"Potion d'herbes",fire:"Feu de camp portable"}[k]||k;}
function costHtml(c){return Object.keys(c).map(function(k){var ok=(S.inv[k]||0)>=c[k];return '<span class="cost '+(ok?"ok":"no")+'">'+itemName(k)+" "+(S.inv[k]||0)+"/"+c[k]+"</span>";}).join(" · ");}
function renderModal(){var m=$("modal"),t=UIS.tab,h='<div class="panel"><div class="tabs">';
 [["bag","Sac"],["craft","Fabrication"],["journal","Journal"],["opt","Options"]].forEach(function(x){h+='<button class="'+(t===x[0]?"on":"")+'" onclick="UIS.tab=\''+x[0]+'\';renderModal()">'+x[1]+"</button>";});
 h+='<button style="margin-left:auto" onclick="closeModal()">✕ Fermer</button></div>';
 if(t==="bag"){h+='<div class="row"><span>Arme : <b>'+WEAPONS[S.weapon].n+"</b> <small>Dégâts "+WEAPONS[S.weapon].d+'</small></span><span>Armure : <b>'+ARMORS[S.armor].n+"</b> <small>Réduction "+Math.round(ARMORS[S.armor].r*100)+" %</small></span></div>";
  ["potion","cooked","meat","fire","wood","stone","herb","essence"].forEach(function(k){var n=S.inv[k]||0;var act=k==="potion"?"Boire":k==="cooked"||k==="meat"?"Manger":k==="fire"?"Poser":"";
   h+='<div class="row"><span>'+itemName(k)+" × <b>"+n+"</b></span>"+(act?'<button class="btn" '+(n?"":"disabled")+' onclick="useItem(\''+k+"')\">"+act+"</button>":"")+"</div>";});}
 else if(t==="craft"){var st=UIS.station,names={forge:"Forge d'Atsu",healer:"Guérisseuse Dédé",fire:"Feu de camp",any:"Atelier de fortune"};h+="<div class='row'><b>"+names[st]+"</b></div>";
  var any=false;RECIPES.forEach(function(r){if(!(r.st==="any"||r.st===st))return;if(r.need&&!r.need())return;any=true;var can=true;for(var k in r.cost)if((S.inv[k]||0)<r.cost[k])can=false;
   h+='<div class="row"><span><b>'+r.n+"</b><small>"+r.d+"</small><small>"+costHtml(r.cost)+'</small></span><button class="btn" '+(can?"":"disabled")+' onclick="craft(\''+r.id+"')\">Fabriquer</button></div>";});
  if(!any)h+="<div class='row'>Rien à fabriquer ici pour le moment.</div>";}
 else if(t==="journal"){var q=questInfo();h+="<div class='row'><span><b>Objectif</b><small>"+q.txt+"</small></span></div><div class='row'><span><b>Masques sacrés</b></span><span>"+S.masks.reduce(function(a,b){return a+b;},0)+" / 5</span></div>";
  W3.shrines.forEach(function(s){h+="<div class='row'><span>"+s.site.n+"</span><span>"+(s.state===2?"✔ Purifié":s.state===1?"✦ Gardien vaincu":"✘ Corrompu")+"</span></div>";});
  h+="<div class='row'><span>Baobab Sacré</span><span>"+(S.bossDead?"✔ Libéré":S.masks.reduce(function(a,b){return a+b;},0)>=5?"Accessible":"Scellé")+"</span></div>";}
 else{h+='<button class="btn big" onclick="toggleSound()">Son : '+(AU.muted?"non":"oui")+'</button><button class="btn big" onclick="cycleQuality()">Graphismes : '+["Bas (sans ombres)","Moyen","Élevé"][g3Quality()]+'</button><button class="btn big" onclick="saveGame(true)">Sauvegarder</button><button class="btn big" onclick="toTitle()">Retour au titre</button><p style="opacity:.7;font-size:12px">Sauvegarde automatique toutes les 30 secondes et au repos.</p>';}
 m.innerHTML=h+"</div>";}
/* entrées */
var KEYMAP={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r",w:"u",z:"u",s:"d",a:"l",q:"l"};
function recalcKeys(){var x=0,y=0;if(keys.u)y+=1;if(keys.d)y-=1;if(keys.r)x+=1;if(keys.l)x-=1;input.kx=x;input.ky=y;}
window.addEventListener("keydown",function(e){var k=e.key.length===1?e.key.toLowerCase():e.key;auInit();auResume();if(e.key==="Tab"||e.key===" ")e.preventDefault();
 if(KEYMAP[k]){keys[KEYMAP[k]]=1;recalcKeys();return;}if(e.repeat)return;
 if(k==="e"||k==="Enter"){if(UIS.dlg){dlgAdvance();return;}input.use=true;}else if(k==="j"||k==="f")input.atk=true;else if(k===" "||k==="Shift")input.roll=true;else if(k==="t"||k==="Tab")input.lock=true;else if(k==="r")input.pot=true;
 else if(k==="i"||k==="b"){if(S.mode==="menu")closeModal();else if(S.mode==="play")openModal("bag");}else if(k==="Escape"){if(S.mode==="menu")closeModal();}});
window.addEventListener("keyup",function(e){var k=e.key.length===1?e.key.toLowerCase():e.key;if(KEYMAP[k]){keys[KEYMAP[k]]=0;recalcKeys();}});
window.addEventListener("blur",function(){keys={};recalcKeys();input.mx=input.my=0;});
window.addEventListener("mousemove",function(e){if(document.pointerLockElement===$("gl")||(e.buttons&2)){input.camdx+=e.movementX*.0042;input.camdy+=e.movementY*.0035;}});
window.addEventListener("contextmenu",function(e){e.preventDefault();});
window.addEventListener("wheel",function(e){if(window.CAM)CAM.dist=clamp(CAM.dist+e.deltaY*.01,5,15);});
$("gl").addEventListener("mousedown",function(e){auInit();auResume();if(e.button!==0||S.mode!=="play")return;if(!("ontouchstart" in window)&&document.pointerLockElement!==$("gl")){try{$("gl").requestPointerLock();}catch(x){}}else input.atk=true;});
$("dlg").addEventListener("pointerdown",function(e){e.preventDefault();dlgAdvance();});
(function(){var jid=null,ox=0,oy=0,cid=null,cx=0,cy=0,st=$("stick"),kn=$("knob");
 $("zl").addEventListener("pointerdown",function(e){e.preventDefault();auInit();auResume();if(jid!==null)return;jid=e.pointerId;ox=e.clientX;oy=e.clientY;st.style.display="block";st.style.left=ox+"px";st.style.top=oy+"px";kn.style.transform="translate(0,0)";try{this.setPointerCapture(jid);}catch(x){}});
 $("zl").addEventListener("pointermove",function(e){if(e.pointerId!==jid)return;var dx=e.clientX-ox,dy=e.clientY-oy,l=Math.hypot(dx,dy),m=48;if(l>m){dx*=m/l;dy*=m/l;}kn.style.transform="translate("+dx+"px,"+dy+"px)";input.mx=dx/m;input.my=-dy/m;});
 function jend(e){if(e.pointerId!==jid)return;jid=null;st.style.display="none";input.mx=input.my=0;}$("zl").addEventListener("pointerup",jend);$("zl").addEventListener("pointercancel",jend);
 $("zr").addEventListener("pointerdown",function(e){e.preventDefault();auInit();auResume();if(cid!==null)return;cid=e.pointerId;cx=e.clientX;cy=e.clientY;try{this.setPointerCapture(cid);}catch(x){}});
 $("zr").addEventListener("pointermove",function(e){if(e.pointerId!==cid)return;input.camdx+=(e.clientX-cx)*.0055;input.camdy+=(e.clientY-cy)*.0045;cx=e.clientX;cy=e.clientY;});
 function cend(e){if(e.pointerId===cid)cid=null;}$("zr").addEventListener("pointerup",cend);$("zr").addEventListener("pointercancel",cend);
 [["bAtk","atk"],["bRoll","roll"],["bUse","use"],["bLock","lock"],["bPot","pot"],["bBag","bag"]].forEach(function(p){var el=$(p[0]);el.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();auInit();auResume();el.classList.add("on");if(UIS.dlg&&p[1]==="use"){dlgAdvance();return;}if(p[1]==="bag"){if(S.mode==="menu")closeModal();else if(S.mode==="play")openModal("bag");return;}input[p[1]]=true;});
  var off=function(){el.classList.remove("on");};el.addEventListener("pointerup",off);el.addEventListener("pointercancel",off);el.addEventListener("pointerleave",off);});})();
