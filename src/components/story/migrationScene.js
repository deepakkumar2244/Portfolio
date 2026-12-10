import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { atmosphere, composite, quadVertex } from './migrationShaders';

const assets = [
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_095523_42e38021-e282-4bb1-9303-f7ee82c85b4a.png&w=1536&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_095521_f376c2d9-751b-4b1a-a09d-8c84ee677b5f.png&w=2048&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_095524_28275d06-1b89-4b33-b2a0-6b9ffaf2b33b.png&w=1080&q=85",
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_095527_80891eb5-dcaa-4e09-8837-1085b8aca7af.png&w=1024&q=85",
  "https://cdn.jsdelivr.net/gh/MahumSamar/sky-creatures-models@v1/goose-vortex.glb",
  "https://cdn.jsdelivr.net/gh/MahumSamar/sky-creatures-models@v1/goose-low.glb",
  "https://cdn.jsdelivr.net/gh/MahumSamar/sky-creatures-models@v1/bunting.glb",
  "https://cdn.jsdelivr.net/gh/MahumSamar/sky-creatures-models@v1/owl.glb"
];
export const STOPS = [0, 3, 10, 16];
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x=clamp(x); return x*x*(3-2*x); };
const V = (x, y, z) => new THREE.Vector3(x,y,z);
const curve = (points) => new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
const paths = [
  curve([[0,-16.14,0],[0,-10.8,0],[.1,-7.96,0]]),
  curve([[0,0,15],[.9,.35,10],[2,-.45,7],[.2,-.8,6]]),
  curve([[0,12,17],[-1,6,10],[.2,2,5],[1,-4,2]]),
  curve([[0,0,23],[.4,.3,13],[1,-.2,4],[-.3,-1.2,-3],[-1,-2.4,-5]]),
];
const targets = [
  curve([[0,-9.35,0],[0,-5.3,0],[0,-.56,0]]),
  curve([[0,.3,0],[.6,.9,-2],[1.1,-.2,-5]]),
  curve([[0,7,0],[0,1,-4],[0,-2,-6]]),
  curve([[0,0,-3],[0,.2,-6],[0,1.6,-9]]),
];

const seeded = (seed) => () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const rand = seeded(359);
const up = V(0,1,0);
const TAU = Math.PI * 2;

