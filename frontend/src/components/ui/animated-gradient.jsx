import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  uniform float u_noise;
  uniform float u_wave;
  uniform float u_intensity;
  uniform float u_angle;
  uniform int u_variant;
  
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  
  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  
  mat2 rotate2d(float angle) {
    return mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  }
  
  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    vec2 pos = st * 2.0 - 1.0;
    pos = rotate2d(u_angle) * pos;
    float time = u_time * 0.5;
    if (u_variant == 0) {
      float n1 = noise(pos * 2.0 + time * 0.3);
      float n2 = noise(pos * 4.0 - time * 0.2);
      float n3 = noise(pos * 1.0 + time * 0.4);
      vec3 color = mix(u_color1, u_color2, n1 * u_intensity);
      color = mix(color, u_color3, n2 * u_intensity * 0.5);
      color += n3 * u_noise * 0.3;
      float dist = length(pos) * 0.5;
      color = mix(color, u_color1 * 0.3, dist * u_wave);
      gl_FragColor = vec4(color, 1.0);
    } else if (u_variant == 1) {
      float wave1 = sin(pos.x * 5.0 + time) * 0.1 * u_wave;
      float wave2 = sin(pos.y * 3.0 + time * 1.3) * 0.1 * u_wave;
      float n = noise(pos * 3.0 + time * 0.5);
      vec3 color = mix(u_color1, u_color2, (wave1 + wave2 + n) * u_intensity);
      color = mix(color, u_color3, n * 0.5);
      gl_FragColor = vec4(color, 1.0);
    } else if (u_variant == 2) {
      float radial = 1.0 - length(pos) * 0.7;
      float n = noise(pos * 2.0 + time * 0.3);
      radial += n * u_noise;
      vec3 color = mix(u_color3, u_color2, smoothstep(0.0, 0.5, radial));
      color = mix(color, u_color1, smoothstep(0.3, 1.0, radial));
      gl_FragColor = vec4(color, 1.0);
    } else if (u_variant == 3) {
      float n1 = noise(vec2(pos.x * 2.0 + time * 0.2, pos.y * 1.0));
      float n2 = noise(vec2(pos.x * 1.0, pos.y * 2.0 + time * 0.3));
      float blend = abs(pos.y) + n1 * 0.3 + n2 * 0.3;
      vec3 color = mix(u_color1, u_color2, sin(blend * 3.0 + time) * u_intensity);
      color = mix(color, u_color3, cos(blend * 2.0 - time) * u_intensity);
      gl_FragColor = vec4(color, 1.0);
    } else {
      float n = noise(pos * 3.0 + time * 0.2);
      float t = sin(time + pos.x + pos.y) * 0.5 + 0.5;
      vec3 color = mix(u_color1, u_color2, t);
      color = mix(color, u_color3, n * u_intensity);
      gl_FragColor = vec4(color, 1.0);
    }
  }
`;

const GLOW_MIST_SHADER = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_bg;
  uniform vec3 u_glow;

  #define TWO_PI 6.28318530718
  #define PI 3.14159265358979323846

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));

    vec2 u = f * f * (3.0 - 2.0 * f);

    float x1 = mix(a, b, u.x);
    float x2 = mix(c, d, u.x);
    return mix(x1, x2, u.y);
  }

  void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;

      // Mist preset timing parameters: speed = 39, offset = -235
      float t = u_time * 0.975 - 1.175;

      // Mist preset scale parameter: scale = 0.48
      float noise_scale = 0.00338; // .0005 + .006 * 0.48

      uv -= 0.5;
      uv *= (noise_scale * u_resolution);
      uv /= 1.5; // pixel ratio normalization
      uv += 0.5;

      // Distortion & Swirl loops for motion fidelity
      float n1 = noise(uv * 1.0 + t);
      float n2 = noise(uv * 2.0 - t);
      float angle = n1 * TWO_PI;
      uv.x += 0.32 * n2 * cos(angle);
      uv.y += 0.32 * n2 * sin(angle);

      for (int i = 1; i <= 5; i++) {
          float fi = float(i);
          uv.x += 0.65 / fi * cos(t + fi * 1.5 * uv.y);
          uv.y += 0.65 / fi * cos(t + fi * 1.0 * uv.x);
      }

      // Edge shape shape-mixer calculation (shapeSize = 48, proportion = 33)
      float sh = 1.0 - uv.y;
      sh -= 0.5;
      sh /= (noise_scale * u_resolution.y);
      sh += 0.5;

      float shape_scaling = 0.104; // 0.2 * (1.0 - 0.48)
      float shape = smoothstep(0.45 - shape_scaling, 0.55 + shape_scaling, sh + 0.3 * (0.33 - 0.5));
      float mixer = shape;

      // Parallax fog & cinematic sweeping god rays with focused ribbon
      vec3 bg = u_bg;
      vec3 glow = u_glow;

      // Exponent-sine bell curve to isolate mist into a center ribbon splaying dynamically
      float mistFocus = pow(sin(mixer * PI), 4.2);

      // Double-layer parallax mist density
      float fineMist = noise(uv * 3.5 - t * 1.3) * 0.4 + noise(uv * 1.5 + t * 0.85) * 0.6;
      float combinedDensity = mix(mixer, fineMist, 0.28) * mistFocus;

      // Smooth constant-color gradient mapping
      vec3 col = mix(bg, glow, smoothstep(0.0, 0.85, combinedDensity));

      // Foreground parallax highlight glow, bounded by the mist focus ribbon
      float highlight = smoothstep(0.42, 0.88, fineMist) * smoothstep(0.12, 0.9, mixer) * mistFocus;
      col = mix(col, glow * 1.45, highlight * 0.4);

      // Sweeping crepuscular god rays (light shafts through the moving fog ribbon)
      vec2 raySource = vec2(0.2, 1.25);
      vec2 rayDir = normalize(gl_FragCoord.xy / u_resolution.xy - raySource);
      float rayAngle = atan(rayDir.y, rayDir.x);

      float rays = sin(rayAngle * 6.5 + t * 0.35) * 0.35 +
                   sin(rayAngle * 12.0 - t * 0.22) * 0.25 +
                   sin(rayAngle * 24.0 + t * 0.15) * 0.15;
      rays = smoothstep(0.15, 0.82, rays * 0.5 + 0.5);

      float rayGlow = rays * smoothstep(0.15, 0.9, combinedDensity) * (1.1 - gl_FragCoord.y / u_resolution.y) * mistFocus * 0.7;
      col += glow * rayGlow * 0.55;

      // Cinematic haze: micro-fine glowing particulate dust in illuminated areas
      float grain = random(gl_FragCoord.xy * 0.15 + t * 0.05);
      float particles = step(0.988, grain) * smoothstep(0.2, 0.9, combinedDensity);
      col += glow * particles * 0.5;

      // Final contrast optimization
      col = pow(col, vec3(0.92));

      gl_FragColor = vec4(col, 1.0);
  }
`;

