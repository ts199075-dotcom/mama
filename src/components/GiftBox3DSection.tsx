import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Check,
  Copy,
  Gift,
  Heart,
  PartyPopper,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  playBirthdayReveal,
  playPrankPop,
  stopBirthdayMelody,
} from '../lib/audio';
import {
  createContactShadowTexture,
  createGiftWrapTexture,
  createGlowSpriteTexture,
  detectSoftwareGl,
  disposeObjectTree,
  scheduleAfterDraw,
} from '../lib/webgl';

interface GiftBox3DSectionProps {
  muted: boolean;
  onToggleMute: () => void;
}

const POEM_LINES: [string, string][] = [
  ['يَا نُورَ بَيْتٍ ضَاءَ بِالإِيمَانِ', 'وَيَا عَبِيرَ الحُبِّ وَالتَّحْنَانِ'],
  ['يَا أُمُّنَا الفُضْلَى، وَفِي عَيْنَيْكِ كَمْ', 'تَرْتَاحُ أَرْوَاحٌ مِنَ الأَحْزَانِ'],
  ['فِي ضِحْكَةِ الوَجْهِ البَشُوشِ حِكَايَةٌ', 'تَمْحُو التَّعَبَ بِأَرْقَى مَا فِي الوِجْدَانِ'],
  ['أَنْتِ الأَمَانُ وَأَنْتِ أَجْمَلُ دَعْوَةٍ', 'تَسْمُو بِنَا فِي قِمَّةِ الإِحْسَانِ'],
  ['عِيدٌ سَعِيدٌ يَا حَبِيبَةَ عُمْرِنَا', 'يَا أَغْلَى نِعْمَةٍ عَلَى الأَزْمَانِ'],
  ['تَاسُونِي فِيبِي، دُمْتِ لَنَا مَنَارَةً', 'تَبْقَى عَلَى مَرِّ الزَّمَانِ أَمَانِي'],
];

const LETTER_PARAGRAPHS = [
  'كل سنة وانتي طيبة يا أحلى وأحن أم في الدنيا كلها… يا ماما فيبي يا نور بيتنا وقلبه الدافي. يمكن الضحكة والمقلب الصغير اللي فوق دول خلّوكي تبتسمي شوية، بس بجد عمر ما في أي هدية أو موقع في العالم يقدر يعبّر عن جزء صغير من اللي جوانا ليكي.',
  'من يوم ما وعينا على الدنيا وإنتي السند الحقيقي، الحضن اللي بنرجعله لما الدنيا تضيق بينا، والصوت اللي بيطمننا قبل ما نتكلم أصلاً. كم مرة سهرتي علشان نرتاح؟ وكم مرة شيلتي همومنا في قلبك وابتسمتي في وشنا علشان متزعليناش؟ وكم دعوة رفعتيها في السر وإحنا نايمين هي السبب في كل خير وبركة بنشوفها النهارده؟',
  'إنتي مش بس أم… إنتي صاحبتنا، وملاذنا، والضحكة اللي بتغيّر طعم اليوم كله. كل أكلة حلوة عملتيها، كل خروجة جمعتنا، كل نصيحة طلعت من قلبك، وكل مرة وقفتي جنبنا وشجعتينا… دي كلها ذكريات غالية أوي عمرنا ما هننساها وهنفضل فخورين بيكي العمر كله.',
  'النهارده في عيد ميلادك بنصلي من كل قلبنا إن ربنا يحفظك لينا سنين كتير مليانة صحة وعافية، وراحة بال، وضحكة عمرها ما تفارق وشك، وإن كل أمنية جوه قلبك تتحقق بأكثر مما تطلبي أو تفتكري. يا رب دايماً نشوفك مبسوطة ومرتاحة وقلبنا كله فرحان بوجودك وسطنا.',
  'إحنا بنحبك أكتر بكتير مما تتخيلي… وكل سنة وانتي تاج راسنا، وفرحة بيتنا، وأحن ماما في الدنيا كلها.',
];

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

