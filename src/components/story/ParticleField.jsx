
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SHAPES } from './shapes';

const vertexShader = `
  uniform float uMix, uTime, uSize, uPixelRatio, uMotion;
  uniform vec3 uFromOffset, uToOffset;
  uniform float uFromScale, uToScale;
  uniform mat3 uRotation;
  attribute vec3 aFrom, aTo;
  attribute float aRand;
  varying float vRand, vAlpha;

  void main() {
    float r = aRand;
    float raw = clamp((uMix - r * 0.24) / 0.76, 0.0, 1.0);
    float t = raw * raw * (3.0 - 2.0 * raw);
    vec3 p = uRotation * mix(aFrom * uFromScale, aTo * uToScale, t);
    float transit = sin(t * 3.14159265) * uMotion;
    p += vec3(sin(r * 40.0 + uTime), cos(r * 31.0 + uTime * .8), sin(r * 23.0 + uTime * .6)) * transit * .20;
    p += vec3(sin(uTime * .6 + r * 50.0), cos(uTime * .5 + r * 70.0), sin(uTime * .4 + r * 30.0)) * .017 * uMotion;

    vec4 mv = modelViewMatrix * vec4(p + mix(uFromOffset, uToOffset, uMix), 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.45 + r * 1.1) * uPixelRatio * (10.0 / -mv.z);
    vRand = r;
    vAlpha = smoothstep(-22.0, -7.0, mv.z);
  }
`;
const fragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform vec4 uClip;
  varying float vRand, vAlpha;
  void main() {
    float d = length(gl_PointCoord - .5);
    if (d > .5) discard;
    vec2 distanceToEdge = (uClip.zw - abs(gl_FragCoord.xy - uClip.xy));
    float edge = smoothstep(0.0, 14.0, min(distanceToEdge.x, distanceToEdge.y));
    float soft = 1.0 - smoothstep(.05, .5, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity * edge * (.5 + vRand * .5));
  }
