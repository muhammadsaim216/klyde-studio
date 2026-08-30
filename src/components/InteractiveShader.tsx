import { useEffect, useRef } from "react";

export default function InteractiveShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl") as WebGLRenderingContext | null;
    if (!gl) return;

    // Vertex Shader Source
    const vsSource = `
      attribute vec2 a_position;
      varying vec2 v_texCoord;
      void main() {
        v_texCoord = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Fragment Shader Source
    const fsSource = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      varying vec2 v_texCoord;

      float noise(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        vec2 uv = v_texCoord;
        vec2 mouse = u_mouse / u_resolution;
        
        // Organic slow time variable
        float time = u_time * 0.12;
        
        // Soft mouse influence
        float mouseDist = distance(uv, mouse);
        float mouseStrength = smoothstep(0.45, 0.0, mouseDist) * 0.08;
        
        // Palette: Premium near-black base to deep cosmic electric-blue highlights
        vec3 colorBg = vec3(0.039, 0.039, 0.043); // #0A0A0B equivalent base
        vec3 colorAccent = vec3(0.0, 0.478, 1.0);  // Clean Minimalist Blue #007AFF
        
        // Multi-layered waves for organic flowing fluid effect
        float wave = sin(uv.x * 2.5 + uv.y * 3.0 + time) * 0.5 + 0.5;
        wave += sin(uv.y * 4.0 - uv.x * 2.0 + time * 1.4) * 0.3;
        wave += cos((uv.x + uv.y) * 1.5 - time * 0.8) * 0.2;
        
        // Normalize the wave factor
        wave = clamp(wave * 0.07 + mouseStrength, 0.0, 0.15);
        
        vec3 finalColor = mix(colorBg, colorAccent, wave);
        
        // Micro-grain shader to elevate the paper/editorial texture quality
        float grain = noise(uv * u_resolution + time * 0.5) * 0.015;
        finalColor += grain;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    const compileShader = (source: string, type: number): WebGLShader | null => {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        console.error("Shader compilation failed:", gl!.getShaderInfoLog(shader));
        gl!.deleteShader(shader);
        return null;
      }
      return shader;
    };

    // Compile and link program
    const vs = compileShader(vsSource, gl.VERTEX_SHADER);
    const fs = compileShader(fsSource, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program linking failed:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Buffer setting for position attributes
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "u_time");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uMouse = gl.getUniformLocation(program, "u_mouse");

    // Dimensions management
    const size = { width: 1280, height: 720 };
    const mousePos = { x: 640, y: 360, targetX: 640, targetY: 360 };

    const handleResize = () => {
      const w = canvas.clientWidth || 1280;
      const h = canvas.clientHeight || 720;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        size.width = w;
        size.height = h;
        if (gl) gl.viewport(0, 0, w, h);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);
    handleResize();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        const nx = (e.clientX - rect.left) / rect.width;
        // Flip Y for WebGL standard coordinates coordinate system
        const ny = 1.0 - (e.clientY - rect.top) / rect.height;
        mousePos.targetX = nx * size.width;
        mousePos.targetY = ny * size.height;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);

    let animationId: number;
    let startTime = performance.now();

    const render = (now: number) => {
      if (!gl) return;
      const elapsed = now - startTime;

      // Smooth mouse damping (ease-out)
      mousePos.x += (mousePos.targetX - mousePos.x) * 0.08;
      mousePos.y += (mousePos.targetY - mousePos.y) * 0.08;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed * 0.001);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mousePos.x, mousePos.y);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      resizeObserver.disconnect();
      cancelAnimationFrame(animationId);
      if (gl) {
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteBuffer(buffer);
      }
    };
  }, []);

  return (
    <canvas
      id="hero-liquid-shader"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-85 z-0"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
