import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ASYNC_SHAPES, SHAPES } from './shapes';

/**
 * Fixed full-screen particle field driven by scroll.
 * Every element in <main> with data-shape="<name>" is a stop; while scrolling
 * between two stops the cloud morphs from one shape to the next.
 * Optional data-x / data-y (world units), data-scale and data-mscale (phones) position the shape.
 */

const vertexShader = /* glsl */ `
  uniform float uMix;
  uniform float uIntro;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uFromOffset;
  uniform vec3 uToOffset;
  uniform float uFromScale;
  uniform float uToScale;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aDust;
  attribute float aRand;
  varying float vRand;
  varying float vAlpha;

  float ease(float t) { return t * t * (3.0 - 2.0 * t); }

  void main() {
    float r = aRand;
    float t = ease(clamp((uMix - r * 0.35) / 0.65, 0.0, 1.0));
    vec3 a = aFrom * uFromScale + uFromOffset;
    vec3 b = aTo * uToScale + uToOffset;
    vec3 p = mix(a, b, t);

    // swirl while in transit
    float transit = sin(t * 3.14159);
    p += vec3(sin(r * 40.0 + uTime), cos(r * 31.0 + uTime * 0.8), sin(r * 23.0 + uTime * 0.6)) * transit * 0.9;

    // idle breathing
    p += vec3(sin(uTime * 0.6 + r * 50.0), cos(uTime * 0.5 + r * 70.0), sin(uTime * 0.4 + r * 30.0)) * 0.022;

    // on load, particles gather out of the dust
    float intro = ease(clamp((uIntro - r * 0.45) / 0.55, 0.0, 1.0));
    p = mix(aDust, p, intro);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + r * 1.1) * uPixelRatio * (10.0 / -mv.z);
    vRand = r;
    vAlpha = smoothstep(-22.0, -7.0, mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vRand;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity * (0.5 + vRand * 0.5));
  }
`;

const num = (v, d) => (v === undefined || v === '' ? d : Number(v));

export default function ParticleField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.innerWidth < 760;
    const N = mobile ? 14000 : 30000;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 10;

    // Build every shape once; morphing just swaps which two buffers feed aFrom/aTo.
    const buffers = {};
    Object.entries(SHAPES).forEach(([name, fn]) => {
      buffers[name] = new THREE.BufferAttribute(fn(N), 3);
    });
    // Image-based shapes load async; until then they borrow the dust cloud.
    Object.keys(ASYNC_SHAPES).forEach((name) => { buffers[name] = buffers.dust; });
    const randArr = new Float32Array(N);
    for (let i = 0; i < N; i++) randArr[i] = Math.random();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', buffers.dust); // bounding volume only
    geometry.setAttribute('aDust', buffers.dust);
    geometry.setAttribute('aFrom', buffers.dust);
    geometry.setAttribute('aTo', buffers.dust);
    geometry.setAttribute('aRand', new THREE.BufferAttribute(randArr, 1));

    const uniforms = {
      uMix: { value: 0 },
      uIntro: { value: reduceMotion ? 1 : 0 },
      uTime: { value: 0 },
      uSize: { value: mobile ? 1.8 : 1.45 },
      uPixelRatio: { value: dpr },
      uFromOffset: { value: new THREE.Vector3() },
      uToOffset: { value: new THREE.Vector3() },
      uFromScale: { value: 1 },
      uToScale: { value: 1 },
      uColor: { value: new THREE.Color('#ffffff') },
      uOpacity: { value: 1 },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    const group = new THREE.Group();
    group.add(points);
    scene.add(group);

    // Theme
    const applyTheme = () => {
      const cs = getComputedStyle(document.body);
      const light = document.body.dataset.theme === 'light';
      uniforms.uColor.value.set(cs.getPropertyValue('--text').trim() || '#ffffff');
      uniforms.uOpacity.value = light ? 0.75 : 1;
      material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      material.needsUpdate = true;
    };
    applyTheme();
    const themeObs = new MutationObserver(applyTheme);
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });

    // Stops: one per [data-shape] section
    let stops = [];
    let fit = { scale: 1, xMul: 1 };
    const measure = () => {
      const vh = window.innerHeight;
      const aspect = window.innerWidth / vh;
      fit = { scale: Math.min(1, Math.max(0.42, aspect / 1.55)), xMul: aspect < 1 ? 0 : Math.min(1, aspect / 1.6) };
      stops = Array.from(document.querySelectorAll('main [data-shape]')).map((el) => {
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const h = el.offsetHeight;
        return {
          y: top + (Math.min(h, vh) - vh) / 2,
          shape: el.dataset.shape,
          offset: new THREE.Vector3(num(el.dataset.x, 0) * fit.xMul, num(el.dataset.y, 0), 0),
          // data-mscale: explicit scale for portrait (phone) screens
          scale: aspect < 1 && el.dataset.mscale ? Number(el.dataset.mscale) : num(el.dataset.scale, 1) * fit.scale,
        };
      });
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      measure();
    };
    resize();
    window.addEventListener('resize', resize);
    const main = document.querySelector('main');
    const ro = new ResizeObserver(measure);
    if (main) ro.observe(main);

    let segment = -1;
    let ready = Object.keys(ASYNC_SHAPES).length === 0;
    let disposed = false;
    Promise.all(
      Object.entries(ASYNC_SHAPES).map(([name, fn]) =>
        fn(N).then((arr) => { buffers[name] = new THREE.BufferAttribute(arr, 3); })
      )
    )
      .catch(() => {})
      .finally(() => {
        if (disposed) return;
        ready = true;
        segment = -1; // rebind aFrom/aTo with the freshly loaded buffers
      });
    const setSegment = (i) => {
      if (i === segment || !stops.length) return;
      segment = i;
      const a = stops[i];
      const b = stops[Math.min(i + 1, stops.length - 1)];
      geometry.setAttribute('aFrom', buffers[a.shape] || buffers.dust);
      geometry.setAttribute('aTo', buffers[b.shape] || buffers.dust);
    };

    const pointer = { x: 0, y: 0 };
    const onPointer = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const clock = new THREE.Clock();
    let raf = 0;
    let mixSmooth = 0;
    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      uniforms.uTime.value = t;
      if (ready && uniforms.uIntro.value < 1) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.6);

      if (stops.length) {
        const y = window.scrollY;
        let i = 0;
        while (i < stops.length - 2 && y >= stops[i + 1].y) i++;
        const a = stops[i];
        const b = stops[Math.min(i + 1, stops.length - 1)];
        const raw = b.y > a.y ? (y - a.y) / (b.y - a.y) : 0;
        const target = THREE.MathUtils.smoothstep(Math.min(Math.max(raw, 0), 1), 0.12, 0.88);
        setSegment(i);
        mixSmooth += (target - mixSmooth) * Math.min(1, dt * 8);
        if (Math.abs(target - mixSmooth) < 0.001) mixSmooth = target;
        uniforms.uMix.value = mixSmooth;
        uniforms.uFromOffset.value.copy(a.offset);
        uniforms.uToOffset.value.copy(b.offset);
        uniforms.uFromScale.value = a.scale;
        uniforms.uToScale.value = b.scale;
      }

      group.rotation.y += (pointer.x * 0.22 + Math.sin(t * 0.15) * 0.08 - group.rotation.y) * 0.05;
      group.rotation.x += (pointer.y * 0.12 - group.rotation.x) * 0.05;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      themeObs.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="particle-field" ref={mountRef} aria-hidden="true" />;
}
