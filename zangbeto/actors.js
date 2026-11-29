/* ===== Modèles 3D des personnages, créatures, boss ===== */
function bx(w,h,d,m,x,y,z,p){var me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);if(p)p.add(me);return me;}
function cap(r,l,m,x,y,z,p,sz){var me=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,4,10),m);me.position.set(x,y,z);if(sz)me.scale.z=sz;if(p)p.add(me);return me;}
function blob(r){var m=new THREE.Mesh(new THREE.CircleGeometry(r,14),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.34,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.07;return m;}
function collectMats(A){A.mats=[];A.g.traverse(function(o){if(o.material&&o.material.emissive&&A.mats.indexOf(o.material)<0&&!o.userData.noflash)A.mats.push(o.material);});}
function flashActor(A,on){if(!A.mats)return;for(var i=0;i<A.mats.length;i++){var m=A.mats[i];if(on){if(m._eh===undefined)m._eh=m.emissive.getHex();m.emissive.setHex(0xff3a22);}else if(m._eh!==undefined)m.emissive.setHex(m._eh);}}
function buildHumanoid(o){var A={g:new THREE.Group()},g=A.g;var mSkin=lam(o.skin),mCloth=lam(o.cloth),mWrap=lam(o.wrap||0xefe6d0),mDark=lam(0x2a1c14),mTop=o.top?lam(o.top):mSkin;
 var piv=new THREE.Group();piv.position.y=1.1;g.add(piv);A.piv=piv;
 cap(.23,.42,mTop,0,.17,0,piv,.72);cap(.1,.1,mSkin,-.3,.45,0,piv);cap(.1,.1,mSkin,.3,.45,0,piv);bx(.54,.14,.33,mCloth,0,-.02,0,piv);bx(.56,.34,.35,mCloth,0,-.34,0,piv);
 var head=new THREE.Mesh(new THREE.SphereGeometry(.21,10,8),mSkin);head.position.y=.72;piv.add(head);A.head=head;
 var wrap=new THREE.Mesh(new THREE.CylinderGeometry(.225,.23,.15,10),mWrap);wrap.position.y=.85;piv.add(wrap);
 var hair=new THREE.Mesh(new THREE.SphereGeometry(.225,10,8,0,TAU,0,PI*.55),lam(o.hair||0x1a120c));hair.position.set(0,.74,-.015);hair.rotation.x=-.25;piv.add(hair);
 var eW=new THREE.MeshBasicMaterial({color:0xf4efe0}),eD=new THREE.MeshBasicMaterial({color:0x140c08});bx(.07,.05,.03,eW,-.085,.74,.19,piv);bx(.07,.05,.03,eW,.085,.74,.19,piv);bx(.035,.045,.035,eD,-.085,.74,.205,piv);bx(.035,.045,.035,eD,.085,.74,.205,piv);bx(.05,.06,.06,mSkin,0,.69,.21,piv);
 var nk=new THREE.Mesh(new THREE.TorusGeometry(.17,.025,5,12),lam(o.necklace||0xf2c14e));nk.rotation.x=PI/2;nk.position.set(0,.5,.02);piv.add(nk);
 if(o.hat){var h=new THREE.Mesh(new THREE.ConeGeometry(.3,.28,8),lam(o.hat));h.position.y=.98;piv.add(h);}
 if(o.beard)bx(.16,.14,.1,lam(0xdddddd),0,.6,.17,piv);
 A.armL=new THREE.Group();A.armL.position.set(-.34,.42,0);piv.add(A.armL);cap(.075,.46,mSkin,0,-.28,0,A.armL);bx(.17,.05,.17,mWrap,0,-.5,0,A.armL);
 A.armR=new THREE.Group();A.armR.position.set(.34,.42,0);piv.add(A.armR);cap(.075,.46,mSkin,0,-.28,0,A.armR);bx(.17,.05,.17,mWrap,0,-.5,0,A.armR);
 A.legL=new THREE.Group();A.legL.position.set(-.13,-.5,0);piv.add(A.legL);cap(.095,.44,mSkin,0,-.3,0,A.legL);bx(.2,.08,.28,mDark,0,-.62,.04,A.legL);
 A.legR=new THREE.Group();A.legR.position.set(.13,-.5,0);piv.add(A.legR);cap(.095,.44,mSkin,0,-.3,0,A.legR);bx(.2,.08,.28,mDark,0,-.62,.04,A.legR);
 if(o.spear){var sp=new THREE.Group();sp.position.set(0,-.56,.05);A.armR.add(sp);var sg=new THREE.CylinderGeometry(.03,.03,2.2,6);sg.rotateX(PI/2);sg.translate(0,0,.55);A.shaft=new THREE.Mesh(sg,lam(0x7a5230));sp.add(A.shaft);
  var tg=new THREE.ConeGeometry(.075,.34,6);tg.rotateX(PI/2);A.tip=new THREE.Mesh(tg,lam(0x7a5230));A.tip.position.z=1.82;sp.add(A.tip);A.spear=sp;}
 if(o.staff){var st=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,1.9,6),lam(0x6a4a2a));st.position.set(.0,-.5,.12);A.armR.add(st);}
 g.add(blob(.55));g.scale.setScalar(o.scale||.9);A.base=g.scale.x;collectMats(A);return A;}
