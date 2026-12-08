
const vertex = `
attribute vec2 corner;
varying vec2 tile;
void main() {
  tile = vec2(corner.x, -corner.y);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const fragment = `
precision highp float;
varying vec2 tile;
uniform sampler2D portrait;
uniform sampler2D alternate;
uniform vec2 center;
uniform vec2 bounds;
uniform vec2 axis;
uniform float side;
uniform float radius;
uniform float motion;

void main() {
  vec2 delta = tile * side * 0.5;
  vec2 perpendicular = vec2(-axis.y, axis.x);
  vec2 local = vec2(dot(delta, axis), dot(delta, perpendicular)) / radius;
  // Elongate the moving lens and pinch its tail, keeping the tip at the pointer.
  local.x = (local.x + motion * 0.20) / (1.0 + motion * 0.54);
  local.y /= 0.90 - 0.11 * motion + 0.13 * motion * clamp(local.x, -1.0, 1.0);
  float angle = atan(local.y, local.x + 0.00001);
  float r = length(local) + 0.021 * sin(3.0 * angle + 0.8) + 0.017 * cos(2.0 * angle);
  if (r >= 1.02) { gl_FragColor = vec4(0.0); return; }

  // Pull the image inwards around the shoulder of the curved glass.
  float bump = smoothstep(0.05, 0.90, r) * (1.0 - smoothstep(0.89, 1.02, r));
  vec2 refractOffset = -delta * (0.035 + 0.245 * r * r);
  vec2 uv = clamp((center + delta + refractOffset) / bounds, 0.0, 1.0);
  vec2 dispersion = 0.033 * bump * refractOffset / bounds;
  vec3 normalColor = texture2D(portrait, uv).rgb;
  vec3 future = texture2D(alternate, uv).rgb;
  future.r = texture2D(alternate, uv + dispersion).r;
  future.b = texture2D(alternate, uv - dispersion).b;
  float reveal = 1.0 - smoothstep(0.61, 0.99, r);
  vec3 rgb = mix(normalColor, future, reveal);

  // One optical edge, lit from the upper left, not a graphic laid over the face.
  vec2 normalXY = normalize(delta + vec2(0.01));
  float facing = dot(normalXY, normalize(vec2(-0.72, -0.54)));
  float bevelDistance = (r - 0.938) / 0.054;
  float bevel = exp(-bevelDistance * bevelDistance);
  rgb = rgb * (1.0 - bevel * 0.15 * max(0.0, -facing));
  rgb += vec3(0.55, 0.79, 0.87) * bevel * pow(max(0.0, facing), 2.4) * 0.29;
  float alpha = 1.0 - smoothstep(0.925, 1.015, r);
  gl_FragColor = vec4(rgb, alpha);
}`;

export default function createPortraitGlass(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, depth: false, stencil: false });
  if (!gl) return null;

  function compile(type, source) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Unable to allocate portrait shader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    throw new Error('Unable to compile portrait shader');
  }

  const program = gl.createProgram();
  let vs, fs;
  try {
    vs = compile(gl.VERTEX_SHADER, vertex);
    fs = compile(gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Unable to link portrait shader');
  } catch {
    gl.deleteProgram(program);
    return null;
  } finally {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
  }

  const mesh = gl.createBuffer();
  const textures = [gl.createTexture(), gl.createTexture()];
  const sources = [null, null];
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(
    ['portrait', 'alternate', 'center', 'bounds', 'axis', 'side', 'radius', 'motion']
      .map(name => [name, gl.getUniformLocation(program, name)]),
  );
  gl.uniform1i(uniforms.portrait, 0);
  gl.uniform1i(uniforms.alternate, 1);
  for (let i = 0; i < textures.length; i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, textures[i]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  return {
    draw(images, rect, point, motion, axis, size) {
      if (gl.isContextLost() || images.some(img => !img?.complete || !img.naturalWidth)) return false;
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (sources[i] === img.currentSrc) continue;
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (gl.getError() !== gl.NO_ERROR) return false;
        sources[i] = img.currentSrc;
      }
      const radius = Math.min(100, Math.max(52, rect.width * 0.155)) * size;
      const side = radius * 4;
      const resolution = Math.min(560, Math.round(side * Math.min(window.devicePixelRatio || 1, 1.35)));
      if (canvas.width !== resolution) canvas.width = canvas.height = resolution;
      canvas.style.width = canvas.style.height = side + 'px';
      canvas.style.transform = 'translate3d(' + (point.x - side / 2) + 'px,' + (point.y - side / 2) + 'px,0)';
      gl.viewport(0, 0, resolution, resolution);
      gl.uniform2f(uniforms.center, point.x, point.y);
      gl.uniform2f(uniforms.bounds, rect.width, rect.height);
      gl.uniform2f(uniforms.axis, axis.x, axis.y);
      gl.uniform1f(uniforms.side, side);
      gl.uniform1f(uniforms.radius, radius);
      gl.uniform1f(uniforms.motion, motion);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    },
    destroy() {
      gl.deleteBuffer(mesh);
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