`;

const smooth = THREE.MathUtils.smoothstep;
const clamp = THREE.MathUtils.clamp;

function makeBuffers(stops, count) {
  return Object.fromEntries([...new Set(stops.map(el => el.dataset.shape))].map(name => {
    const buffer = new THREE.BufferAttribute(SHAPES[name](count), 3);
    const bounds = new THREE.Box3().setFromBufferAttribute(buffer);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    for (let i = 0; i < buffer.count; i++) buffer.setXYZ(i, buffer.getX(i) - center.x, buffer.getY(i) - center.y, buffer.getZ(i) - center.z);
    return [name, { buffer, size }];
  }));
}

export default function ParticleField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const story = mount?.closest('.story');
    if (!story) return undefined;
    const sections = [...story.querySelectorAll('[data-shape]')].filter(el => SHAPES[el.dataset.shape]);
    if (sections.length < 2) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return undefined; // The section text and links remain usable without WebGL.
    }
    mount.appendChild(renderer.domElement);
    mount.dataset.particlesReady = 'true';
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const count = window.innerWidth < 760 ? 12500 : 24500;
    const buffers = makeBuffers(sections, count);
    const rand = new Float32Array(count);
    for (let i = 0; i < count; i++) rand[i] = Math.random();

    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.z = 10;
    const scene = new THREE.Scene();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', buffers[sections[0].dataset.shape].buffer);
    geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    const uniforms = {
      uMix: { value: 0 }, uTime: { value: 0 }, uMotion: { value: 1 },
      uSize: { value: 1.5 }, uPixelRatio: { value: 1 },
      uFromOffset: { value: new THREE.Vector3() }, uToOffset: { value: new THREE.Vector3() },
      uFromScale: { value: 1 }, uToScale: { value: 1 },
      uClip: { value: new THREE.Vector4() }, uRotation: { value: new THREE.Matrix3() },
      uColor: { value: new THREE.Color() }, uOpacity: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    let width = 0, height = 0, dpr = 1, unit = 0;
    let stops = [], pair = -1, viewY = window.scrollY, frameId = 0, last = 0, time = 0;
    let tint = 1;
    const tilt = new THREE.Euler();
    const rotation = new THREE.Matrix4();
    const mouse = { x: 0, y: 0 };
    const refresh = () => {
      frameId = 0;
      const rawY = window.scrollY;
      const dt = last ? Math.min(.05, (performance.now() - last) / 1000) : 1 / 60;
      last = performance.now();
      const reduced = motion.matches;
      viewY += (rawY - viewY) * (1 - Math.exp(-dt * 16));
      if (Math.abs(rawY - viewY) < .25 || reduced) viewY = rawY;
      if (stops.length < 2) return;
      const storyRect = story.getBoundingClientRect();
      if (storyRect.bottom < 0 || storyRect.top > height) {
        mount.style.visibility = 'hidden';
        last = 0;
        return;
      }
      mount.style.visibility = 'visible';

      // Dampen the scroll position, not the mix. A buffer swap then starts where the previous pair ended.
      let i = 0;
      while (i < stops.length - 2 && viewY >= stops[i + 1].y) i++;
      const a = stops[i], b = stops[i + 1];
      let mix = smooth(clamp((viewY - a.y) / Math.max(1, b.y - a.y), 0, 1), .25, .75);
      if (reduced) mix = mix < .5 ? 0 : 1;
      if (pair !== i) {
        pair = i;
        geometry.setAttribute('aFrom', a.shape.buffer);
        geometry.setAttribute('aTo', b.shape.buffer);
        mount.dataset.particlePair = a.name + ':' + b.name;
      }
      const place = (stop, dest) => dest.set((stop.cx - width / 2) * unit, (height / 2 - stop.cy + viewY) * unit, 0);
      place(a, uniforms.uFromOffset.value);
      place(b, uniforms.uToOffset.value);
      uniforms.uMix.value = mix;
      uniforms.uFromScale.value = a.scale;
      uniforms.uToScale.value = b.scale;
      const lerp = THREE.MathUtils.lerp;
      const cx = lerp(a.cx, b.cx, mix), cy = lerp(a.cy, b.cy, mix) - viewY;
      const clipWidth = lerp(a.w, b.w, mix), clipHeight = lerp(a.h, b.h, mix);
      uniforms.uClip.value.set(cx * dpr, (height - cy) * dpr, clipWidth * .5 * dpr, clipHeight * .5 * dpr);
      uniforms.uOpacity.value = lerp(a.opacity, b.opacity, mix) * (1 - Math.sin(mix * Math.PI) * .30) * tint
        * smooth(storyRect.bottom, 0, height * .45);
      uniforms.uMotion.value = reduced ? 0 : 1;
      if (!reduced) time += dt;
      uniforms.uTime.value = time;
      tilt.x = reduced ? 0 : lerp(tilt.x, mouse.y * .055, .06);
      tilt.y = reduced ? 0 : lerp(tilt.y, mouse.x * .09 + Math.sin(time * .32) * .035, .06);
      uniforms.uRotation.value.setFromMatrix4(rotation.makeRotationFromEuler(tilt));
      renderer.render(scene, camera);
      if (!reduced && !document.hidden) frameId = requestAnimationFrame(refresh);
    };
    const queue = () => {
      if (!frameId && !document.hidden) frameId = requestAnimationFrame(refresh);
    };
    const measure = () => {
      width = mount.clientWidth;
      height = mount.clientHeight;
      if (!width || !height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      unit = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height;
      uniforms.uPixelRatio.value = dpr;
      uniforms.uSize.value = width < 760 ? 1.35 : 1.53;
      stops = sections.map(el => {
        const rect = el.getBoundingClientRect();
        const anchor = el.querySelector('[data-particle-anchor]')?.getBoundingClientRect();
        const w = anchor?.width || width * .75;
        const h = anchor?.height || height * .7;
        const cx = anchor ? anchor.left + w / 2 : width / 2;
        const cy = (anchor ? anchor.top + h / 2 : rect.top + Math.min(rect.height, height) / 2) + window.scrollY;
        const name = el.dataset.shape;
        const shape = buffers[name];
        const scale = Math.min(w * unit / shape.size.x, h * unit / shape.size.y) * (name === 'sphere' ? .78 : .84);
        return { name, shape, y: cy - height * .52, cx, cy, w, h, scale, opacity: Number(el.dataset.particleOpacity ?? '1') };
      });
      pair = -1;
      queue();
    };
    const updateTheme = () => {
      const light = document.body.dataset.theme === 'light';
      uniforms.uColor.value.set(light ? '#263b63' : '#e2ecff');
      tint = light ? .83 : 1;
      material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      material.needsUpdate = true;
      queue();
    };
    const theme = new MutationObserver(updateTheme);
    theme.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    const layout = new ResizeObserver(measure);
    layout.observe(story);
    const onPointer = event => {
      if (event.pointerType === 'touch' || !width || !height) return;
      mouse.x = (event.clientX / width - .5) * 2;
      mouse.y = (event.clientY / height - .5) * 2;
    };
    const onVisibility = () => {
      cancelAnimationFrame(frameId);
      frameId = last = 0;
      queue();
    };
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    motion.addEventListener('change', queue);
    measure();
    updateTheme();

    return () => {
      cancelAnimationFrame(frameId);
      travelCleanup();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };

    function travelCleanup() {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', queue);
      layout.disconnect();
      theme.disconnect();
    }
  }, []);

  return <div className="particle-field" ref={mountRef} aria-hidden="true" />;
}