function setSpearTier(A,t){var c=[0x7a5230,0x9a9a90,0x2a2a32,0xf0c040][t],sh=[0x7a5230,0x7a5230,0x3a2a22,0x8a6a2a][t];A.tip.material.color.setHex(c);A.shaft.material.color.setHex(sh);if(t===3){A.tip.material.emissive.setHex(0x805010);A.tip.material._eh=0x805010;}else{A.tip.material.emissive.setHex(0);A.tip.material._eh=0;}}
function animHuman(A,t,sp,atk,roll,combo){var s=Math.sin(t*10)*sp*.75;A.legL.rotation.x=s;A.legR.rotation.x=-s;A.armL.rotation.x=-s*.9;
 A.piv.position.y=1.1+Math.abs(Math.sin(t*10))*.04*sp;A.piv.rotation.set(0,0,0);A.armR.rotation.set(A.spear?-.55+s*.25:s*.9,0,0);
 if(atk>0){var k=atk,th=Math.sin(Math.min(1,k)*PI);if(combo===0){A.armR.rotation.x=-.55-th*1.1;A.armR.rotation.z=-th*.3;A.piv.rotation.y=-th*.35;}else if(combo===1){A.armR.rotation.x=-1.0;A.armR.rotation.z=th*1.0-.5;A.piv.rotation.y=th*.5;}else{A.armR.rotation.x=-.2-th*1.5;A.piv.rotation.x=th*.28;A.armR.rotation.z=0;}}
 if(roll>0){A.piv.rotation.x=roll*TAU;A.piv.position.y=1.1-Math.sin(roll*PI)*.5;A.legL.rotation.x=-.9;A.legR.rotation.x=-.9;}}
function buildHyena(){var A={g:new THREE.Group(),legs:[]},g=A.g,fur=lam(0xb39a5a),fur2=lam(0x9a8248),dk=lam(0x2c241c);
 var body=new THREE.Group();body.position.y=0;g.add(body);A.body=body;
 bx(.55,.5,1.3,fur,0,.85,0,body);bx(.5,.32,.5,fur2,0,1.12,.3,body);bx(.38,.34,.5,fur2,0,.98,.95,body);bx(.2,.18,.3,dk,0,.9,1.3,body);bx(.1,.2,.08,dk,-.14,1.22,.88,body);bx(.1,.2,.08,dk,.14,1.22,.88,body);
 bx(.12,.12,.55,fur2,0,.98,-.88,body).rotation.x=.5;
 for(var i=0;i<5;i++)bx(.1,.1,.1,dk,(i%2?.28:-.28),.9+((i*37)%5)*.05,-.3+i*.18,body);
 var eyeM=new THREE.MeshBasicMaterial({color:0xff3a2a});bx(.07,.06,.04,eyeM,-.11,1.04,1.2,body);bx(.07,.06,.04,eyeM,.11,1.04,1.2,body);
 var pos=[[-.2,.45],[.2,.45],[-.2,-.45],[.2,-.45]];for(var l=0;l<4;l++){var lg=new THREE.Group();lg.position.set(pos[l][0],.72,pos[l][1]);body.add(lg);bx(.14,.72,.14,fur2,0,-.36,0,lg);A.legs.push(lg);}
 g.add(blob(.85));g.scale.setScalar(1.05);collectMats(A);return A;}
