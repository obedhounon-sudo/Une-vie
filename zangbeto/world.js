/* ===== Monde 3D : terrain, végétation, village, sanctuaires ===== */
var HALF=160;
var SITES=[
 {id:"village",x:0,z:0,r:22,n:"Village d'Akpé"},
 {id:"s0",x:-100,z:-80,r:11,n:"Sanctuaire de la Terre",tint:0xd0903a,short:"Terre"},
 {id:"s1",x:95,z:-100,r:11,n:"Sanctuaire de l'Eau",tint:0x3aa0e0,short:"Eau"},
 {id:"s2",x:115,z:55,r:11,n:"Sanctuaire du Feu",tint:0xf0602a,short:"Feu"},
 {id:"s3",x:-115,z:45,r:11,n:"Sanctuaire du Vent",tint:0xc8e8f0,short:"Vent"},
 {id:"s4",x:20,z:-135,r:11,n:"Sanctuaire des Ancêtres",tint:0xb878f0,short:"Ancêtres"},
 {id:"boss",x:0,z:122,r:20,n:"Baobab Sacré"}];
var LAKE={x:-70,z:75,r:26};
function rawH(x,z){var h=(fbm(x*.011+10,z*.011+10,4)-.5)*15+2.4;h+=(fbm(x*.05+3,z*.05+3,2)-.5)*1.2;
 var d=Math.max(Math.abs(x),Math.abs(z))/HALF;if(d>.9)h+=(d-.9)*170;h-=4.6*sstep(LAKE.r,8,Math.hypot(x-LAKE.x,z-LAKE.z));return h;}
for(var _i=0;_i<SITES.length;_i++){SITES[_i].h=Math.max(1.1,rawH(SITES[_i].x,SITES[_i].z));}
function hAt(x,z){var h=rawH(x,z);for(var i=0;i<SITES.length;i++){var s=SITES[i],d=Math.hypot(x-s.x,z-s.z);if(d<s.r+12)h=lerp(h,s.h,sstep(s.r+12,s.r,d));}return h;}
function forestN(x,z){return fbm(x*.02+50,z*.02+50,3);}
function siteNear(x,z,pad){for(var i=0;i<SITES.length;i++){var s=SITES[i];if(Math.hypot(x-s.x,z-s.z)<s.r+(pad||0))return s;}return null;}
var C3=function(h){return new THREE.Color(h);};
function groundColor(x,z,h,slope){var c=C3(0xb8ad62),n=vnoise(x*.15,z*.15),f=forestN(x,z);
 if(f>.52)c.lerp(C3(0x4f7d3a),clamp((f-.52)*5,0,.85));else c.lerp(C3(0xcdb668),n*.5);
 c.lerp(C3(0xa7a45a),n*.35);
 if(h<.9)c.lerp(C3(0xdcc48e),sstep(.9,.1,h));
 if(h<-.2)c.lerp(C3(0x6a5a3a),clamp(-h/3,0,1));
 if(slope>.55||h>7)c.lerp(C3(0x8c8272),clamp((slope-.45)*2.5+(h-6)*.12,0,1));
 var v=SITES[0];if(Math.hypot(x-v.x,z-v.z)<17)c.lerp(C3(0xb88a5a),sstep(17,10,Math.hypot(x-v.x,z-v.z)));
 return c;}
/* collisions statiques */
var CELL=6,sgrid={};
function gk(x,z){return Math.floor(x/CELL)+","+Math.floor(z/CELL);}
function addStatic(x,z,r){var c={x:x,z:z,r:r};var k=gk(x,z);(sgrid[k]=sgrid[k]||[]).push(c);return c;}
function pushOut(p,r){var cx=Math.floor(p.x/CELL),cz=Math.floor(p.z/CELL);
 for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){var a=sgrid[(cx+i)+","+(cz+j)];if(!a)continue;
  for(var k=0;k<a.length;k++){var c=a[k];if(c.off)continue;var dx=p.x-c.x,dz=p.z-c.z,dd=Math.hypot(dx,dz),m=c.r+r;if(dd<m&&dd>1e-4){p.x=c.x+dx/dd*m;p.z=c.z+dz/dd*m;}}}}
