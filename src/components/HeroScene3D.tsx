import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBiblePageTexture,
  createGlowSpriteTexture,
  detectSoftwareGl,
  disposeObjectTree,
  scheduleAfterDraw,
} from '../lib/webgl';

// Reusable math objects to avoid GC pressure inside the render loop
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

/**
 * Full-bleed interactive 3D hero sculpture:
 * A gleaming rose-gold Coptic cross floating inside concentric halo rings above
 * an open illuminated Bible, framed by glossy rose-pink & pearl birthday balloons
 * and rising blush-gold sparkles.
 */
export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1c0d18, 0.04);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 1) / Math.max(container.clientHeight || 1, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.4, 9.4);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm rose-pink & champagne-gold lighting rig
    const hemi = new THREE.HemisphereLight(0xfbd5e6, 0x3b1829, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe8ef, 2.5);
    keyLight.position.set(4.5, 6.2, 5.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf472b6, 1.85);
    rimLight.position.set(-5.5, 3.0, -4.5);
    scene.add(rimLight);

    const bibleGlowLight = new THREE.PointLight(0xf9a8d4, 14, 10, 1.5);
    bibleGlowLight.position.set(0, 0.1, 0.9);
    scene.add(bibleGlowLight);

    // Shared PBR materials (Rose-Gold, Champagne Gold, Velvet Pink, Ruby-Rose)
    const roseGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4c2cf,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.72,
      anisotropyRotation: Math.PI / 4,
      clearcoat: 0.45,
      clearcoatRoughness: 0.16,
    });

    const champagneGoldMat = new THREE.MeshStandardMaterial({
      color: 0xeac06c,
      metalness: 0.88,
      roughness: 0.28,
    });

    const velvetRoseMat = new THREE.MeshStandardMaterial({
      color: 0x8f2853,
      metalness: 0.08,
      roughness: 0.76,
    });

    const pinkRibbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xe94c93,
      metalness: 0.12,
      roughness: 0.3,
      sheen: 0.9,
      sheenColor: new THREE.Color(0xffcfe6),
    });

    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      metalness: 0.18,
      roughness: 0.08,
      clearcoat: 1.0,
      emissive: 0x6e1340,
      emissiveIntensity: 0.72,
    });

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Ornate Beveled Rose-Gold Coptic Cross
    const crossGroup = new THREE.Group();
    crossGroup.position.set(0, 0.75, 0);

    const makeBar = (w: number, h: number, depth: number) => {
      const shape = new THREE.Shape();
      const hw = w / 2;
      const hh = h / 2;
      shape.moveTo(-hw, -hh);
      shape.lineTo(hw, -hh);
      shape.lineTo(hw, hh);
      shape.lineTo(-hw, hh);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 3,
      });
      geo.center();
      return geo;
    };

    const verticalBar = new THREE.Mesh(makeBar(0.24, 1.92, 0.12), champagneGoldMat);
    const horizontalBar = new THREE.Mesh(makeBar(1.4, 0.24, 0.12), champagneGoldMat);
    const innerVertical = new THREE.Mesh(makeBar(0.11, 1.7, 0.18), roseGoldMat);
    const innerHorizontal = new THREE.Mesh(makeBar(1.2, 0.11, 0.18), roseGoldMat);
    crossGroup.add(verticalBar, horizontalBar, innerVertical, innerHorizontal);

    const finialGeo = new THREE.SphereGeometry(0.105, 16, 16);
    const trefoilPositions: [number, number][] = [
      [0, 1.06], [-0.14, 0.97], [0.14, 0.97],
      [0, -1.06], [-0.14, -0.97], [0.14, -0.97],
      [-0.8, 0], [-0.71, 0.14], [-0.71, -0.14],
      [0.8, 0], [0.71, 0.14], [0.71, -0.14],
    ];
    trefoilPositions.forEach(([tx, ty]) => {
      const m = new THREE.Mesh(finialGeo, champagneGoldMat);
      m.position.set(tx, ty, 0);
      crossGroup.add(m);
    });

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 16, 32), champagneGoldMat);
    bezel.position.z = 0.09;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 2), gemMat);
    gem.position.z = 0.11;
    gem.scale.set(1, 1, 0.55);
    const backBezel = bezel.clone();
    backBezel.position.z = -0.09;
    const backGem = gem.clone();
    backGem.position.z = -0.11;
    crossGroup.add(bezel, gem, backBezel, backGem);

    const diamondFrame = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 12, 4), roseGoldMat);
    diamondFrame.rotation.z = Math.PI / 4;
    crossGroup.add(diamondFrame);
    sculpture.add(crossGroup);

    // 2. Three Concentric Angelic Halo Rings in Rose-Gold & Champagne
    const ringOuter = new THREE.Group();
    ringOuter.position.copy(crossGroup.position);
    ringOuter.add(new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.028, 16, 80), roseGoldMat));

    const studCount = 24;
    const studGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const studs = new THREE.InstancedMesh(studGeo, champagneGoldMat, studCount);
    for (let i = 0; i < studCount; i++) {
      const a = (i / studCount) * Math.PI * 2;
      _pos.set(Math.cos(a) * 2.08, Math.sin(a) * 2.08, 0);
      _scale.setScalar(i % 2 === 0 ? 1.15 : 0.72);
      _mat4.compose(_pos, _quat.identity(), _scale);
      studs.setMatrixAt(i, _mat4);
    }
    studs.instanceMatrix.needsUpdate = true;
    studs.computeBoundingSphere();
    ringOuter.add(studs);
    ringOuter.rotation.set(0.35, -0.25, 0.15);
    sculpture.add(ringOuter);

    const ringMid = new THREE.Group();
    ringMid.position.copy(crossGroup.position);
    ringMid.add(new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.02, 14, 72), champagneGoldMat));
    ringMid.rotation.set(-0.55, 0.42, 0);
    sculpture.add(ringMid);

    const ringInner = new THREE.Group();
    ringInner.position.copy(crossGroup.position);
    ringInner.add(new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.018, 12, 64), roseGoldMat));
    ringInner.rotation.set(0.75, 0.15, 0.35);
    sculpture.add(ringInner);

    // 3. Open Illuminated Bible hovering below the cross
    const bibleGroup = new THREE.Group();
    bibleGroup.position.set(0, -1.52, 0.35);
    bibleGroup.rotation.set(0.42, 0.08, -0.02);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const leftPageTex = createBiblePageTexture(maxAniso, 'left');
    const rightPageTex = createBiblePageTexture(maxAniso, 'right');

    const pageMatLeft = new THREE.MeshStandardMaterial({
      map: leftPageTex,
      roughness: 0.85,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const pageMatRight = new THREE.MeshStandardMaterial({
      map: rightPageTex,
      roughness: 0.85,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const coverGeo = new THREE.BoxGeometry(1.35, 0.08, 1.72);
    const leftCover = new THREE.Mesh(coverGeo, velvetRoseMat);
    leftCover.position.set(-0.71, -0.05, 0);
    leftCover.rotation.z = 0.22;
    const rightCover = new THREE.Mesh(coverGeo, velvetRoseMat);
    rightCover.position.set(0.71, -0.05, 0);
    rightCover.rotation.z = -0.22;

    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.74, 16, 1, false, 0, Math.PI),
      champagneGoldMat
    );
    spine.rotation.set(Math.PI / 2, 0, Math.PI);
    spine.position.set(0, -0.18, 0);

    const claspGeo = new THREE.BoxGeometry(0.16, 0.1, 0.16);
    const claspCoords: [number, number, number][] = [
      [-1.32, 0.09, -0.78], [-1.32, 0.09, 0.78],
      [1.32, 0.09, -0.78], [1.32, 0.09, 0.78],
    ];
    claspCoords.forEach(([cx, cy, cz]) => {
      const clasp = new THREE.Mesh(claspGeo, champagneGoldMat);
      clasp.position.set(cx, cy, cz);
      clasp.rotation.z = cx < 0 ? 0.22 : -0.22;
      bibleGroup.add(clasp);
    });

    const makeCurvedPage = (isLeft: boolean) => {
      const geo = new THREE.PlaneGeometry(1.22, 1.56, 18, 1);
      const posAttr = geo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const t = isLeft ? (0.61 - px) / 1.22 : (px + 0.61) / 1.22;
        const arch = Math.sin(t * Math.PI * 0.85) * 0.19;
        posAttr.setZ(i, arch);
      }
      geo.computeVertexNormals();
      geo.rotateX(-Math.PI / 2);
      return geo;
    };

    const leftPage = new THREE.Mesh(makeCurvedPage(true), pageMatLeft);
    leftPage.position.set(-0.63, 0.05, 0);
    leftPage.rotation.z = 0.2;

    const rightPage = new THREE.Mesh(makeCurvedPage(false), pageMatRight);
    rightPage.position.set(0.63, 0.05, 0);
    rightPage.rotation.z = -0.2;

    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, -0.55),
      new THREE.Vector3(0.02, 0.1, 0.15),
      new THREE.Vector3(0.18, 0.04, 0.85),
      new THREE.Vector3(0.28, -0.25, 1.15),
      new THREE.Vector3(0.16, -0.62, 1.22),
    ]);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 28, 0.028, 6, false);
    ribbonGeo.scale(1.6, 0.4, 1);
    const ribbon = new THREE.Mesh(ribbonGeo, pinkRibbonMat);

    const blockMat = new THREE.MeshStandardMaterial({ color: 0xf4e4ea, roughness: 0.9, metalness: 0.04 });
    const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 1.54), blockMat);
    leftBlock.position.set(-0.65, 0.01, 0);
    leftBlock.rotation.z = 0.21;
    const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 1.54), blockMat);
    rightBlock.position.set(0.65, 0.01, 0);
    rightBlock.rotation.z = -0.21;

    bibleGroup.add(leftCover, rightCover, spine, leftBlock, rightBlock, leftPage, rightPage, ribbon);
    sculpture.add(bibleGroup);

    // 4. Glossy 3D Birthday Balloons with curled satin strings bobbing gently around the sculpture
    const balloonSpecs: { x: number; y: number; z: number; s: number; color: number; metalness: number; phase: number }[] = [
      { x: -2.45, y: 1.55, z: -0.9, s: 0.62, color: 0xf472b6, metalness: 0.28, phase: 0.0 },
      { x: -2.85, y: 0.25, z: -1.4, s: 0.48, color: 0xfbcfe8, metalness: 0.35, phase: 1.4 },
      { x: 2.35, y: 1.65, z: -1.2, s: 0.56, color: 0xf5c878, metalness: 0.72, phase: 2.3 },
      { x: 2.65, y: 0.15, z: -1.5, s: 0.44, color: 0xf472b6, metalness: 0.28, phase: 3.1 },
      { x: -1.9, y: -1.0, z: -1.8, s: 0.42, color: 0xf9a8d4, metalness: 0.35, phase: 4.0 },
      { x: 1.85, y: -1.15, z: -1.6, s: 0.4, color: 0xffd9e8, metalness: 0.42, phase: 5.1 },
    ];

    const balloonGroups: { group: THREE.Group; baseY: number; phase: number }[] = [];
    const stringMat = new THREE.MeshBasicMaterial({ color: 0xf5d0e1, transparent: true, opacity: 0.55 });

    balloonSpecs.forEach((spec) => {
      const bg = new THREE.Group();
      bg.position.set(spec.x, spec.y, spec.z);

      const bMat = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        metalness: spec.metalness,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });

      const body = new THREE.Mesh(new THREE.SphereGeometry(spec.s, 24, 24), bMat);
      body.scale.set(0.88, 1.12, 0.88);
      bg.add(body);

      const knot = new THREE.Mesh(new THREE.ConeGeometry(spec.s * 0.15, spec.s * 0.2, 12), bMat);
      knot.position.y = -spec.s * 1.15;
      bg.add(knot);

      // Graceful curved string hanging down
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -spec.s * 1.22, 0),
        new THREE.Vector3(0.08, -spec.s * 1.85, 0.05),
        new THREE.Vector3(-0.07, -spec.s * 2.55, -0.04),
        new THREE.Vector3(0.04, -spec.s * 3.15, 0.02),
      ]);
      const sMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 6, false), stringMat);
      bg.add(sMesh);

      sculpture.add(bg);
      balloonGroups.push({ group: bg, baseY: spec.y, phase: spec.phase });
    });

    // 5. Instanced Blush-Pink & Champagne Sparkles drifting upward
    const moteCount = 130;
    const pinkGlowTex = createGlowSpriteTexture('#FFF0F6', '#F472B6');
    const moteGeo = new THREE.PlaneGeometry(0.2, 0.2);
    const moteMat = new THREE.MeshBasicMaterial({
      map: pinkGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.88,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motes.frustumCulled = false;

    const moteData = Array.from({ length: moteCount }, () => ({
      x: (Math.random() - 0.5) * 16,
      y: (Math.random() - 0.5) * 10,
      z: (Math.random() - 0.5) * 9 - 1.5,
      speed: 0.22 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      size: 0.5 + Math.random() * 1.45,
    }));
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const applyLayout = () => {
      const w = container.clientWidth || 1;
      const h = Math.max(container.clientHeight || 1, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (w >= 1024) {
        sculpture.position.set(-2.35, 0.05, 0);
        sculpture.scale.setScalar(1.0);
      } else if (w >= 768) {
        sculpture.position.set(-1.6, 0.1, -0.6);
        sculpture.scale.setScalar(0.84);
      } else {
        sculpture.position.set(0, 1.15, -1.7);
        sculpture.scale.setScalar(0.66);
      }
    };
    applyLayout();

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', applyLayout);

    let frameId = 0;
    let disposed = false;
    const startTime = performance.now();

    const renderFrame = () => {
      if (disposed) return;
      const elapsed = prefersReducedMotion ? 0 : (performance.now() - startTime) * 0.001;

      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      crossGroup.rotation.y = elapsed * 0.35 + smoothX * 0.32;
      crossGroup.rotation.x = Math.sin(elapsed * 0.7) * 0.06 + smoothY * 0.14;
      crossGroup.position.y = 0.78 + Math.sin(elapsed * 1.15) * 0.14;

      ringOuter.rotation.z = elapsed * 0.16;
      ringOuter.rotation.y = -0.25 + elapsed * 0.12 + smoothX * 0.2;
      ringMid.rotation.x = -0.55 + elapsed * 0.22;
      ringMid.rotation.y = 0.42 - elapsed * 0.18;
      ringInner.rotation.z = 0.35 - elapsed * 0.28;
      ringInner.rotation.x = 0.75 + Math.sin(elapsed * 0.6) * 0.18;

      bibleGroup.position.y = -1.52 + Math.sin(elapsed * 0.95 + 1.2) * 0.1;
      bibleGroup.rotation.y = 0.08 + Math.sin(elapsed * 0.45) * 0.12 + smoothX * 0.16;
      bibleGroup.rotation.x = 0.42 + smoothY * 0.08;

      // Gently bob each 3D birthday balloon
      balloonGroups.forEach(({ group, baseY, phase }) => {
        group.position.y = baseY + Math.sin(elapsed * 1.25 + phase) * 0.22;
        group.rotation.z = Math.sin(elapsed * 0.8 + phase) * 0.08;
        group.rotation.y = elapsed * 0.18 + phase;
      });

      bibleGlowLight.intensity = 12 + Math.sin(elapsed * 2.1) * 2.5;

      for (let i = 0; i < moteCount; i++) {
        const d = moteData[i];
        const y = ((d.y + 5 + elapsed * d.speed) % 10) - 5;
        const x = d.x + Math.sin(elapsed * 0.6 + d.phase) * 0.35 + smoothX * 0.22;
        const pulse = 0.75 + Math.sin(elapsed * 2.0 + d.phase) * 0.25;
        _pos.set(x, y, d.z);
        _euler.set(0, 0, elapsed * 0.2 + d.phase);
        _quat.setFromEuler(_euler);
        _scale.setScalar(d.size * pulse);
        _mat4.compose(_pos, _quat, _scale);
        motes.setMatrixAt(i, _mat4);
      }
      motes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, renderFrame, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', applyLayout);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envTex.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_28%_45%,rgba(244,114,182,0.28),transparent_58%),radial-gradient(ellipse_at_80%_20%,rgba(245,200,120,0.2),transparent_55%),#1C0D18]"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
