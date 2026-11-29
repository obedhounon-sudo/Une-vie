/* ===== Musique et sons (WebAudio, aucun fichier) ===== */
var AUD=(function(){
var ac=null,master=null,muted=false,cur=null,timer=null,step=0,nextT=0,vol=0.5;
try{muted=localStorage.getItem("br_mute")==="1";}catch(e){}
function init(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:vol;master.connect(ac.destination);}catch(e){ac=null;}}
function resume(){init();if(ac&&ac.state==="suspended")ac.resume();}
function mf(n){return 440*Math.pow(2,(n-69)/12);}
function tone(f,t,d,type,g,slide){if(!ac)return;var o=ac.createOscillator(),v=ac.createGain();o.type=type||"square";o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(0.0008,t+d);o.connect(v);v.connect(master);o.start(t);o.stop(t+d+0.02);}
function noise(t,d,g,hp){if(!ac)return;var n=ac.sampleRate*d,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=Math.random()*2-1;var s=ac.createBufferSource();s.buffer=b;var v=ac.createGain();v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(0.0008,t+d);var f=ac.createBiquadFilter();f.type="highpass";f.frequency.value=hp||2000;s.connect(f);f.connect(v);v.connect(master);s.start(t);}
/* morceaux : r=tonique MIDI, l=mélodie (degrés en demi-tons, -1 silence), b=basse, tempo bpm, d=batterie */
var N=null;
var SONGS={
 title:{bpm:84,r:57,l:[0,-1,7,-1,12,-1,7,-1,10,-1,7,-1,5,-1,3,-1,0,-1,7,-1,12,-1,14,-1,12,-1,10,-1,7,-1,-1,-1],b:[0,-1,-1,-1,-7,-1,-1,-1,-4,-1,-1,-1,-5,-1,-1,-1],d:"k.......k......."},
 village:{bpm:104,r:60,l:[0,2,4,7,9,7,4,2,0,2,4,7,12,9,7,4,5,7,9,12,14,12,9,7,4,2,0,2,4,-1,-1,-1],b:[0,-1,7,-1,5,-1,7,-1,0,-1,7,-1,-5,-1,-3,-1],d:"k.h.s.h.k.hks.h."},
 forest:{bpm:92,r:57,l:[0,-1,3,-1,7,-1,5,-1,3,-1,0,-1,-2,-1,0,-1,3,-1,7,-1,10,-1,8,-1,7,-1,3,-1,2,-1,-1,-1],b:[0,-1,-1,0,-1,-1,-5,-1,0,-1,-1,0,-1,-1,-2,-1],d:"k...h...k...h.h."},
 cave:{bpm:76,r:50,l:[0,-1,-1,-1,3,-1,-1,-1,6,-1,-1,-1,3,-1,-1,-1,5,-1,-1,-1,2,-1,-1,-1,-2,-1,-1,-1,0,-1,-1,-1],b:[0,-1,-1,-1,-1,-1,-1,-1,-4,-1,-1,-1,-1,-1,-1,-1],d:"k.......h......."},
 battle:{bpm:152,r:52,l:[0,0,12,0,10,0,7,0,0,0,12,0,15,0,14,0,3,3,15,3,14,3,10,3,5,5,17,5,15,5,12,10],b:[0,0,0,0,0,0,0,0,3,3,3,3,5,5,7,7],d:"k.hkk.hsk.hkk.hs"},
 boss:{bpm:168,r:50,l:[0,3,6,3,0,3,6,9,12,9,6,9,7,10,13,10,0,3,6,3,0,3,6,9,12,15,12,9,13,12,10,9],b:[0,0,-1,0,0,0,-1,0,-2,-2,-1,-2,-4,-4,-1,-4],d:"kkhkskhkkkhkskhs"},
 victory:{bpm:140,r:60,l:[0,4,7,12,-1,7,12,16,-1,-1,-1,-1,-1,-1,-1,-1],b:[0,-1,-1,-1,-1,-1,-1,-1],d:"k...s..........."},
 sad:{bpm:60,r:53,l:[0,-1,-1,-1,-2,-1,-1,-1,-4,-1,-1,-1,-5,-1,-1,-1],b:[0,-1,-1,-1,-1,-1,-1,-1],d:"................"}
};
function sched(){if(!ac||!cur)return;var s=SONGS[cur],sd=60/s.bpm/2;while(nextT<ac.currentTime+0.25){var i=step%s.l.length,l=s.l[i];
  if(l>=0||l<-1||l===0){if(l!==-1)tone(mf(s.r+12+l),nextT,sd*1.7,"square",0.05);}
  var bi=step%s.b.length;if(s.b[bi]!==-1&&(step%2===0))tone(mf(s.r-12+s.b[bi]),nextT,sd*1.8,"triangle",0.09);
  var dc=s.d[step%s.d.length];if(dc==="k")tone(120,nextT,0.09,"sine",0.14,0.3);else if(dc==="s")noise(nextT,0.07,0.06,1500);else if(dc==="h")noise(nextT,0.03,0.025,6000);
  nextT+=sd;step++;
  if(cur==="victory"&&step>=s.l.length){cur=null;return;}}}
function play(name){if(cur===name)return;resume();cur=name;step=0;if(ac)nextT=ac.currentTime+0.05;clearInterval(timer);if(name){timer=setInterval(sched,60);}}
function stop(){cur=null;clearInterval(timer);}
var SFX={
 move:function(t){tone(220,t,.04,"square",.03);},
 ok:function(t){tone(660,t,.06,"square",.06);tone(880,t+.06,.08,"square",.06);},
 cancel:function(t){tone(330,t,.08,"square",.05,.6);},
 hit:function(t){noise(t,.12,.18,800);tone(160,t,.12,"sawtooth",.1,.4);},
 crit:function(t){noise(t,.2,.22,600);tone(300,t,.2,"sawtooth",.12,.3);tone(600,t+.05,.15,"square",.08);},
 heal:function(t){[523,659,784,1047].forEach(function(f,i){tone(f,t+i*.07,.14,"triangle",.08);});},
 magic:function(t){tone(440,t,.3,"sine",.1,2.5);tone(880,t+.1,.25,"triangle",.06,1.6);},
 chest:function(t){[392,523,659,784].forEach(function(f,i){tone(f,t+i*.08,.12,"square",.06);});},
 lvl:function(t){[523,659,784,1047,1319].forEach(function(f,i){tone(f,t+i*.09,.16,"square",.07);});},
 encounter:function(t){for(var i=0;i<6;i++)tone(200+i*90,t+i*.05,.06,"sawtooth",.06);},
 buy:function(t){tone(988,t,.05,"square",.06);tone(1319,t+.05,.1,"square",.06);},
 error:function(t){tone(150,t,.15,"sawtooth",.07);},
 door:function(t){tone(180,t,.1,"square",.05,.7);tone(140,t+.08,.12,"square",.05,.7);},
 lever:function(t){noise(t,.08,.1,500);tone(200,t,.2,"square",.06,.5);},
 miss:function(t){tone(500,t,.1,"triangle",.05,.5);},
 ember:function(t){[392,494,587,784,988,1175].forEach(function(f,i){tone(f,t+i*.12,.35,"triangle",.09);});}
};
function sfx(n){if(!ac||muted)return;resume();var f=SFX[n];if(f)f(ac.currentTime);}
function setMute(m){muted=m;try{localStorage.setItem("br_mute",m?"1":"0");}catch(e){}if(master)master.gain.value=m?0:vol;}
return {play:play,stop:stop,sfx:sfx,resume:resume,setMute:setMute,isMuted:function(){return muted;},song:function(){return cur;}};
})();