/* construction */
var W3={nodes:[],shrines:[],fires:[],huts:[],npcs:[],scene:null,water:null,barrier:null,stars:null,sun:null,moon:null,fireLights:[]};
var DUM=new THREE.Object3D();
function mkInst(geo,mat,n){var m=new THREE.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;return m;}
function setInst(m,i,x,y,z,sx,sy,sz,ry){DUM.position.set(x,y,z);DUM.rotation.set(0,ry||0,0);DUM.scale.set(sx,sy,sz);DUM.updateMatrix();m.setMatrixAt(i,DUM.matrix);m.instanceMatrix.needsUpdate=true;}
function lam(c,o){var p={color:c,flatShading:true};if(o)for(var k in o)p[k]=o[k];return new THREE.MeshLambertMaterial(p);}
function buildWorld(scene){W3.scene=scene;var rnd=mulberry(20261129);
 /* terrain */
 var seg=130,geo=new THREE.PlaneGeometry(HALF*2,HALF*2,seg,seg);geo.rotateX(-PI/2);var pos=geo.attributes.position,col=new Float32Array(pos.count*3);
 for(var i=0;i<pos.count;i++){var x=pos.getX(i),z=pos.getZ(i);pos.setY(i,hAt(x,z));}
 for(var i2=0;i2<pos.count;i2++){var x2=pos.getX(i2),z2=pos.getZ(i2),h2=pos.getY(i2),sl=Math.abs(hAt(x2+1.2,z2)-hAt(x2-1.2,z2))+Math.abs(hAt(x2,z2+1.2)-hAt(x2,z2-1.2));var c=groundColor(x2,z2,h2,sl*.5);col[i2*3]=c.r;col[i2*3+1]=c.g;col[i2*3+2]=c.b;}
 geo.setAttribute("color",new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
 var terr=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));scene.add(terr);W3.terrain=terr;
 var wg=new THREE.PlaneGeometry(HALF*2.4,HALF*2.4);wg.rotateX(-PI/2);W3.water=new THREE.Mesh(wg,new THREE.MeshLambertMaterial({color:0x2f86b8,transparent:true,opacity:.72}));W3.water.position.y=-.05;scene.add(W3.water);
 /* arbres */
 var NT=520,trunkG=new THREE.CylinderGeometry(.22,.38,1,6);trunkG.translate(0,.5,0);
 var acG=new THREE.SphereGeometry(1,8,5);var rdG=new THREE.IcosahedronGeometry(1,0);
 var mTrunk=mkInst(trunkG,lam(0x6f4a2c),NT),mAc=mkInst(acG,lam(0x7ea03a),NT),mRd=mkInst(rdG,lam(0x3f7a34),NT);
 mTrunk.count=0;mAc.count=0;mRd.count=0;scene.add(mTrunk,mAc,mRd);var nT=0,nA=0,nR=0,tries=0;
 while(nT<NT&&tries<9000){tries++;var x=(rnd()*2-1)*(HALF-14),z=(rnd()*2-1)*(HALF-14),h=hAt(x,z);if(h<.6||h>7||siteNear(x,z,9))continue;
  var f=forestN(x,z);if(rnd()>.05+Math.max(0,f-.35)*1.6)continue;var forest=f>.5,th=forest?2.6+rnd()*1.8:3.2+rnd()*2.2,cs=forest?1.7+rnd()*.9:2.6+rnd()*1.2,ry=rnd()*TAU;
  setInst(mTrunk,nT,x,h-.1,z,1,th,1,ry);var node={type:"tree",x:x,z:z,y:h,r:.6,hits:0,max:3,alive:true,rt:0,th:th,cs:cs,ry:ry,mT:mTrunk,iT:nT,mC:null,iC:0,col:null};
  if(forest){setInst(mRd,nR,x,h+th,z,cs,cs*.9,cs,ry);node.mC=mRd;node.iC=nR;nR++;mRd.setColorAt(node.iC,C3(0x3f7a34).offsetHSL(0,0,(rnd()-.5)*.1));}
  else{setInst(mAc,nA,x,h+th,z,cs*1.5,cs*.38,cs*1.5,ry);node.mC=mAc;node.iC=nA;nA++;mAc.setColorAt(node.iC,C3(0x7ea03a).offsetHSL(0,0,(rnd()-.5)*.12));}
  node.forest=forest;nT++;addStatic(x,z,.55);W3.nodes.push(node);}
 mTrunk.count=nT;mAc.count=nA;mRd.count=nR;if(mAc.instanceColor)mAc.instanceColor.needsUpdate=true;if(mRd.instanceColor)mRd.instanceColor.needsUpdate=true;
 /* baobabs décoratifs */
 var bg=new THREE.CylinderGeometry(2.6,3.8,8,10);bg.translate(0,4,0);
 for(var b=0;b<7;b++){var bx=(rnd()*2-1)*120,bz=(rnd()*2-1)*120,bh=hAt(bx,bz);if(bh<.7||siteNear(bx,bz,16)){b--;continue;}buildBaobab(scene,bx,bh,bz,1,bg);}
 /* rochers */
 var NR=130,rG=new THREE.IcosahedronGeometry(1,0),mRock=mkInst(rG,lam(0x8a8478),NR);mRock.count=0;scene.add(mRock);var nr=0;tries=0;
 while(nr<NR&&tries<5000){tries++;var rx=(rnd()*2-1)*(HALF-12),rz=(rnd()*2-1)*(HALF-12),rh=hAt(rx,rz);if(rh<.5||siteNear(rx,rz,8))continue;
  var s0=.8+rnd()*1.1,sy=s0*(.6+rnd()*.5);setInst(mRock,nr,rx,rh+sy*.3,rz,s0,sy,s0*(.8+rnd()*.4),rnd()*TAU);mRock.setColorAt(nr,C3(0x8a8478).offsetHSL(0,0,(rnd()-.5)*.1));
  W3.nodes.push({type:"rock",x:rx,z:rz,y:rh,r:s0*.8,hits:0,max:3,alive:true,rt:0,s:s0,sy:sy,m:mRock,i:nr,px:rx,py:rh+sy*.3,pz:rz});addStatic(rx,rz,s0*.85);nr++;}
 mRock.count=nr;if(mRock.instanceColor)mRock.instanceColor.needsUpdate=true;
 /* herbes */
 var NH=90,hG=new THREE.IcosahedronGeometry(.4,0),mHerb=mkInst(hG,lam(0x55b04a),NH);mHerb.count=0;scene.add(mHerb);var nh=0;tries=0;
 while(nh<NH&&tries<4000){tries++;var hx=(rnd()*2-1)*(HALF-12),hz=(rnd()*2-1)*(HALF-12),hh=hAt(hx,hz);if(hh<.5||siteNear(hx,hz,6))continue;
  setInst(mHerb,nh,hx,hh+.25,hz,1,.8,1,rnd()*TAU);mHerb.setColorAt(nh,C3(0x55b04a).offsetHSL((rnd()-.5)*.05,0,(rnd()-.5)*.15));
  W3.nodes.push({type:"herb",x:hx,z:hz,y:hh,r:.5,hits:0,max:1,alive:true,rt:0,m:mHerb,i:nh,py:hh+.25});nh++;}
 mHerb.count=nh;if(mHerb.instanceColor)mHerb.instanceColor.needsUpdate=true;
 buildVillage(scene,rnd);for(var s=1;s<=5;s++)buildShrine(scene,SITES[s],s-1,rnd);buildArena(scene,SITES[6],rnd);
 /* ciel */
 var sg=new THREE.SphereGeometry(8,12,8);W3.sun=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false}));W3.moon=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0xdfe8ff,fog:false}));scene.add(W3.sun,W3.moon);
 var sp=new Float32Array(500*3);for(var k=0;k<500;k++){var th=rnd()*TAU,ph=Math.acos(rnd()*.95+.05);sp[k*3]=Math.sin(ph)*Math.cos(th)*420;sp[k*3+1]=Math.cos(ph)*420;sp[k*3+2]=Math.sin(ph)*Math.sin(th)*420;}
 var stg=new THREE.BufferGeometry();stg.setAttribute("position",new THREE.BufferAttribute(sp,3));W3.stars=new THREE.Points(stg,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(W3.stars);}
