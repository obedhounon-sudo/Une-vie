/* ===== Rendu amélioré : ombres, herbe au vent, nuages, lucioles, eau animée ===== */
var G3={uT:{value:0},q:2,clouds:[],motes:null,mp:null,cm:null,grass:null};
function g3Quality(){var q=null;try{q=localStorage.getItem("zb_q");}catch(e){}if(q===null||q===undefined||q==="")return /Android|iPhone|iPad/i.test(navigator.userAgent)?1:2;return Math.max(0,Math.min(2,+q||0));}
function g3SetQuality(q){try{localStorage.setItem("zb_q",String(q));}catch(e){}}
function g3Shadows(root){root.traverse(function(o){if(!o.isMesh&&!o.isInstancedMesh)return;var m=o.material;if(!m||m.isMeshBasicMaterial||m.transparent)return;o.castShadow=true;o.receiveShadow=true;});}
function g3Init(renderer,scene,sunL){G3.q=g3Quality();
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 if(G3.q>0){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;sunL.castShadow=true;var s=sunL.shadow,R=G3.q>1?38:30;s.mapSize.set(G3.q>1?2048:1024,G3.q>1?2048:1024);s.camera.left=-R;s.camera.right=R;s.camera.top=R;s.camera.bottom=-R;s.camera.near=1;s.camera.far=240;s.bias=-.0006;s.normalBias=.05;}
 g3Shadows(scene);if(W3.terrain){W3.terrain.castShadow=false;W3.terrain.receiveShadow=true;W3.terrain.material.flatShading=false;W3.terrain.material.needsUpdate=true;}
 if(W3.water){W3.water.castShadow=false;W3.water.receiveShadow=false;}
 g3Water();g3Grass(scene);g3Clouds(scene);g3Motes(scene);}
function g3Water(){var wg=new THREE.PlaneGeometry(HALF*2.4,HALF*2.4,96,96);wg.rotateX(-PI/2);W3.water.geometry.dispose();W3.water.geometry=wg;
 W3.water.material.onBeforeCompile=function(sh){sh.uniforms.uT=G3.uT;sh.vertexShader="uniform float uT;\n"+sh.vertexShader.replace("#include <begin_vertex>","vec3 transformed=vec3(position);transformed.y+=sin(position.x*.35+uT*1.3)*.05+cos(position.z*.42+uT*1.1)*.05;");};W3.water.material.needsUpdate=true;}
function g3Grass(scene){var rnd=mulberry(777),N=G3.q>1?5200:3200;
 var g=new THREE.BufferGeometry(),v=[],c=[];function blade(ox,oz,a,h,w){var ca=Math.cos(a),sa=Math.sin(a);v.push(ox-ca*w,0,oz-sa*w, ox+ca*w,0,oz+sa*w, ox,h,oz);}
 for(var i=0;i<5;i++){blade((i-2)*.07,(i%2?.06:-.06),i*1.3,.45+(i%3)*.12,.045);}
 g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
 var mat=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide,vertexColors:false});
 mat.onBeforeCompile=function(sh){sh.uniforms.uT=G3.uT;sh.vertexShader="uniform float uT;\n"+sh.vertexShader.replace("#include <begin_vertex>","vec3 transformed=vec3(position);float sw=sin(uT*1.9+instanceMatrix[3].x*.45+instanceMatrix[3].z*.31)*.2*position.y;transformed.x+=sw;transformed.z+=sw*.6;");};
 var m=new THREE.InstancedMesh(g,mat,N),d=new THREE.Object3D(),col=new THREE.Color(),n=0,tries=0;
 while(n<N&&tries<N*6){tries++;var x=(rnd()*2-1)*(HALF-14),z=(rnd()*2-1)*(HALF-14);var h=hAt(x,z);if(h<.45||h>7)continue;if(Math.hypot(x,z)<13)continue;var bad=false;for(var s=0;s<SITES.length;s++){if(Math.hypot(x-SITES[s].x,z-SITES[s].z)<SITES[s].r+1){bad=true;break;}}if(bad)continue;if(Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+3)continue;
  d.position.set(x,h-.02,z);d.rotation.set(0,rnd()*TAU,0);var sc=.7+rnd()*.9;d.scale.set(sc,sc*(.8+rnd()*.7),sc);d.updateMatrix();m.setMatrixAt(n,d.matrix);col.setHSL(.2+rnd()*.07,.45+rnd()*.2,.26+rnd()*.14);m.setColorAt(n,col);n++;}
 m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.receiveShadow=true;scene.add(m);G3.grass=m;}
function g3Clouds(scene){var rnd=mulberry(4242),mat=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.92,fog:false});G3.cm=mat;
 for(var i=0;i<16;i++){var g=new THREE.Group(),k=3+Math.floor(rnd()*3);for(var j=0;j<k;j++){var s=new THREE.Mesh(new THREE.IcosahedronGeometry(10+rnd()*9,1),mat);s.position.set((j-k/2)*14+rnd()*6,rnd()*4,rnd()*10);s.scale.set(1.5,.55,1);g.add(s);}
  g.position.set((rnd()*2-1)*340,95+rnd()*35,(rnd()*2-1)*340);scene.add(g);G3.clouds.push(g);}}
function g3Motes(scene){var N=170,pos=new Float32Array(N*3),rnd=mulberry(99);G3.mp=[];for(var i=0;i<N;i++){G3.mp.push({x:(rnd()*2-1)*30,y:rnd()*7+.3,z:(rnd()*2-1)*30,p:rnd()*TAU,s:.3+rnd()*.8});}
 var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));
 var cv=document.createElement('canvas');cv.width=cv.height=32;var cx=cv.getContext('2d'),gr=cx.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,32,32);
 var m=new THREE.PointsMaterial({map:new THREE.CanvasTexture(cv),color:0xd8ff70,size:.28,sizeAttenuation:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
 G3.motes=new THREE.Points(g,m);G3.motes.frustumCulled=false;scene.add(G3.motes);}
function g3Update(dt,time,dl,px,pz){G3.uT.value=time;
 for(var i=0;i<G3.clouds.length;i++){var c=G3.clouds[i];c.position.x+=dt*(2+i%3);if(c.position.x-px>340)c.position.x-=680;if(c.position.x-px<-340)c.position.x+=680;if(Math.abs(c.position.z-pz)>340)c.position.z=pz-Math.sign(c.position.z-pz)*330;}
 if(G3.cm){G3.cm.color.setHex(0x2a3250).lerp(new THREE.Color(0xffffff),dl);G3.cm.opacity=.55+.4*dl;}
 if(G3.motes){var a=G3.motes.geometry.attributes.position,ar=a.array;for(var j=0;j<G3.mp.length;j++){var p=G3.mp[j];p.p+=dt*p.s;var x=p.x+Math.sin(p.p*1.3)*1.2,z=p.z+Math.cos(p.p*.9)*1.2,y=p.y+Math.sin(p.p*1.7)*.5;
   var wx=((x-px+45)%60+60)%60-30,wz=((z-pz+45)%60+60)%60-30;ar[j*3]=px+wx;ar[j*3+1]=y+hAt(px+wx,pz+wz);ar[j*3+2]=pz+wz;}
  a.needsUpdate=true;var night=1-dl;G3.motes.material.opacity=.15+.75*night;G3.motes.material.size=.1+.22*night;G3.motes.material.color.setHex(night>.5?0xd8ff70:0xfff4d0);}}
function cycleQuality(){var q=(g3Quality()+1)%3;g3SetQuality(q);toast("Graphismes modifiés : relancez le jeu (Retour au titre) pour les appliquer.",3500);renderModal();}
