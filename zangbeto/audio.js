/* ===== Audio procédural ===== */
var AU={ctx:null,master:null,muted:false,amb:null,nt:0,mt:0};
function auInit(){if(AU.ctx)return;try{var C=window.AudioContext||window.webkitAudioContext;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=.5;AU.master.connect(AU.ctx.destination);
 var n=AU.ctx.sampleRate*2,b=AU.ctx.createBuffer(1,n,AU.ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
 var src=AU.ctx.createBufferSource();src.buffer=b;src.loop=true;var f=AU.ctx.createBiquadFilter();f.type="bandpass";f.frequency.value=500;f.Q.value=.6;var g=AU.ctx.createGain();g.gain.value=.05;src.connect(f);f.connect(g);g.connect(AU.master);src.start();AU.amb={f:f,g:g};}catch(e){}}
function auResume(){if(AU.ctx&&AU.ctx.state==="suspended")AU.ctx.resume();}
function tone(fr,dur,type,vol,slide,delay){if(!AU.ctx||AU.muted)return;var t=AU.ctx.currentTime+(delay||0),o=AU.ctx.createOscillator(),g=AU.ctx.createGain();o.type=type||"sine";o.frequency.setValueAtTime(fr,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,fr*slide),t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.2,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+dur+.05);}
function noiseBurst(dur,vol,fq){if(!AU.ctx||AU.muted)return;var t=AU.ctx.currentTime,n=Math.floor(AU.ctx.sampleRate*dur),b=AU.ctx.createBuffer(1,n,AU.ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 var s=AU.ctx.createBufferSource();s.buffer=b;var f=AU.ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=fq||1800;var g=AU.ctx.createGain();g.gain.value=vol||.3;s.connect(f);f.connect(g);g.connect(AU.master);s.start(t);}
function sfx(n){if(!AU.ctx||AU.muted)return;
 if(n==="swing")noiseBurst(.18,.22,2600);else if(n==="hit"){noiseBurst(.12,.4,900);tone(160,.14,"square",.18,.5);}else if(n==="crit"){noiseBurst(.16,.45,1400);tone(300,.2,"sawtooth",.2,.4);}
 else if(n==="hurt"){tone(120,.28,"sawtooth",.28,.5);noiseBurst(.15,.3,600);}else if(n==="roll")noiseBurst(.3,.15,700);
 else if(n==="pick"){tone(660,.08,"triangle",.2);tone(990,.12,"triangle",.2,1,.07);}else if(n==="chop"){noiseBurst(.1,.4,700);tone(110,.1,"square",.15);}
 else if(n==="heal"){tone(520,.18,"sine",.2);tone(780,.25,"sine",.2,1,.1);}else if(n==="orb"){tone(500,.3,"sine",.15,2.2);}else if(n==="slam"){noiseBurst(.5,.6,300);tone(60,.5,"sine",.5,.5);}
 else if(n==="die"){tone(220,.5,"sawtooth",.25,.3);noiseBurst(.4,.3,500);}else if(n==="ui")tone(700,.06,"square",.08);
 else if(n==="mask"){[523,659,784,1046].forEach(function(f,i){tone(f,.5,"triangle",.22,1,i*.12);});}else if(n==="win"){[392,523,659,784,1046].forEach(function(f,i){tone(f,.9,"triangle",.25,1,i*.18);});}}
var PENT=[0,2,4,7,9];
function auUpdate(dt,night,combat){if(!AU.ctx||AU.muted)return;if(AU.amb){AU.amb.f.frequency.value=night?260:520;AU.amb.g.gain.value=night?.07:.05;}
 AU.nt-=dt;if(AU.nt<=0){AU.nt=night?.35+Math.random()*.5:2+Math.random()*3;if(night)tone(4200+Math.random()*600,.07,"sine",.03);else if(Math.random()<.5){var f=1800+Math.random()*900;tone(f,.09,"sine",.04);tone(f*1.2,.08,"sine",.035,1,.1);}}
 AU.mt-=dt;if(AU.mt<=0){AU.mt=combat?.42:1.35;var base=night?110:165,step=PENT[Math.floor(Math.random()*5)];if(combat){tone(70,.2,"sine",.22,.6);if(Math.random()<.5)tone(100,.15,"sine",.14,.6,.21);}else tone(base*Math.pow(2,step/12),1.1,"triangle",night?.05:.07);}}