function birdShape() {
  const p = [ .74,.02,0, .2,-.06,-.058, .2,-.06,.058,
    .4,.012,0, -.33,.008,-.077, -.33,.008,.077,
    .36,0,0, -.08,-.022,-.54, -.30,0,-.21,
    .36,0,0, -.08,-.022,.54, -.30,0,.21,
    -.17,.0,-.07, -.52,.018,-.11, -.51,.018,.11,
    -.17,.0,-.07, -.51,.018,.11, -.17,0,.07 ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.computeVertexNormals();
  return geo;
}
function makeFlock(count, kind) {
  const clock = { value: 0 };
  const strength = kind === 3 ? .08 : .16;
  const geo = birdShape();
  const material = new THREE.MeshLambertMaterial({
    color: kind === 0 ? 0x737174 : 0xc5c4c4,
    emissive: 0x221f22, side: THREE.DoubleSide,
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.uFlapTime = clock;
    shader.vertexShader = 'attribute float aPhase; uniform float uFlapTime;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float flap = sin(uFlapTime * ${kind === 3 ? '6.0' : '11.0'} * (.83+.3*fract(aPhase*.37)) + aPhase);
      transformed.y += ${strength.toFixed(2)} * pow(clamp(abs(position.z)*2.,0.,1.),1.5) * flap;
      transformed.z *= 1.-.12*max(0.,flap)*abs(position.z);
    `);
  };
  material.customProgramCacheKey = () => 'northline-'+kind;
  const makeAttributes = g => g.setAttribute('aPhase',new THREE.InstancedBufferAttribute(Float32Array.from({length:count},(_,i)=>i*.317),1));
  makeAttributes(geo);
  const mesh = new THREE.InstancedMesh(geo, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  const random = seeded(87+kind);
  const data = Array.from({length:count},()=>Array.from({length:7},random));
  return { clock, mesh, data, makeAttributes, material };
}

function useModel(flock, gltf, isOwl, textures, geometries) {
  let source;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o=>{ if(!source && o.isMesh) source=o; });
  if (!source) return;
  const geometry = source.geometry.clone();
  Object.entries(geometry.attributes).forEach(([key,attr])=>{
    if(attr.isFloat16BufferAttribute || attr.isInterleavedBufferAttribute || !(attr.array instanceof Float32Array)){
      const values = new Float32Array(attr.count * attr.itemSize);
      for(let i=0;i<attr.count;i++) for(let j=0;j<attr.itemSize;j++) values[i*attr.itemSize+j]=attr.getComponent(i,j);
      geometry.setAttribute(key,new THREE.BufferAttribute(values,attr.itemSize));
    }
  });
  geometry.applyMatrix4(source.matrixWorld);
  if(isOwl) geometry.rotateX(Math.PI/2).rotateY(Math.PI/2);
  geometry.center();
  geometry.computeBoundingBox();
  const size=geometry.boundingBox.getSize(V(0,0,0));
  if(size.z < Math.max(size.x,size.y)*.5) {
    if(size.x >= size.y) geometry.rotateY(Math.PI/2);
    else geometry.rotateX(Math.PI/2);
    geometry.center();
    geometry.computeBoundingBox();
  }
  const width=geometry.boundingBox.max.z-geometry.boundingBox.min.z;
  if(width>0) geometry.scale(1/width,1/width,1/width);
  geometry.computeVertexNormals();
  flock.makeAttributes(geometry);
  geometries.add(geometry);
  flock.mesh.geometry=geometry;
  const map=source.material?.map;
  if(map) { textures.add(map); flock.material.map=map; flock.material.needsUpdate=true; }
}

function particles(count, index) {
  const positions = new Float32Array(count*3);
  for(let i=0;i<positions.length;i+=3){
    positions[i]=(rand()-.5)*31;
    positions[i+1]=(rand()-.5)*22-(index===0 ? 6:0);
    positions[i+2]=(rand()-.5)*42;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const material = new THREE.PointsMaterial({
    color: 0xe9e6e4, size: index===0?.026:.045, opacity:.6, transparent:true, depthWrite:false,
  });
  const p=new THREE.Points(geometry,material);
  return p;
}

export function startMigration(canvas, onReady) {
  const renderer=new THREE.WebGLRenderer({canvas, antialias:false, alpha:false, powerPreference:'low-power'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const compact=matchMedia('(pointer: coarse)').matches || innerWidth<744;
  renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1.15:1.45));
  const dummy=new THREE.DataTexture(new Uint8Array([139,139,139,255]),1,1);
  dummy.needsUpdate=true;
  const textures=new Set([dummy]), geometries=new Set(), materials=new Set();
  const plane=new THREE.PlaneGeometry(2,2);
  geometries.add(plane);
  const passCamera=new THREE.Camera();
  const layers=Array.from({length:4},(_,chapter)=>{
    const scene=new THREE.Scene(), sky=new THREE.Scene();
    scene.fog=new THREE.Fog(chapter===0?0x5d5a5e:0x464349,chapter===0?7:11,chapter===0?22:50);
    scene.add(new THREE.HemisphereLight(0xf3f2f3,0x9a979c,1.66));
    const sun=new THREE.DirectionalLight(0xfffcf6,1.45);
    sun.position.set(2,6,-1); scene.add(sun);
    const groups=(chapter===3 ? [makeFlock(compact?24:45,3),makeFlock(36,2),makeFlock(12,3)] :
      [makeFlock([compact?540:1120,90,44][chapter],chapter)]);
    groups.forEach(({mesh})=>{scene.add(mesh);geometries.add(mesh.geometry);materials.add(mesh.material);});
    const snow=particles(compact?420:820,chapter);
    scene.add(snow); geometries.add(snow.geometry); materials.add(snow.material);
    const air=new THREE.ShaderMaterial({
      vertexShader:quadVertex,fragmentShader:atmosphere,depthWrite:false,depthTest:false,
      uniforms:{chapter:{value:chapter},phase:{value:0},time:{value:0},aspect:{value:1},art:{value:dummy},moon:{value:dummy},frost:{value:dummy},
        hasArt:{value:false},hasMoon:{value:false},hasFrost:{value:false}},
    });
    const screen=new THREE.Mesh(plane,air); screen.frustumCulled=false; sky.add(screen); materials.add(air);
    const camera=new THREE.PerspectiveCamera(chapter===0?54:46,1,.08,110);
    if(chapter===0) camera.up.set(0,0,-1);
    return {scene,sky,camera,groups,snow,air};
  });
  const assetState={loaded:0, failed:0};
  let disposed=false, frame=0, fitted=false, previous=0, elapsed=0, scrub=0, desired=0, running=false, onScreen=false;
  const finish=(ok)=>{ if(ok)assetState.loaded++;else assetState.failed++;canvas.dataset.assets=`${assetState.loaded}/8`; };
  const loader=new THREE.TextureLoader();
  [[0,[0,3],'art','hasArt'],[1,[1],'moon','hasMoon'],[2,[2],'art','hasArt'],[3,[3],'frost','hasFrost']].forEach(([i,chapters,key,ready])=>{
    loader.load(assets[i],(texture)=>{
      if(disposed){texture.dispose();return;}
      textures.add(texture);
      texture.colorSpace=THREE.NoColorSpace;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      chapters.forEach(ch=>{layers[ch].air.uniforms[key].value=texture;layers[ch].air.uniforms[ready].value=true;});
      finish(true);
    },undefined,()=>{ if(!disposed)finish(false); });
  });
  const models=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  [
    [4,[layers[0].groups[0]]],
    [5,[layers[1].groups[0],layers[2].groups[0],layers[3].groups[1]]],
    [6,[layers[3].groups[0]]],[7,[layers[3].groups[2]]],
  ].forEach(([i,flocks])=>models.load(assets[i],gltf=>{
    const assetsOnModel=new Set();
    gltf.scene.traverse(object=>{
      if(!object.isMesh)return;
      assetsOnModel.add(object.geometry);
      const original=Array.isArray(object.material)?object.material:[object.material];
      original.filter(Boolean).forEach(mat=>{assetsOnModel.add(mat);Object.values(mat).filter(v=>v?.isTexture).forEach(t=>assetsOnModel.add(t));});
    });
    if(!disposed) { flocks.forEach(f=>useModel(f,gltf,i===7,textures,geometries)); finish(true); }
    assetsOnModel.forEach(resource=>{ if(!textures.has(resource))resource.dispose(); });
  },undefined,()=>{ if(!disposed)finish(false); }));

  const from = new THREE.WebGLRenderTarget(1,1);
  const to = new THREE.WebGLRenderTarget(1,1);
  const uniforms={fromScene:{value:from.texture},toScene:{value:to.texture},blend:{value:0},mode:{value:0},aspect:{value:1},
    time:{value:0},cursor:{value:new THREE.Vector2(.5,.5)},wind:{value:new THREE.Vector2()},strength:{value:compact?0:1}};
  const postMaterial=new THREE.ShaderMaterial({vertexShader:quadVertex,fragmentShader:composite,uniforms,depthWrite:false,depthTest:false});
  const post=new THREE.Scene();
  const quad=new THREE.Mesh(plane,postMaterial);quad.frustumCulled=false;post.add(quad);
  materials.add(postMaterial);
  const cursor=new THREE.Vector2(.5,.5), pointer=new THREE.Vector2(.5,.5), force=new THREE.Vector2();
  const pos=V(0,0,0), aim=V(0,0,0), direction=V(0,0,0), side=V(0,0,0), normal=V(0,0,0);
  const matrix=new THREE.Matrix4(), size=V(1,1,1);
  const dimensions=new THREE.Vector2();

  function resize() {
    const w=canvas.clientWidth || innerWidth,h=canvas.clientHeight || innerHeight;
    renderer.setSize(w,h,false);
    renderer.getDrawingBufferSize(dimensions);
    from.setSize(dimensions.x,dimensions.y); to.setSize(dimensions.x,dimensions.y);
    uniforms.aspect.value=w/h;
    layers.forEach(({camera,air})=>{camera.aspect=w/h;camera.updateProjectionMatrix();air.uniforms.aspect.value=w/h;});
  }

  function draw(chapter,target) {
    const {camera,scene,sky,air,groups,snow}=layers[chapter];
    const phase=clamp((scrub-STOPS[chapter])/([3,7,6,10][chapter]));
    paths[chapter].getPointAt(smooth(phase),pos);
    targets[chapter].getPointAt(smooth(phase),aim);
    const px = compact ? 0:(cursor.x-.5), py = compact ? 0:(cursor.y-.5);
    camera.position.set(pos.x+px*.95,pos.y+py*.36,pos.z);
    camera.lookAt(aim.x+px*.8,aim.y+py*.55,aim.z);
    camera.rotateZ(px*.05);
    air.uniforms.phase.value=phase;air.uniforms.time.value=elapsed;
    snow.rotation.y=elapsed*.016;snow.position.y=-((elapsed*.2)%2);
    groups.forEach(({mesh,data,clock},group)=>{
      clock.value=elapsed;
      mesh.visible=chapter!==3 || group===0 || phase>[0,.36,.61][group];
      if(!mesh.visible)return;
      for(let i=0;i<data.length;i++){
        const [a,b,c,d,e,f,g]=data[i];
        let scale;
        if(chapter===0){
          const angle=TAU*(a+elapsed*(.034+b*.036))+Math.sin(c*7.+elapsed*.6)*.09;
          const radius=2.95+Math.pow(c,.65)*5.25;
          pos.set(Math.cos(angle)*radius,(d-.5)*9-4.9+Math.sin(angle*2+e*7)*.38,Math.sin(angle)*radius);
          direction.set(-Math.sin(angle),.03*Math.sin(angle*3),Math.cos(angle));
          scale=.16+f*.42;
        } else if(chapter===2){
          const team=i<22?-1:1,n=i%22,rank=Math.ceil(n/2);
          const angle=elapsed*.12+team*2.2;
          pos.set(team*4.6+Math.sin(angle)*4.4+(n===0?0:(n%2?1:-1))*rank*.29,
            2.8+team*1.6+Math.sin(elapsed*.8+i*.1)*.16, -1.8+Math.cos(angle)*4.8-rank*.49);
          direction.set(Math.cos(angle),.02,-Math.sin(angle)).normalize();
          scale=.38+g*.19;
        } else {
          const z=chapter===3 ? [-1,-6,-9][group]:-5;
          pos.set((a-.5)*(chapter===3?12:17)+Math.sin(elapsed*.19+b*6)*2.1,
            (b-.5)*6+Math.sin(elapsed*.8+c*7)*.22, z+(d-.5)*9+Math.sin(elapsed*.33+e)*1.1);
          direction.set(.72, .035*Math.sin(elapsed+c), -.68).normalize();
          scale=(chapter===3?[.37,.73,1.47][group]:.43)*(f*.45+.76);
          if(chapter===3)scale*=smooth((phase-[0,.36,.61][group])*6+.11);
        }
        side.crossVectors(direction,up).normalize(); normal.crossVectors(side,direction).normalize();
        matrix.makeBasis(direction,normal,side);matrix.scale(size.setScalar(scale));matrix.setPosition(pos);
        mesh.setMatrixAt(i,matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    });
    renderer.setRenderTarget(target);
    renderer.autoClear=true;
    renderer.render(sky,passCamera);
    renderer.clearDepth();
    renderer.autoClear=false;
    renderer.render(scene,camera);
    renderer.autoClear=true;
  }

  function tick(now) {
    frame=0;
    if(!running || disposed)return;
    const dt=previous?Math.min(.05,(now-previous)/1000):0;previous=now;
    elapsed+=dt; scrub+=(desired-scrub)*(1-Math.exp(-dt*6));
    cursor.lerp(pointer,.065);
    uniforms.cursor.value.copy(cursor);
    uniforms.wind.value.lerp(force,.12);force.multiplyScalar(.90);
    uniforms.time.value=elapsed;
    let section = STOPS.reduce((n, stop, i)=>scrub>=stop?i:n,0);
    let mode=0, amount=0;
    for(let i=1;i<4;i++){
      const range=i===3?.94:.75;
      if(Math.abs(scrub-STOPS[i])<range){ section=i-1;mode=i;amount=smooth((scrub-STOPS[i]+range)/(2*range));break; }
    }
    draw(section,from);
    if(mode)draw(section+1,to);
    uniforms.mode.value=mode;uniforms.blend.value=amount;
    renderer.setRenderTarget(null);renderer.render(post,passCamera);
    canvas.dataset.chapter=String(section+1);
    if(!fitted){fitted=true;onReady();}
    frame=requestAnimationFrame(tick);
  }

  resize();
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const vis=()=>{
    running=onScreen && !document.hidden;
    canvas.dataset.running=String(running);
    if(!running){cancelAnimationFrame(frame);frame=0;previous=0;}
    else if(!frame)frame=requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange',vis);
  const viewport=new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting && entry.intersectionRatio>.01;
    if(onScreen){scrub=desired;}
    vis();
  },{threshold:.01});
  viewport.observe(canvas);
  return {
    seek(value,jump=false){desired=value;if(jump)scrub=value;},
    point(x,y){
      if(compact)return;
      force.set(THREE.MathUtils.clamp((x-pointer.x)*19,-1,1),THREE.MathUtils.clamp((y-pointer.y)*19,-1,1));
      pointer.set(x,y);
    },
    dispose(){
      disposed=true;cancelAnimationFrame(frame);observer.disconnect();viewport.disconnect();document.removeEventListener('visibilitychange',vis);
      from.dispose();to.dispose();textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();
    },
  };
}
