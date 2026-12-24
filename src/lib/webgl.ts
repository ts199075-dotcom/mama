import * as THREE from 'three';

/**
 * Detects software WebGL renderers (SwiftShader, llvmpipe, WARP) from the GPU renderer string
 * strictly for rendering-cost tuning (pixelRatio, shadows, antialias, frame pacing).
 */
export function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Schedules the next animation frame after the CPU rasterizer finishes on software WebGL
 * so the main thread stays responsive and never starves DOM rendering.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  setTimer: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        setTimer(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        setTimer(window.setTimeout(cb, 80));
      }
    };
    setTimer(window.setTimeout(poll, 5));
  } else {
    setTimer(window.setTimeout(cb, 80));
  }
}

/**
 * Creates a soft radial contact shadow texture for grounding floating 3D sculptures and the gift box.
 */
export function createContactShadowTexture(color = 'rgba(0,0,0,0.65)'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a warm golden velvet glow sprite for ambient candle/ember motes.
 */
export function createGlowSpriteTexture(innerColor = '#FFF3C4', midColor = '#E2B857'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(0.68, 'rgba(226, 184, 87, 0.16)');
  grad.addColorStop(1, 'rgba(226, 184, 87, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates an illuminated parchment texture for the open 3D Bible pages in the hero scene.
 */
export function createBiblePageTexture(maxAnisotropy: number, side: 'left' | 'right'): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm aged ivory paper gradient with gutter shadow
  const paperGrad = ctx.createLinearGradient(side === 'left' ? w : 0, 0, side === 'left' ? 0 : w, 0);
  paperGrad.addColorStop(0, '#D4C39A');
  paperGrad.addColorStop(0.14, '#F1E7CB');
  paperGrad.addColorStop(0.88, '#F7F0DB');
  paperGrad.addColorStop(1, '#E6D6AE');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle gold double-line illuminated manuscript border
  ctx.strokeStyle = 'rgba(180, 138, 52, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 36, w - 64, h - 72);
  ctx.strokeStyle = 'rgba(130, 34, 48, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 46, w - 84, h - 92);

  // Small Coptic cross ornament at the top center
  const cx = w / 2;
  const cy = 92;
  ctx.fillStyle = '#9C2B3B';
  ctx.fillRect(cx - 4, cy - 18, 8, 36);
  ctx.fillRect(cx - 18, cy - 4, 36, 8);
  ctx.fillStyle = '#C99B3B';
  ctx.beginPath();
  ctx.arc(cx, cy - 18, 5, 0, Math.PI * 2);
  ctx.arc(cx, cy + 18, 5, 0, Math.PI * 2);
  ctx.arc(cx - 18, cy, 5, 0, Math.PI * 2);
  ctx.arc(cx + 18, cy, 5, 0, Math.PI * 2);
  ctx.fill();

  // Elegant manuscript text lines
  ctx.fillStyle = 'rgba(56, 42, 26, 0.58)';
  for (let i = 0; i < 16; i++) {
    const y = 148 + i * 26;
    const indent = i === 0 || i === 8 ? 32 : 0;
    const lineW = i === 7 || i === 15 ? w - 210 : w - 144 - indent;
    ctx.fillRect(72, y, lineW, i === 0 || i === 8 ? 4 : 2.5);
  }

  // Ornamental gold diamond separator
  ctx.fillStyle = '#C99B3B';
  ctx.save();
  ctx.translate(w / 2, 342);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  // Subtle gilded corner dots
  ctx.fillStyle = '#C99B3B';
  const corners = [
    [32, 36],
    [w - 32, 36],
    [32, h - 36],
    [w - 32, h - 36],
  ];
  corners.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Creates a royal midnight-velvet wrapping texture with subtle Coptic-diamond gold filigree
 * for the interactive 3D birthday gift box.
 */
export function createGiftWrapTexture(maxAnisotropy: number, baseHex = '#19223E'): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle velvet weave noise
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = Math.random() * 0.045;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,244,214,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Geometric gold diamond lattice inspired by Coptic textiles
  const step = 64;
  ctx.strokeStyle = 'rgba(226, 184, 87, 0.24)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y <= size; y += step) {
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - step / 2);
      ctx.lineTo(x + step / 2, y);
      ctx.lineTo(x, y + step / 2);
      ctx.lineTo(x - step / 2, y);
      ctx.closePath();
      ctx.stroke();

      // Tiny gold star inside every diamond
      ctx.fillStyle = 'rgba(245, 214, 137, 0.34)';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Disposes all geometries, materials, and textures attached to a Three.js scene tree.
 */
export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        Object.values(m).forEach((val) => {
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        });
        m.dispose();
      });
    }
  });
}