const FRAGMENT_SHADERS = {
  glow: GLOW_MIST_SHADER,
};

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    return [
      parseInt(result[1], 16) / 255,
      parseInt(result[2], 16) / 255,
      parseInt(result[3], 16) / 255,
    ];
  }
  return [1, 1, 1];
};

export function AnimatedGradient({
  children,
  variant = "mist",
  color1,
  color2,
  color3,
  noise = 0.3,
  wave = 0.2,
  intensity = 0.4,
  angle = 0,
  speed = 1,
  opacity = 1,
  className = "relative",
}) {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { antialias: true });
    if (!gl) return;

    const vertexShader = gl.createShader(gl.VERTEX_SHADER);
    if (!vertexShader) return;
    gl.shaderSource(vertexShader, VERTEX_SHADER);
    gl.compileShader(vertexShader);

    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    if (!fragmentShader) return;
    gl.shaderSource(
      fragmentShader,
      FRAGMENT_SHADERS[variant] || FRAGMENT_SHADER,
    );
    gl.compileShader(fragmentShader);
    if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tLoc = gl.getUniformLocation(program, "u_time");
    const rLoc = gl.getUniformLocation(program, "u_resolution");
    const c1Loc = gl.getUniformLocation(program, "u_color1");
    const c2Loc = gl.getUniformLocation(program, "u_color2");
    const c3Loc = gl.getUniformLocation(program, "u_color3");
    const nLoc = gl.getUniformLocation(program, "u_noise");
    const wLoc = gl.getUniformLocation(program, "u_wave");
    const iLoc = gl.getUniformLocation(program, "u_intensity");
    const aLoc = gl.getUniformLocation(program, "u_angle");
    const vLoc = gl.getUniformLocation(program, "u_variant");

    const variantMap = { cosmic: 4, ocean: 1, sunset: 2, aurora: 3, mist: 0, glow: 0 };
    const def = {
      cosmic: ["#1a0033", "#330066", "#ff00ff"],
      ocean: ["#001122", "#003366", "#00ffff"],
      sunset: ["#ff6b35", "#f7931e", "#1a0033"],
      aurora: ["#003322", "#00ff88", "#0088ff"],
      // Emerald palette: #1B4D3E dominant, #0B2E25 depth, #347A61 soft highlight
      mist: ["#1B4D3E", "#0B2E25", "#347A61"],
      // Hero glow: dark green ground #0D3328, emerald accent #1B4D3E
      glow: ["#0D3328", "#1B4D3E", "#1B4D3E"],
    }[variant];
    const c1 = hexToRgb(color1 || def[0]);
    const c2 = hexToRgb(color2 || def[1]);
    const c3 = hexToRgb(color3 || def[2]);
    gl.uniform3f(c1Loc, c1[0], c1[1], c1[2]);
    gl.uniform3f(c2Loc, c2[0], c2[1], c2[2]);
    gl.uniform3f(c3Loc, c3[0], c3[1], c3[2]);
    const bgLoc = gl.getUniformLocation(program, "u_bg");
    const glowLoc = gl.getUniformLocation(program, "u_glow");
    gl.uniform3f(bgLoc, c1[0], c1[1], c1[2]);
    gl.uniform3f(glowLoc, c2[0], c2[1], c2[2]);
    gl.uniform1f(nLoc, noise);
    gl.uniform1f(wLoc, wave);
    gl.uniform1f(iLoc, intensity);
    gl.uniform1f(aLoc, angle * Math.PI / 180);
    gl.uniform1i(vLoc, variantMap[variant]);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(rLoc, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);
    let start = Date.now();
    const draw = () => {
      gl.uniform1f(tLoc, ((Date.now() - start) / 1000) * speed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      draw();
    } else {
      const render = () => {
        draw();
        animationFrameRef.current = requestAnimationFrame(render);
      };
      render();
    }
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameRef.current);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(positionBuffer);
    };
  }, [mounted, variant, color1, color2, color3, noise, wave, intensity, angle, speed]);

  return (
    <div className={`overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ zIndex: 0, opacity }}
      />
      <div className="relative" style={{ zIndex: 10 }}>{children}</div>
    </div>
  );
}

export default AnimatedGradient;