function buildBaobab(scene,x,y,z,sc,bg){var g=new THREE.Group();g.position.set(x,y-.1,z);g.scale.setScalar(sc);
 g.add(new THREE.Mesh(bg||(function(){var q=new THREE.CylinderGeometry(2.6,3.8,8,10);q.translate(0,4,0);return q;})(),lam(0x8a6a4a)));
 for(var i=0;i<7;i++){var a=i/7*TAU,br=new THREE.Mesh(new THREE.CylinderGeometry(.18,.4,3.2,5),lam(0x7a5a3a));br.position.set(Math.cos(a)*1.4,9,Math.sin(a)*1.4);br.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);g.add(br);
  var lf=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,0),lam(0x4a8a3a));lf.position.set(Math.cos(a)*3,10.6,Math.sin(a)*3);lf.scale.y=.6;g.add(lf);}
 scene.add(g);addStatic(x,z,3.4*sc);return g;}
function hutMesh(x,y,z,rot,sc){var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;
 var w=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.3,2.2,10),lam(0xb8805a));w.position.y=1.1;g.add(w);
 var r=new THREE.Mesh(new THREE.ConeGeometry(3.1,2,10),lam(0xc8a44a));r.position.y=3.2;g.add(r);
 var d=new THREE.Mesh(new THREE.BoxGeometry(.9,1.5,.2),lam(0x3a2418));d.position.set(0,.75,2.25);g.add(d);return g;}
