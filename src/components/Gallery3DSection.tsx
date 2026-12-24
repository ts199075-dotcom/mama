import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  Pause,
  Play,
} from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  FAMILY_PHOTOS,
  PHOTO_CATEGORIES,
  type FamilyPhoto,
  type PhotoCategory,
} from '../data/photos';
import { detectSoftwareGl, disposeObjectTree, scheduleAfterDraw } from '../lib/webgl';
import { CroppedPhoto } from './CroppedPhoto';

interface Gallery3DSectionProps {
  onSelectPhoto: (photo: FamilyPhoto) => void;
  likedIds: string[];
  onToggleLike: (id: string) => void;
}

export function Gallery3DSection({
  onSelectPhoto,
  likedIds,
  onToggleLike,
}: Gallery3DSectionProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'album'>('3d');
  const [category, setCategory] = useState<PhotoCategory>('all');
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [activeRingIndex, setActiveRingIndex] = useState(0);
  const [webglFallback, setWebglFallback] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef(autoRotate);
  const targetAngleRef = useRef(0);
  const lastFrontIdxRef = useRef(0);
  const onSelectRef = useRef(onSelectPhoto);

  autoRotateRef.current = autoRotate;
  onSelectRef.current = onSelectPhoto;

  const filteredPhotos = useMemo(() => {
    if (category === 'all') return FAMILY_PHOTOS;
    return FAMILY_PHOTOS.filter((p) => p.category === category);
  }, [category]);

  const stepRing = (dir: 1 | -1) => {
    const step = (Math.PI * 2) / FAMILY_PHOTOS.length;
    targetAngleRef.current += dir * step;
    setActiveRingIndex((prev) => (prev - dir + FAMILY_PHOTOS.length) % FAMILY_PHOTOS.length);
    setAutoRotate(false);
  };

  useEffect(() => {
    if (viewMode !== '3d') return;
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
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x23101e, 0.032);

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 1) / Math.max(container.clientHeight || 1, 1),
      0.1,
      100
    );
    camera.position.set(0, 1.15, 11.4);
    camera.lookAt(0, -0.15, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemi = new THREE.HemisphereLight(0xfbd5e6, 0x3b1829, 1.15);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffeaf1, 2.0);
    key.position.set(5, 8, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xf472b6, 1.35);
    rim.position.set(-6, 4, -5);
    scene.add(rim);

    // Rose-gold & champagne brushed picture frames
    const roseGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4b6c8,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.4,
    });
    const darkPlumTrimMat = new THREE.MeshStandardMaterial({
      color: 0x33162a,
      metalness: 0.2,
      roughness: 0.65,
    });

    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const radius = 5.45;
    const floorHalo = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.038, 14, 120), roseGoldMat);
    floorHalo.rotation.x = Math.PI / 2;
    floorHalo.position.y = -1.68;
    ringGroup.add(floorHalo);

    const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.55, 0.018, 10, 96), roseGoldMat);
    innerHalo.rotation.x = Math.PI / 2;
    innerHalo.position.y = -1.68;
    ringGroup.add(innerHalo);

    const textureLoader = new THREE.TextureLoader();
    const hitMeshes: THREE.Mesh[] = [];
    const frameGroups: THREE.Group[] = [];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    FAMILY_PHOTOS.forEach((photo, idx) => {
      const angle = (idx / FAMILY_PHOTOS.length) * Math.PI * 2;
      const ratio = photo.naturalWidth / photo.cropHeight;

      const baseH = ratio < 0.8 ? 2.25 : 1.72;
      const w = Math.min(2.35, Math.max(1.4, baseH * ratio));
      const h = w / ratio;

      const group = new THREE.Group();
      group.position.set(Math.sin(angle) * radius, (idx % 2 === 0 ? 0.14 : -0.14), Math.cos(angle) * radius);
      group.rotation.y = angle;

      const backing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.09), darkPlumTrimMat);
      backing.position.z = -0.05;
      group.add(backing);

      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.075, 0.13), roseGoldMat);
      frameTop.position.set(0, h / 2 + 0.08, 0);
      const frameBot = frameTop.clone();
      frameBot.position.y = -h / 2 - 0.08;
      const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.075, h + 0.24, 0.13), roseGoldMat);
      frameLeft.position.set(-w / 2 - 0.08, 0, 0);
      const frameRight = frameLeft.clone();
      frameRight.position.x = w / 2 + 0.08;
      group.add(frameTop, frameBot, frameLeft, frameRight);

      const tex = textureLoader.load(photo.src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      const vRepeat = photo.cropHeight / photo.naturalHeight;
      const vOffset = 1 - (photo.cropY + photo.cropHeight) / photo.naturalHeight;
      tex.repeat.set(1, vRepeat);
      tex.offset.set(0, vOffset);

      const photoMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff });
      const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
      photoMesh.position.z = 0.025;
      photoMesh.userData = { photo, index: idx };
      photoMesh.layers.enable(1);
      group.add(photoMesh);
      hitMeshes.push(photoMesh);

      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), roseGoldMat);
      pin.position.set(0, h / 2 + 0.21, 0);
      group.add(pin);

      ringGroup.add(group);
      frameGroups.push(group);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();

    let isDragging = false;
    let dragStartX = 0;
    let dragMoved = 0;
    let currentAngle = targetAngleRef.current;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragMoved = 0;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        dragStartX = e.clientX;
        dragMoved += Math.abs(dx);
        targetAngleRef.current += dx * 0.0055;
        if (dragMoved > 6) setAutoRotate(false);
      } else {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      if (dragMoved < 6) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          onSelectRef.current(hits[0].object.userData.photo as FamilyPhoto);
        }
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 1;
      const h = Math.max(container.clientHeight || 1, 1);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 13.6 : 11.4;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      if (autoRotateRef.current && !isDragging && !prefersReducedMotion) {
        targetAngleRef.current += dt * 0.16;
      }

      currentAngle = THREE.MathUtils.damp(currentAngle, targetAngleRef.current, 6.0, dt);
      ringGroup.rotation.y = currentAngle;

      const stepAngle = (Math.PI * 2) / FAMILY_PHOTOS.length;
      const rawIdx = Math.round(-currentAngle / stepAngle);
      const normalizedIdx = ((rawIdx % FAMILY_PHOTOS.length) + FAMILY_PHOTOS.length) % FAMILY_PHOTOS.length;
      if (normalizedIdx !== lastFrontIdxRef.current) {
        lastFrontIdxRef.current = normalizedIdx;
        setActiveRingIndex(normalizedIdx);
      }

      const elapsed = now * 0.001;
      if (!prefersReducedMotion) {
        frameGroups.forEach((fg, idx) => {
          fg.position.y = (idx % 2 === 0 ? 0.14 : -0.14) + Math.sin(elapsed * 1.1 + idx * 0.7) * 0.07;
        });
      }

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envTex.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [viewMode]);

  const frontPhoto = FAMILY_PHOTOS[activeRingIndex];

  return (
    <section
      id="gallery"
      className="relative z-10 py-20 sm:py-28 bg-[#23101E] border-y border-[#F472B6]/18 overflow-hidden"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#F9A8D4]">أجمل لحظاتنا معاً</p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#FFF7FA] [text-wrap:balance]">
              معرض الذكريات ثلاثي الأبعاد
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#DBC1CC]">
              اسحبي المعرض بالماوس أو بصباعك ولفي بين الصور، واضغطي على أي صورة علشان تفتحيها بالحجم الكامل.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="طريقة عرض الصور"
            className="inline-flex items-center gap-1 p-1 bg-[#31172A] border border-[#F472B6]/25 rounded-xl self-start md:self-auto shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '3d'}
              onClick={() => setViewMode('3d')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-gradient-to-l from-[#F472B6] to-[#F9A8D4] text-[#1C0D18]'
                  : 'text-[#EBD6E0] hover:text-[#FFF7FA]'
              }`}
            >
              معرض 3D
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'album'}
              onClick={() => setViewMode('album')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'album'
                  ? 'bg-gradient-to-l from-[#F472B6] to-[#F9A8D4] text-[#1C0D18]'
                  : 'text-[#EBD6E0] hover:text-[#FFF7FA]'
              }`}
            >
              ألبوم الصور
            </button>
          </div>
        </div>
      </div>

      {viewMode === '3d' && !webglFallback ? (
        <div className="relative mt-10 w-full h-[460px] sm:h-[560px]">
          <div ref={canvasMountRef} className="w-full h-full touch-pan-y" />

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(92vw,680px)] flex flex-col items-center z-20">
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#1C0D18]/92 border border-b-0 border-[#F472B6]/30 text-xs text-[#F9A8D4] hover:text-[#FFF7FA] cursor-pointer"
            >
              {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              <span>{dockOpen ? 'إخفاء التحكم' : 'إظهار التحكم'}</span>
            </button>

            {dockOpen && (
              <div className="w-full rounded-xl bg-[#1C0D18]/92 border border-[#F472B6]/30 px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => stepRing(1)}
                    aria-label="الصورة السابقة"
                    className="w-9 h-9 rounded-lg bg-[#31172A] border border-[#F472B6]/22 text-[#FFF7FA] hover:bg-[#F472B6] hover:text-[#1C0D18] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoRotate((r) => !r)}
                    aria-label={autoRotate ? 'إيقاف الدوران' : 'تشغيل الدوران'}
                    className="w-9 h-9 rounded-lg bg-[#31172A] border border-[#F472B6]/22 text-[#F9A8D4] hover:bg-[#F472B6] hover:text-[#1C0D18] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepRing(-1)}
                    aria-label="الصورة التالية"
                    className="w-9 h-9 rounded-lg bg-[#31172A] border border-[#F472B6]/22 text-[#FFF7FA] hover:bg-[#F472B6] hover:text-[#1C0D18] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="min-w-0 text-center flex-1 hidden sm:block">
                  <p className="text-sm font-semibold text-[#FFF7FA] truncate">{frontPhoto.title}</p>
                  <p className="text-xs text-[#DBC1CC] truncate">
                    {frontPhoto.categoryLabel} · {activeRingIndex + 1} / {FAMILY_PHOTOS.length}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPhoto(frontPhoto)}
                  className="px-4 py-2 text-xs sm:text-sm font-bold text-[#1C0D18] bg-gradient-to-l from-[#F472B6] to-[#F9A8D4] hover:brightness-110 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  افتحي الصورة
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 mt-10">
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {PHOTO_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat.id
                    ? 'bg-gradient-to-l from-[#F472B6] to-[#F9A8D4] text-[#1C0D18]'
                    : 'bg-[#31172A] text-[#EBD6E0] hover:text-[#FFF7FA] border border-[#F472B6]/20'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredPhotos.map((photo, idx) => {
              const isLiked = likedIds.includes(photo.id);
              return (
                <motion.article
                  key={photo.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.3) }}
                  className="break-inside-avoid group rounded-2xl overflow-hidden bg-[#2A1424] border border-[#F472B6]/20 hover:border-[#F9A8D4]/55 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectPhoto(photo)}
                    className="block w-full text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6]"
                  >
                    <CroppedPhoto photo={photo} matchNativeRatio className="w-full" />
                  </button>
                  <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#F9A8D4]">{photo.categoryLabel}</p>
                      <h3 className="mt-1 font-display text-xl font-bold text-[#FFF7FA] group-hover:text-[#FBCFE8] transition-colors">
                        {photo.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleLike(photo.id)}
                      aria-label={isLiked ? 'إزالة الإعجاب' : 'إعجاب بالصورة'}
                      className={`p-2 rounded-lg shrink-0 transition-colors cursor-pointer ${
                        isLiked
                          ? 'text-[#F472B6] bg-[#F472B6]/16'
                          : 'text-[#DBC1CC] hover:text-[#F9A8D4] hover:bg-[#3A1B31]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