function animHyena(A,t,sp,crouch){var s=Math.sin(t*14)*sp*.8;A.legs[0].rotation.x=s;A.legs[3].rotation.x=s;A.legs[1].rotation.x=-s;A.legs[2].rotation.x=-s;A.body.rotation.x=-crouch*.35;A.body.position.y=-crouch*.18+Math.abs(Math.sin(t*14))*.03*sp;}
function buildSpirit(o){var A={g:new THREE.Group()},g=A.g,sc=o.scale||1,base=new THREE.Color(o.base||0x3a2c48).lerp(new THREE.Color(o.tint||0x7a3aff),o.mix===undefined?.25:o.mix);
 var mr=lam(base.getHex()),mr2=lam(new THREE.Color(base).offsetHSL(0,0,.08).getHex());var body=new THREE.Group();body.position.y=.35;g.add(body);A.body=body;
 var cone=new THREE.Mesh(new THREE.ConeGeometry(.78,2.5,10),mr);cone.position.y=1.5;body.add(cone);
 for(var i=0;i<4;i++){var y=.55+i*.5,r=.78*(1-(y-.25)/2.5)+.06;var t=new THREE.Mesh(new THREE.TorusGeometry(r,.055,5,14),mr2);t.rotation.x=PI/2;t.position.y=y;body.add(t);}
 var ey=new THREE.MeshBasicMaterial({color:o.eye||0xff40ff});var er=.78*(1-(2.0-.25)/2.5)+.05;bx(.14,.07,.05,ey,-.16,2.05,er+.1,body);bx(.14,.07,.05,ey,.16,2.05,er+.1,body);
 A.hands=[];for(var h=-1;h<=1;h+=2){var hd=new THREE.Mesh(new THREE.IcosahedronGeometry(.17,0),mr2);hd.position.set(h*.85,1.25,.25);body.add(hd);A.hands.push(hd);}
 if(o.horns){for(var hh=-1;hh<=1;hh+=2){var hn=new THREE.Mesh(new THREE.ConeGeometry(.11,.6,5),lam(0xe8dcc0));hn.position.set(hh*.2,2.7,0);hn.rotation.z=-hh*.45;body.add(hn);}}
 if(o.crown){for(var c=0;c<8;c++){var a=c/8*TAU,sp=new THREE.Mesh(new THREE.ConeGeometry(.1,.55,5),new THREE.MeshBasicMaterial({color:o.tint||0xff3a2a}));sp.position.set(Math.cos(a)*.38,2.72,Math.sin(a)*.38);sp.userData.noflash=true;body.add(sp);}}
 var gl=new THREE.Mesh(new THREE.CircleGeometry(.95,16),new THREE.MeshBasicMaterial({color:o.tint||0x7a3aff,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));gl.rotation.x=-PI/2;gl.position.y=.08;gl.userData.noflash=true;g.add(gl);
 g.add(blob(.9));g.scale.setScalar(sc);collectMats(A);return A;}
function animSpirit(A,t,sp,wind){A.body.position.y=.45+Math.sin(t*2.2)*.14;A.body.rotation.z=Math.sin(t*1.7)*.05;A.body.rotation.x=sp*.12;
 for(var i=0;i<2;i++){A.hands[i].position.y=1.25+Math.sin(t*3+i*2)*.08+wind*.9;A.hands[i].position.z=.25+wind*.5;}}
function buildMarker(col){var m=new THREE.Mesh(new THREE.OctahedronGeometry(.18,0),new THREE.MeshBasicMaterial({color:col||0xffd24a}));m.scale.y=1.6;m.userData.noflash=true;return m;}