function fireMesh(){var g=new THREE.Group();for(var i=0;i<7;i++){var a=i/7*TAU,s=new THREE.Mesh(new THREE.IcosahedronGeometry(.28,0),lam(0x77716a));s.position.set(Math.cos(a)*.75,.15,Math.sin(a)*.75);g.add(s);}
 for(var j=0;j<3;j++){var f=new THREE.Mesh(new THREE.ConeGeometry(.35-j*.07,1.2+j*.15,6),new THREE.MeshBasicMaterial({color:[0xff5a1a,0xffa21a,0xffe27a][j]}));f.position.y=.6+j*.08;g.add(f);}
 var l=new THREE.PointLight(0xff9a3a,26,26,2);l.position.y=1.4;g.add(l);g.userData.light=l;g.userData.cones=g.children.slice(7,10);return g;}
function buildVillage(scene,rnd){var v=SITES[0],y=v.h;
 var fire=fireMesh();fire.position.set(0,y,0);scene.add(fire);W3.fires.push({g:fire,x:0,z:0,r:18,village:true});addStatic(0,0,1.1);
 for(var i=0;i<6;i++){var a=i/6*TAU+.3,hx=Math.cos(a)*13,hz=Math.sin(a)*13,hy=hAt(hx,hz),rot=Math.atan2(-hx,-hz)+PI;var hm=hutMesh(hx,hy,hz,Math.atan2(-hx,-hz),1);scene.add(hm);addStatic(hx,hz,2.6);
  W3.huts.push({x:hx,z:hz,fx:hx+Math.sin(Math.atan2(-hx,-hz))*3.3,fz:hz+Math.cos(Math.atan2(-hx,-hz))*3.3});}
 /* enclos + tambours décor */
 for(var k=0;k<14;k++){var ka=k/14*TAU,px=Math.cos(ka)*22,pz=Math.sin(ka)*22;if(Math.abs(ka-PI)<.2)continue;var p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,1.6,5),lam(0x6a4a2a));p.position.set(px,hAt(px,pz)+.7,pz);scene.add(p);}
 var drum=new THREE.Mesh(new THREE.CylinderGeometry(.5,.4,.9,10),lam(0x8a4a2a));drum.position.set(4,y+.45,-3);scene.add(drum);addStatic(4,-3,.6);}
function buildShrine(scene,s,idx,rnd){var g=new THREE.Group();g.position.set(s.x,s.h,s.z);scene.add(g);
 for(var i=0;i<9;i++){var a=i/9*TAU,h=2.4+rnd()*1.4,st=new THREE.Mesh(new THREE.BoxGeometry(1,h,.8),lam(0x7c7468));var px=Math.cos(a)*8.5,pz=Math.sin(a)*8.5;st.position.set(px,h/2-.3+(hAt(s.x+px,s.z+pz)-s.h),pz);st.rotation.y=-a;st.rotation.z=(rnd()-.5)*.12;g.add(st);addStatic(s.x+px,s.z+pz,.7);}
 var base=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.6,.5,10),lam(0x6a6258));base.position.y=.2;g.add(base);
 var alt=new THREE.Mesh(new THREE.BoxGeometry(1.5,1,1.5),lam(0x5a5248));alt.position.y=1;g.add(alt);addStatic(s.x,s.z,1.3);
 var cm=new THREE.MeshStandardMaterial({color:s.tint,emissive:s.tint,emissiveIntensity:.25,flatShading:true,roughness:.4});var cr=new THREE.Mesh(new THREE.OctahedronGeometry(.55,0),cm);cr.position.y=2.1;cr.scale.y=1.5;g.add(cr);
 var pm=new THREE.MeshBasicMaterial({color:s.tint,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});var pil=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.4,60,12,1,true),pm);pil.position.y=30;pil.visible=false;g.add(pil);
 var pl=new THREE.PointLight(s.tint,0,22,2);pl.position.y=2.8;g.add(pl);
 W3.shrines.push({site:s,idx:idx,g:g,crystal:cr,pillar:pil,light:pl,state:0,guardian:null});}
