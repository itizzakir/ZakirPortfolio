import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "../../lib/motion";
import { readTheme, themeColors } from "../../lib/theme";

/* Thousands of points that rebuild themselves into a new shape every few seconds
   and scatter away from the pointer. */
const vertex = `
attribute vec3 from; attribute vec3 to; attribute float seed;
uniform float uMix, uTime, uSize; uniform vec2 uMouse;
varying float vSeed;
void main(){
  float m = clamp(uMix * 1.5 - seed * .5, 0., 1.);
  m = m*m*(3.-2.*m);
  vec3 p = mix(from, to, m);
  float burst = sin(m * 3.14159);
  p += vec3(sin(seed*91.), cos(seed*57.), sin(seed*33.)) * burst * 1.4;
  p += .025 * vec3(sin(uTime + seed*40.), cos(uTime*.8 + seed*70.), 0.);
  vec2 d = p.xy - uMouse;
  float push = smoothstep(1.1, 0., length(d));
  p.xy += normalize(d + .0001) * push * .7;
  p.z += push * 1.2;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.5 + seed) * (8. / -mv.z);
  vSeed = seed;
}`;
const fragment = `
precision mediump float; uniform vec3 uA, uB, uC; varying float vSeed;
void main(){
  float a = smoothstep(.5, .1, length(gl_PointCoord - .5));
  vec3 c = vSeed < .55 ? uA : vSeed < .8 ? uB : uC;
  gl_FragColor = vec4(c, a * .9);
}`;

function textPoints(text, count) {
  const c = document.createElement("canvas");
  c.width = 600;
  c.height = 400;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.font = `800 ${text.length > 2 ? 190 : 270}px "Bricolage Grotesque Variable", sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 300, 200);
  const data = g.getImageData(0, 0, 600, 400).data;
  const filled = [];
  for (let y = 0; y < 400; y += 2) for (let x = 0; x < 600; x += 2) if (data[(y * 600 + x) * 4 + 3] > 128) filled.push([x, y]);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [x, y] = filled[(Math.random() * filled.length) | 0] || [300, 200];
    out.set([(x - 300) / 100 + Math.random() * 0.02, (200 - y) / 100 + Math.random() * 0.02, (Math.random() - 0.5) * 0.35], i * 3);
  }
  return out;
}

function globePoints(count) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    out.set([Math.cos(a) * r * 2, y * 2, Math.sin(a) * r * 2], i * 3);
  }
  return out;
}

export default function Particles() {
  const ref = useRef(null);

  useEffect(() => {
    const host = ref.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      return undefined;
    }
    const small = window.innerWidth < 900;
    const count = small ? 3500 : 11000;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 8;

    const shapes = [textPoints("ZH", count), globePoints(count), textPoints("{ }", count), textPoints("JAVA", count)];
    const start = new Float32Array(count * 3).map(() => (Math.random() - 0.5) * 14);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute("from", new THREE.BufferAttribute(start, 3));
    geo.setAttribute("to", new THREE.BufferAttribute(shapes[0].slice(), 3));
    geo.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(count).map(() => Math.random()), 1));
    const uniforms = {
      uMix: { value: reduced ? 1 : 0 },
      uTime: { value: 0 },
      uSize: { value: (small ? 2.6 : 3) * renderer.getPixelRatio() },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uA: { value: new THREE.Vector3() },
      uB: { value: new THREE.Vector3() },
      uC: { value: new THREE.Vector3() },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader: vertex, fragmentShader: fragment,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, material);
    points.frustumCulled = false;
    scene.add(points);

    const recolor = () => {
      const [fg, b, c] = themeColors("--paper", "--coral", "--lilac");
      uniforms.uA.value.set(...fg);
      uniforms.uB.value.set(...c);
      uniforms.uC.value.set(...b);
      // Additive glow disappears on a light background.
      material.blending = readTheme().mode === "light" ? THREE.NormalBlending : THREE.AdditiveBlending;
      renderer.render(scene, camera);
    };
    recolor();
    window.addEventListener("themechange", recolor);

    let index = 0;
    let next;
    const morph = () => {
      index = (index + 1) % shapes.length;
      geo.attributes.from.array.set(geo.attributes.to.array);
      geo.attributes.to.array.set(shapes[index]);
      geo.attributes.from.needsUpdate = geo.attributes.to.needsUpdate = true;
      uniforms.uMix.value = 0;
      gsap.to(uniforms.uMix, { value: 1, duration: 2.2, ease: "power2.inOut" });
      next = gsap.delayedCall(5, morph);
    };
    if (!reduced) {
      gsap.to(uniforms.uMix, { value: 1, duration: 2.4, delay: 0.1, ease: "power2.inOut" });
      next = gsap.delayedCall(5, morph);
    }

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const halfH = Math.tan(THREE.MathUtils.degToRad(22.5)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      const wide = w >= 900;
      points.position.set(wide ? halfW * 0.46 : halfW * 0.45, wide ? halfH * 0.12 : halfH * 0.52, 0);
      points.scale.setScalar(wide ? Math.min(1, halfW / 6) * 1.05 : halfW / 5);
      renderer.render(scene, camera);
    };

    const mouse = new THREE.Vector2(99, 99);
    const move = (e) => {
      const r = host.getBoundingClientRect();
      const halfH = Math.tan(THREE.MathUtils.degToRad(22.5)) * camera.position.z;
      const x = (((e.clientX - r.left) / r.width) * 2 - 1) * halfH * camera.aspect;
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1) * halfH;
      mouse.set((x - points.position.x) / points.scale.x, (y - points.position.y) / points.scale.y);
    };

    let visible = true;
    const tick = (time) => {
      if (!visible || document.documentElement.classList.contains("fx-running")) return;
      uniforms.uTime.value = time;
      uniforms.uMouse.value.lerp(mouse, 0.12);
      points.rotation.y = Math.sin(time * 0.35) * 0.28;
      renderer.render(scene, camera);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    const ro = new ResizeObserver(resize);
    io.observe(host);
    ro.observe(host);
    if (!reduced) {
      gsap.ticker.add(tick);
      window.addEventListener("pointermove", move);
    }
    return () => {
      next?.kill();
      window.removeEventListener("themechange", recolor);
      gsap.killTweensOf(uniforms.uMix);
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
      io.disconnect();
      ro.disconnect();
      geo.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={ref} className="particles" aria-hidden="true" />;
}
