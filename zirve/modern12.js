(() => {
  "use strict";
  const BANTLAR = [
    { cls: "b01", ad: "B01", rgb: [0.05, 0.06, 0.11] },
    { cls: "b02", ad: "B02", rgb: [0.16, 0.18, 0.24] },
    { cls: "b03", ad: "B03", rgb: [0.38, 0.41, 0.48] },
    { cls: "b04", ad: "B04", rgb: [0.74, 0.77, 0.82] },
    { cls: "b05", ad: "B05", rgb: [0.85, 0.12, 0.22] },
    { cls: "b06", ad: "B06", rgb: [0.94, 0.29, 0.17] },
    { cls: "b07", ad: "B07", rgb: [0.90, 0.18, 0.54] },
    { cls: "b08", ad: "B08", rgb: [0.96, 0.60, 0.76] },
    { cls: "b09", ad: "B09", rgb: [0.12, 0.31, 0.85] },
    { cls: "b10", ad: "B10", rgb: [0.00, 0.55, 0.61] },
    { cls: "b11", ad: "B11", rgb: [0.22, 0.74, 0.97] },
    { cls: "b12", ad: "B12", rgb: [0.96, 0.72, 0.00] }
  ];
  let seciliRgb = [0.58, 0.20, 0.92];
  let mx = 0.5, my = 0.5;

  async function probeGpu() {
    const el = document.getElementById("ma-gpu-durum");
    if (!el) return;
    if (navigator.gpu && navigator.gpu.requestAdapter) {
      try {
        const ad = await navigator.gpu.requestAdapter();
        if (ad) { el.textContent = "GPU: WebGPU Hazır + WebGL2 Aktif"; return; }
      } catch (_e) { /* fallback */ }
    }
    el.textContent = "GPU: WebGL2 Geniş Gamut Aktif";
  }

  function startShader() {
    const cv = document.getElementById("ma-gpu-bg");
    if (!cv) return;
    const gl = cv.getContext("webgl2") || cv.getContext("webgl");
    if (!gl) return;
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}";
    const fs = "precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c;" +
      "void main(){vec2 uv=gl_FragCoord.xy/r;float w=sin(uv.x*5.0+t*0.7+m.x*3.0)*cos(uv.y*4.0-t*0.5+m.y*2.0);" +
      "vec3 base=vec3(0.05,0.03,0.10);vec3 grape=vec3(0.58,0.20,0.92);" +
      "vec3 col=mix(base,mix(grape,c,0.55),smoothstep(-0.6,0.9,w)*0.34);" +
      "float glow=exp(-distance(uv,vec2(m.x,1.0-m.y))*3.2)*0.22;gl_FragColor=vec4(col+c*glow,1.0);}";
    function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m"), uC = gl.getUniformLocation(prog, "c");
    function resize() { cv.width = window.innerWidth; cv.height = window.innerHeight; gl.viewport(0, 0, cv.width, cv.height); }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mx = e.clientX / Math.max(1, window.innerWidth); my = e.clientY / Math.max(1, window.innerHeight); });
    function frame(ms) {
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, ms * 0.001);
      gl.uniform2f(uM, mx, my);
      gl.uniform3f(uC, seciliRgb[0], seciliRgb[1], seciliRgb[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.getElementById("ma-bant-bar");
    if (bar) {
      BANTLAR.forEach((b) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bant-dugme " + b.cls;
        btn.textContent = b.ad;
        btn.addEventListener("click", () => {
          seciliRgb = b.rgb;
          bar.querySelectorAll(".bant-dugme").forEach((x) => x.classList.remove("secili"));
          btn.classList.add("secili");
        });
        bar.appendChild(btn);
      });
    }
    probeGpu();
    startShader();
  });
})();