/**
 * Creates a smooth sculpted beveled 3D Heart geometry to crown the round velvet keepsake gift box.
 */
function createHeartGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.46);
  s.bezierCurveTo(0.05, -0.46, 0.56, -0.14, 0.56, 0.24);
  s.bezierCurveTo(0.56, 0.56, 0.16, 0.62, 0, 0.34);
  s.bezierCurveTo(-0.16, 0.62, -0.56, 0.56, -0.56, 0.24);
  s.bezierCurveTo(-0.56, -0.14, -0.05, -0.46, 0, -0.46);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

export function GiftBox3DSection({ muted, onToggleMute }: GiftBox3DSectionProps) {
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [copied, setCopied] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<0 | 1 | 2 | 3>(0);
  const animRef = useRef({
    shakeTimer: 0,
    shakeStrength: 0,
    lidPeekTimer: 0,
    lidTargetY: 0.88,
    lidTargetX: 0,
    lidTargetRotZ: 0,
    lidTargetRotX: 0,
    boxGlowTarget: 0.32,
  });

  stageRef.current = stage;

  const fireBigCelebration = () => {
    const colors = ['#F472B6', '#FBCFE8', '#FFF7FA', '#F5C878', '#EC4899'];
    confetti({ particleCount: 95, spread: 80, origin: { y: 0.62, x: 0.5 }, colors });
    window.setTimeout(() => {
      confetti({ particleCount: 65, angle: 60, spread: 68, origin: { y: 0.68, x: 0.15 }, colors });
      confetti({ particleCount: 65, angle: 120, spread: 68, origin: { y: 0.68, x: 0.85 }, colors });
    }, 320);
    window.setTimeout(() => {
      confetti({ particleCount: 75, spread: 95, origin: { y: 0.55, x: 0.5 }, colors });
    }, 780);
  };

  const handleOpenGift = () => {
    if (stage === 0) {
      setStage(1);
      animRef.current.shakeTimer = 0.65;
      animRef.current.shakeStrength = 0.2;
      animRef.current.lidPeekTimer = 1.15;
      animRef.current.boxGlowTarget = 1.4;
      playPrankPop(muted, 1);
      confetti({
        particleCount: 32,
        spread: 56,
        origin: { y: 0.62 },
        colors: ['#F472B6', '#FBCFE8', '#FFF7FA'],
      });
    } else if (stage === 1) {
      setStage(2);
      animRef.current.shakeTimer = 0.8;
      animRef.current.shakeStrength = 0.28;
      animRef.current.lidPeekTimer = 1.35;
      animRef.current.boxGlowTarget = 2.2;
      playPrankPop(muted, 2);
      confetti({
        particleCount: 44,
        spread: 66,
        origin: { y: 0.6 },
        colors: ['#F472B6', '#F5C878', '#FBCFE8'],
      });
    } else if (stage === 2) {
      setStage(3);
      animRef.current.shakeTimer = 0.55;
      animRef.current.shakeStrength = 0.2;
      animRef.current.lidPeekTimer = 0;
      animRef.current.lidTargetY = 2.9;
      animRef.current.lidTargetX = 1.9;
      animRef.current.lidTargetRotZ = -0.5;
      animRef.current.lidTargetRotX = 0.28;
      animRef.current.boxGlowTarget = 4.0;
      playBirthdayReveal(muted);
      fireBigCelebration();
    }
  };

  const handleReplay = () => {
    stopBirthdayMelody();
    setStage(0);
    animRef.current.shakeTimer = 0;
    animRef.current.lidPeekTimer = 0;
    animRef.current.lidTargetY = 0.88;
    animRef.current.lidTargetX = 0;
    animRef.current.lidTargetRotZ = 0;
    animRef.current.lidTargetRotX = 0;
    animRef.current.boxGlowTarget = 0.32;
  };

  const handleCopyLetter = async () => {
    const poemText = POEM_LINES.map(([a, b]) => `${a}   *   ${b}`).join('\n');
    const bodyText = LETTER_PARAGRAPHS.join('\n\n');
    const full = `عيد ميلاد سعيد يا تاسوني فيبي\n\n${poemText}\n\n${bodyText}\n\nبنحبك أوي، ولادك وعيلتك كلها`;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  // New iconic 3D Gift Shape: Fluted Round Velvet Pink Hatbox / Keepsake Box crowned with a Sculpted 3D Heart & Pearl Halo
  useEffect(() => {
    const container = canvasMountRef.current;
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
    renderer.toneMappingExposure = 1.16;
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
    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 1) / Math.max(container.clientHeight || 1, 1),
      0.1,
      100
    );
    camera.position.set(0, 2.9, 7.6);
    camera.lookAt(0, 0.9, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    scene.add(new THREE.HemisphereLight(0xfce7f3, 0x451a30, 1.08));
    const key = new THREE.DirectionalLight(0xfff1f6, 2.6);
    key.position.set(4.5, 7.2, 5.4);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xf472b6, 1.9);
    rim.position.set(-5.0, 4.0, -4.5);
    scene.add(rim);

    const innerGlowLight = new THREE.PointLight(0xfbcfe8, 2.8, 11, 1.4);
    innerGlowLight.position.set(0, 1.15, 0);
    scene.add(innerGlowLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const wrapTex = createGiftWrapTexture(maxAniso, '#D94B8B');
    const lidTex = createGiftWrapTexture(maxAniso, '#E9649F');

    const velvetCylinderMat = new THREE.MeshPhysicalMaterial({
      map: wrapTex,
      roughness: 0.62,
      metalness: 0.14,
      sheen: 0.92,
      sheenColor: new THREE.Color(0xffd6e9),
    });

    const velvetLidMat = new THREE.MeshPhysicalMaterial({
      map: lidTex,
      roughness: 0.56,
      metalness: 0.16,
      sheen: 0.95,
      sheenColor: new THREE.Color(0xffeaf4),
    });

    const pearlSatinMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff0f5,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
    });

    const champagneGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4c87e,
      metalness: 0.92,
      roughness: 0.19,
      clearcoat: 0.4,
    });

    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xf43f7f,
      metalness: 0.2,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      emissive: 0x5c0f2d,
      emissiveIntensity: 0.35,
    });

    const innerGlowCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffeaf4,
      transparent: true,
      opacity: 0.55,
    });

    // Contact shadow grounding
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: createContactShadowTexture('rgba(0,0,0,0.68)'),
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.94;
    scene.add(shadowPlane);

    const giftRoot = new THREE.Group();
    scene.add(giftRoot);

    // 1. Round Fluted Velvet Keepsake Hatbox Base
    const boxBody = new THREE.Group();
    const drumMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.38, 1.72, 48),
      velvetCylinderMat
    );
    boxBody.add(drumMesh);

    // Tiered champagne-gold plinth base ring
    const basePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.48, 1.54, 0.14, 48),
      champagneGoldMat
    );
    basePlinth.position.y = -0.84;
    boxBody.add(basePlinth);

    // Horizontal pearl-satin waist sash wrapping around the drum
    const waistBand = new THREE.Mesh(
      new THREE.CylinderGeometry(1.41, 1.41, 0.24, 48, 1, true),
      pearlSatinMat
    );
    waistBand.position.y = -0.02;
    boxBody.add(waistBand);

    // 20 instanced vertical champagne-gold flutes hugging the round hatbox
    const fluteCount = 20;
    const fluteGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.62, 10);
    const flutes = new THREE.InstancedMesh(fluteGeo, champagneGoldMat, fluteCount);
    for (let i = 0; i < fluteCount; i++) {
      const a = (i / fluteCount) * Math.PI * 2;
      _pos.set(Math.cos(a) * 1.39, 0, Math.sin(a) * 1.39);
      _mat4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
      flutes.setMatrixAt(i, _mat4);
    }
    flutes.instanceMatrix.needsUpdate = true;
    flutes.computeBoundingSphere();
    boxBody.add(flutes);

    // Glowing inner core light inside the round opening
    const glowCore = new THREE.Mesh(new THREE.CircleGeometry(1.28, 40), innerGlowCoreMat);
    glowCore.rotation.x = -Math.PI / 2;
    glowCore.position.y = 0.87;
    boxBody.add(glowCore);

    giftRoot.add(boxBody);

    // 2. Round Overhanging Lid + Floating Sculpted 3D Heart Crown
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.88, 0);

    const lidCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(1.48, 1.48, 0.36, 48),
      velvetLidMat
    );
    lidGroup.add(lidCylinder);

    // Gold lip trim around bottom edge of round lid
    const lidLip = new THREE.Mesh(
      new THREE.TorusGeometry(1.49, 0.038, 14, 60),
      champagneGoldMat
    );
    lidLip.rotation.x = Math.PI / 2;
    lidLip.position.y = -0.17;
    lidGroup.add(lidLip);

    // Ring of tiny pearls around top rim of the lid
    const pearlCount = 24;
    const pearlGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const pearls = new THREE.InstancedMesh(pearlGeo, pearlSatinMat, pearlCount);
    for (let i = 0; i < pearlCount; i++) {
      const a = (i / pearlCount) * Math.PI * 2;
      _pos.set(Math.cos(a) * 1.34, 0.19, Math.sin(a) * 1.34);
      _mat4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
      pearls.setMatrixAt(i, _mat4);
    }
    pearls.instanceMatrix.needsUpdate = true;
    pearls.computeBoundingSphere();
    lidGroup.add(pearls);

    // Small pedestal cushion on lid center
    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.72, 0.16, 32),
      pearlSatinMat
    );
    cushion.position.y = 0.24;
    lidGroup.add(cushion);

    // Gleaming 3D Sculpted Heart crowning the gift box!
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0, 0.92, 0);
    const heartMesh = new THREE.Mesh(createHeartGeometry(), heartMat);
    heartGroup.add(heartMesh);

    // Delicate tilted gold halo circling the crowning heart
    const heartHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.024, 14, 56),
      champagneGoldMat
    );
    heartHalo.rotation.set(0.42, 0.25, 0.18);
    heartGroup.add(heartHalo);
    lidGroup.add(heartGroup);

    // Twin graceful silk streamers flowing down from the lid rim
    const makeStreamer = (side: 1 | -1) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.42, 0.18, 0.95),
        new THREE.Vector3(side * 0.56, 0.05, 1.48),
        new THREE.Vector3(side * 0.74, -0.35, 1.56),
        new THREE.Vector3(side * 0.62, -0.82, 1.45),
      ]);
      const geo = new THREE.TubeGeometry(curve, 22, 0.055, 8, false);
      geo.scale(1.2, 1, 0.45);
      return new THREE.Mesh(geo, champagneGoldMat);
    };
    lidGroup.add(makeStreamer(1), makeStreamer(-1));

    giftRoot.add(lidGroup);

    // 3. Swirling Rose-Pink & Champagne Sparkles rising around/out of the round hatbox
    const sparkCount = 82;
    const glowTex = createGlowSpriteTexture('#FFF0F6', '#F472B6');
    const sparkGeo = new THREE.PlaneGeometry(0.2, 0.2);
    const sparkMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.92,
    });
    const sparks = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
    sparks.frustumCulled = false;

    const sparkData = Array.from({ length: sparkCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.3 + Math.random() * 1.9,
      heightOffset: Math.random() * 4.6,
      speed: 0.45 + Math.random() * 0.85,
      size: 0.5 + Math.random() * 1.25,
    }));
    scene.add(sparks);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      const w = container.clientWidth || 1;
      const h = Math.max(container.clientHeight || 1, 1);
      camera.aspect = w / h;
      camera.position.z = w < 520 ? 8.9 : 7.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    let currentLidY = 0.88;
    let currentLidX = 0;
    let currentLidRotZ = 0;
    let currentLidRotX = 0;
    let currentGlow = 0.32;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      const elapsed = prefersReducedMotion ? 0 : (now - startTime) * 0.001;
      lastTime = now;

      const anim = animRef.current;

      let shakeRotZ = 0;
      let shakeRotX = 0;
      if (anim.shakeTimer > 0) {
        anim.shakeTimer = Math.max(0, anim.shakeTimer - dt);
        const decay = anim.shakeTimer;
        shakeRotZ = Math.sin(elapsed * 42) * anim.shakeStrength * decay;
        shakeRotX = Math.cos(elapsed * 34) * anim.shakeStrength * 0.65 * decay;
      }

      let targetY = anim.lidTargetY;
      let targetX = anim.lidTargetX;
      let targetRZ = anim.lidTargetRotZ;
      let targetRX = anim.lidTargetRotX;

      if (anim.lidPeekTimer > 0) {
        anim.lidPeekTimer = Math.max(0, anim.lidPeekTimer - dt);
        const isStage2 = stageRef.current === 2;
        const arc = Math.sin(Math.min(1, anim.lidPeekTimer / (isStage2 ? 1.35 : 1.15)) * Math.PI);
        targetY = 0.88 + arc * (isStage2 ? 1.48 : 0.94);
        targetRZ = arc * (isStage2 ? 0.38 : -0.24);
        targetRX = arc * 0.16;
      }

      currentLidY = THREE.MathUtils.damp(currentLidY, targetY, 7.5, dt);
      currentLidX = THREE.MathUtils.damp(currentLidX, targetX, 5.5, dt);
      currentLidRotZ = THREE.MathUtils.damp(currentLidRotZ, targetRZ, 7.0, dt);
      currentLidRotX = THREE.MathUtils.damp(currentLidRotX, targetRX, 7.0, dt);
      currentGlow = THREE.MathUtils.damp(currentGlow, anim.boxGlowTarget, 4.5, dt);

      lidGroup.position.set(currentLidX, currentLidY, 0);
      lidGroup.rotation.set(currentLidRotX, 0, currentLidRotZ);

      // Gentle heartbeat pulse and stately spin on the crowning 3D Heart
      const beat = 1 + Math.sin(elapsed * 3.1) * 0.045;
      heartGroup.scale.setScalar(beat);
      heartGroup.position.y = 0.94 + Math.sin(elapsed * 1.6) * 0.08;
      heartHalo.rotation.z = elapsed * 0.5;

      giftRoot.rotation.y = elapsed * (stageRef.current === 3 ? 0.25 : 0.42);
      giftRoot.rotation.z = shakeRotZ;
      giftRoot.rotation.x = shakeRotX;
      giftRoot.position.y = Math.sin(elapsed * 1.4) * 0.08;

      innerGlowLight.intensity = 2.6 + currentGlow * 4.5;
      innerGlowCoreMat.opacity = Math.min(0.95, 0.28 + currentGlow * 0.2);

      const isOpen = stageRef.current === 3;
      const spreadBoost = isOpen ? 1.0 : 1.45;
      const speedBoost = isOpen ? 1.9 : 0.85;
      for (let i = 0; i < sparkCount; i++) {
        const d = sparkData[i];
        const y = -0.2 + ((d.heightOffset + elapsed * d.speed * speedBoost) % 4.6);
        const r = isOpen ? d.radius * 0.55 + y * 0.22 : d.radius * spreadBoost;
        const a = d.angle + elapsed * 0.35;
        _pos.set(Math.cos(a) * r, y, Math.sin(a) * r);
        _euler.set(0, 0, elapsed * 0.5 + d.angle);
        _quat.setFromEuler(_euler);
        _scale.setScalar(d.size * (isOpen ? 1.2 : 0.72));
        _mat4.compose(_pos, _quat, _scale);
        sparks.setMatrixAt(i, _mat4);
      }
      sparks.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      stopBirthdayMelody();
      envTex.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="gift"
      className="relative z-10 py-20 sm:py-28 bg-gradient-to-b from-[#23101E] via-[#2C1426] to-[#1C0D18] border-t border-[#F472B6]/22 overflow-hidden"
    >
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-medium text-[#F9A8D4]">المفاجأة الكبيرة</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#FFF7FA] [text-wrap:balance]">
            هدية خاصة لـ تاسوني فيبي
          </h2>
          <p className="mt-3 text-[15px] text-[#DBC1CC]">
            {stage < 3
              ? 'اضغطي على الزر أو على صندوق القلب وشوفي اللي مخبيينه ليكي جوّاه.'
              : 'مفاجأة! كل سنة وانتي طيبة يا أحلى أم في الدنيا كلها.'}
          </p>
        </div>

        <div className="relative mt-8 mx-auto max-w-3xl">
          {!webglFallback ? (
            <button
              type="button"
              onClick={stage < 3 ? handleOpenGift : fireBigCelebration}
              aria-label={stage < 3 ? 'اضغطي لفتح الهدية' : 'إطلاق الاحتفال'}
              className="relative block w-full h-[380px] sm:h-[460px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6]/60 rounded-2xl"
            >
              <div ref={canvasMountRef} className="w-full h-full pointer-events-none" />
            </button>
          ) : (
            <div className="w-full h-[260px] flex items-center justify-center">
              <button
                type="button"
                onClick={stage < 3 ? handleOpenGift : fireBigCelebration}
                className="w-40 h-40 rounded-full bg-gradient-to-br from-[#EC4899] to-[#9D174D] border-2 border-[#FBCFE8] flex items-center justify-center shadow-2xl cursor-pointer animate-gentle-float"
              >
                <Heart className="w-16 h-16 text-[#FFF7FA] fill-current" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C0D18]/85 border border-[#F472B6]/30 text-xs text-[#F9A8D4] hover:border-[#FBCFE8] cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{muted ? 'الصوت مكتوم' : 'الصوت شغال'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center text-center">
          <AnimatePresence mode="wait">
            {stage === 0 && (
              <motion.div
                key="stage-0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-4"
              >
                <button
                  type="button"
                  onClick={handleOpenGift}
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-l from-[#F472B6] via-[#F9A8D4] to-[#F5C878] hover:brightness-110 text-[#1C0D18] text-base sm:text-lg font-bold shadow-[0_12px_40px_rgba(244,114,182,0.34)] transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                >
                  <Gift className="w-5 h-5" />
                  <span>افتحي الهدية</span>
                </button>
                <p className="text-xs text-[#C7AAB8]">اضغطي علشان تفتحي صندوق القلب</p>
              </motion.div>
            )}

            {stage === 1 && (
              <motion.div
                key="stage-1"
                initial={{ opacity: 0, scale: 0.9, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg rounded-2xl bg-[#31172A] border border-[#F472B6]/45 p-7 sm:p-8 shadow-2xl space-y-4"
              >
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#FBCFE8]">
                  ضحكت عليكي! افتحي تاني 😄
                </h3>
                <p className="text-[15px] leading-relaxed text-[#F0DEE6]">
                  كل سنة وانتي طيبة يا ست الكل… بس مش بالسهولة دي هتاخدي الهدية، لسه في مفاجأة
                  تانية مستنياكي!
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenGift}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-l from-[#F472B6] to-[#F9A8D4] hover:brightness-110 text-[#1C0D18] text-base font-bold transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                  >
                    <Gift className="w-5 h-5" />
                    <span>افتحي تاني</span>
                  </button>
                </div>
              </motion.div>
            )}

            {stage === 2 && (
              <motion.div
                key="stage-2"
                initial={{ opacity: 0, scale: 0.9, rotate: -1, y: 14 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg rounded-2xl bg-[#35182C] border border-[#F9A8D4]/50 p-7 sm:p-8 shadow-2xl space-y-4"
              >
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#FBCFE8]">
                  لأ… خلي بالك طويل شوية! 😂
                </h3>
                <p className="text-[15px] leading-relaxed text-[#F0DEE6]">
                  أنتي عارفة إننا بنحب نغيظك شوية… اصبري كمان ثانية وشوفي اللي مستنيكي جوه بجد!
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenGift}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-l from-[#F472B6] via-[#F9A8D4] to-[#F5C878] hover:brightness-110 text-[#1C0D18] text-base font-bold transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                  >
                    <PartyPopper className="w-5 h-5" />
                    <span>خلاص آخر مرة.. افتحيها بجد!</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {stage === 3 && (
              <motion.article
                key="stage-3-letter"
                initial={{ opacity: 0, y: 36, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 w-full max-w-3xl text-right rounded-3xl bg-[#261120] border border-[#F472B6]/42 shadow-[0_24px_80px_rgba(0,0,0,0.55)] overflow-hidden"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#EC4899] via-[#FBCFE8] to-[#F5C878]" />

                <div className="p-7 sm:p-12 space-y-10">
                  <header className="text-center space-y-2 pb-8 border-b border-[#F472B6]/22">
                    <p className="text-xs sm:text-sm text-[#F9A8D4]">إلى ست الكل وأغلى إنسانة</p>
                    <h3 className="font-display text-3xl sm:text-5xl font-bold pink-gold-text">
                      عيد ميلاد سعيد يا تاسوني فيبي
                    </h3>
                    <p className="text-xs sm:text-sm text-[#DBC1CC]">
                      من ولادك وعيلتك اللي بيحبوكي أوي
                    </p>
                  </header>

                  <div className="rounded-2xl bg-[#1C0D18] border border-[#F472B6]/28 px-5 py-7 sm:px-9 sm:py-9 space-y-5">
                    <p className="text-center text-xs font-medium text-[#F9A8D4] pb-2">
                      أبيات مهداة إلى قلبك الطيب
                    </p>
                    <div className="space-y-4">
                      {POEM_LINES.map(([first, second], idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 + idx * 0.12, duration: 0.45 }}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-8 text-center font-display text-xl sm:text-[23px] leading-[1.9] text-[#FDE8F2]"
                        >
                          <p>{first}</p>
                          <p>{second}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5 text-[16px] sm:text-[17px] leading-[2.05] text-[#F5E7EE]">
                    {LETTER_PARAGRAPHS.map((para, idx) => (
                      <motion.p
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.85 + idx * 0.14, duration: 0.5 }}
                      >
                        {para}
                      </motion.p>
                    ))}
                  </div>

                  <div className="pt-6 border-t border-[#F472B6]/22 text-left space-y-1">
                    <p className="font-display text-2xl sm:text-3xl font-bold text-[#FBCFE8]">
                      بكل الحب والتقدير… ولادك وعيلتك كلها
                    </p>
                    <p className="text-sm text-[#DBC1CC]">
                      ربنا يديم ضحكتك ويحفظك لينا دايماً يا أحن ماما
                    </p>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={fireBigCelebration}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-l from-[#F472B6] via-[#F9A8D4] to-[#F5C878] hover:brightness-110 text-[#1C0D18] text-sm font-bold transition-all cursor-pointer"
                    >
                      <PartyPopper className="w-4 h-4" />
                      <span>أطلقي الاحتفال تاني</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLetter}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#351A2E] hover:bg-[#46213C] border border-[#F472B6]/30 text-[#FFF7FA] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4 text-[#F9A8D4]" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'تم نسخ الرسالة' : 'انسخي الرسالة'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent hover:bg-[#351A2E] border border-[#F472B6]/28 text-[#EBD6E0] text-sm font-medium transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>اقفلي وافتحي من الأول</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
