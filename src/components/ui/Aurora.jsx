import { useEffect, useRef } from "react";

import { isIntroDone, onIntroDone } from "../../lib/intro";
import { themeColors } from "../../lib/theme";

/* Full-bleed flowing light, drawn by one small fragment shader (no 3D library). */
const vertex = "attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }";
const fragment = `
precision mediump float;
uniform vec2 res; uniform float t; uniform vec2 mouse;
uniform vec3 base, c1, c2, c3;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*n(p); p=p*2.03+1.7; a*=.5; } return v; }
float spot(vec2 uv, vec2 from, float angle, float aspect){
  vec2 d = (uv - from) * vec2(aspect, 1.);
  float a = atan(d.x, -d.y);
  return smoothstep(.24, .0, abs(a - angle)) * smoothstep(1.35, .1, length(d));
}
void main(){
  vec2 uv = gl_FragCoord.xy/res;
  vec2 p = (gl_FragCoord.xy - .5*res)/res.y;
  p += (mouse-.5)*.18;
  vec2 q = vec2(fbm(p*1.4+t*.05), fbm(p*1.4-t*.04+4.));
  float f = fbm(p*1.6 + 2.2*q + t*.03);
  vec3 col = base;
  col = mix(col, c1, smoothstep(.34,.82,f));
  col = mix(col, c2, smoothstep(.50,.95,q.x*f*1.55));
  col = mix(col, c3, smoothstep(.56,.92,q.y*f*1.5)*.85);
  col = mix(base, col, smoothstep(0.,.55,uv.y)*.95);
  float s = sin(t*.35), asp = res.x/res.y;
  col = mix(col, c2, spot(uv, vec2(.06, 1.12), .45 + .26*s, asp) * .42);
  col = mix(col, c3, spot(uv, vec2(.94, 1.12), -.45 + .26*s, asp) * .42);
  col += (h(gl_FragCoord.xy+t)-.5)*.025;
  gl_FragColor = vec4(col,1.);
}`;

export function Aurora() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return undefined;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "res");
    const uT = gl.getUniformLocation(prog, "t");
    const uMouse = gl.getUniformLocation(prog, "mouse");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = [0.5, 0.5];
    const mouse = [0.5, 0.5];
    let raf = 0;
    let visible = true;
    let dirty = true;
    let last = 0;

    const uColors = ["base", "c1", "c2", "c3"].map((n) => gl.getUniformLocation(prog, n));
    const recolor = () => {
      themeColors("--ink", "--cobalt", "--lilac", "--coral").forEach((c, i) => gl.uniform3f(uColors[i], ...c));
      dirty = true;
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      // Low resolution: the image is all soft gradients, so this is invisible and cheap.
      canvas.width = Math.round(canvas.clientWidth * 0.35);
      canvas.height = Math.round(canvas.clientHeight * 0.35);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    const draw = (ms) => {
      mouse[0] += (target[0] - mouse[0]) * 0.04;
      mouse[1] += (target[1] - mouse[1]) * 0.04;
      gl.uniform1f(uT, ms / 1000 + 12);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      // one frame for the new colours, then rest while a theme effect runs
      // the light drifts slowly, so 30 frames a second is enough
      if (dirty || (ms - last > 30 && !document.documentElement.classList.contains("fx-running"))) {
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        last = ms;
      }
      dirty = false;
      raf = !reduced && visible && isIntroDone() ? requestAnimationFrame(draw) : 0;
    };
    const move = (e) => {
      target[0] = e.clientX / window.innerWidth;
      target[1] = 1 - e.clientY / window.innerHeight;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    const ro = new ResizeObserver(() => {
      resize();
      if (!raf) raf = requestAnimationFrame(draw);
    });
    recolor();
    window.addEventListener("themechange", recolor);
    ro.observe(canvas);
    const off = onIntroDone(() => {
      if (!raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      off();
      window.removeEventListener("themechange", recolor);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="aurora" aria-hidden="true" />;
}