function setShrineState(sh,st){sh.state=st;sh.crystal.material.emissiveIntensity=st===0?.25:st===1?2.2:1.1;sh.pillar.visible=st>=1;sh.pillar.material.opacity=st===1?.38:.16;sh.light.intensity=st===0?0:st===1?40:18;if(st===2)sh.crystal.material.color.set(0xffffff);}
function buildArena(scene,s,rnd){var g=new THREE.Group();g.position.set(s.x,s.h,s.z);scene.add(g);
 for(var i=0;i<16;i++){var a=i/16*TAU,h=3+rnd()*2,st=new THREE.Mesh(new THREE.BoxGeometry(1.4,h,1.1),lam(0x5e564e));var px=Math.cos(a)*17.5,pz=Math.sin(a)*17.5;st.position.set(px,h/2-.3+(hAt(s.x+px,s.z+pz)-s.h),pz);st.rotation.y=-a;g.add(st);addStatic(s.x+px,s.z+pz,.9);}
 var fl=new THREE.Mesh(new THREE.CylinderGeometry(16,16,.15,28),lam(0x6b5a48));fl.position.y=.05;g.add(fl);
 W3.barrier=new THREE.Mesh(new THREE.CylinderGeometry(18.5,18.5,16,36,1,true),new THREE.MeshBasicMaterial({color:0x9a3aff,transparent:true,opacity:.22,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));W3.barrier.position.y=8;g.add(W3.barrier);
 buildBaobab(scene,s.x,s.h,s.z+30,1.5);}
/* ressources */
function nodeApply(n){
 if(n.type==="tree"){if(n.alive){setInst(n.mT,n.iT,n.x,n.y-.1,n.z,1,n.th,1,n.ry);setInst(n.mC,n.iC,n.x,n.y+n.th,n.z,n.forest?n.cs:n.cs*1.5,n.forest?n.cs*.9:n.cs*.38,n.forest?n.cs:n.cs*1.5,n.ry);}
  else{setInst(n.mT,n.iT,n.x,n.y-.1,n.z,1.2,.45,1.2,n.ry);setInst(n.mC,n.iC,n.x,n.y,n.z,.001,.001,.001,0);}}
 else if(n.type==="rock"){if(n.alive)setInst(n.m,n.i,n.px,n.py,n.pz,n.s,n.sy,n.s,0);else setInst(n.m,n.i,n.px,n.py-n.sy*.3,n.pz,n.s*.6,n.sy*.25,n.s*.6,0);}
 else if(n.type==="herb"){if(n.alive)setInst(n.m,n.i,n.x,n.py,n.z,1,.8,1,0);else setInst(n.m,n.i,n.x,n.py,n.z,.001,.001,.001,0);}}
function worldUpdate(dt,time){for(var i=0;i<W3.fires.length;i++){var f=W3.fires[i];var l=f.g.userData.light;l.intensity=(24+Math.sin(time*13+i)*4+Math.sin(time*7.3)*3)*(f.mul||1);
  f.g.userData.cones.forEach(function(c,j){c.scale.y=1+Math.sin(time*11+j*2)*.16;c.rotation.y=time*2+j;});}
 for(var s=0;s<W3.shrines.length;s++){var sh=W3.shrines[s];sh.crystal.rotation.y=time*(.6+sh.state*.5);sh.crystal.position.y=2.1+Math.sin(time*1.6+s)*.12;}
 for(var n=0;n<W3.nodes.length;n++){var nd=W3.nodes[n];if(!nd.alive){nd.rt-=dt;if(nd.rt<=0){nd.alive=true;nd.hits=0;nodeApply(nd);}}}
 W3.water.material.opacity=.7+Math.sin(time*1.3)*.03;}
function buildMiniMap(){var N=160,c=document.createElement("canvas");c.width=N;c.height=N;var g=c.getContext("2d"),im=g.createImageData(N,N);
 for(var py=0;py<N;py++)for(var px=0;px<N;px++){var x=(px/N*2-1)*HALF,z=(py/N*2-1)*HALF,h=hAt(x,z),col=groundColor(x,z,h,0),r=col.r*255,gg=col.g*255,b=col.b*255;if(h<0){r=40;gg=110;b=170;}
  if(Math.max(Math.abs(x),Math.abs(z))>HALF*.9){r=gg=b=90;}var o=(py*N+px)*4;im.data[o]=r;im.data[o+1]=gg;im.data[o+2]=b;im.data[o+3]=255;}
 g.putImageData(im,0,0);return c;}
