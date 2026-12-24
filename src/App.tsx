import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowDown, Gift, Images, PartyPopper } from 'lucide-react';
import { FAMILY_PHOTOS, type FamilyPhoto } from './data/photos';
import { Navbar } from './components/Navbar';
import { FloatingPetals } from './components/FloatingPetals';
import { CroppedPhoto } from './components/CroppedPhoto';
import { HeroScene3D } from './components/HeroScene3D';
import { TributeSection } from './components/TributeSection';
import { Gallery3DSection } from './components/Gallery3DSection';
import { CandlesWishSection } from './components/CandlesWishSection';
import { GiftBox3DSection } from './components/GiftBox3DSection';
import { LightboxModal } from './components/LightboxModal';
import { stopBirthdayMelody } from './lib/audio';

const LIKES_STORAGE_KEY = 'tasouni_phoebe_likes_v1';

function loadLikedIds(): string[] {
  try {
    const raw = localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [selectedPhoto, setSelectedPhoto] = useState<FamilyPhoto | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>(loadLikedIds);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (muted) stopBirthdayMelody();
  }, [muted]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fireCelebration = () => {
    confetti({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#F472B6', '#FBCFE8', '#FFF7FA', '#F5C878', '#EC4899'],
    });
  };

  const selectedIndex = selectedPhoto
    ? FAMILY_PHOTOS.findIndex((p) => p.id === selectedPhoto.id)
    : -1;

  const handlePrevPhoto = () => {
    if (selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + FAMILY_PHOTOS.length) % FAMILY_PHOTOS.length;
    setSelectedPhoto(FAMILY_PHOTOS[prevIdx]);
  };

  const handleNextPhoto = () => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % FAMILY_PHOTOS.length;
    setSelectedPhoto(FAMILY_PHOTOS[nextIdx]);
  };

  return (
    <div dir="rtl" className="relative min-h-screen bg-[#1C0D18] text-[#FFF7FA]">
      {/* Delicate ambient falling pink petals & golden specks */}
      <FloatingPetals />

      <Navbar onJumpToGift={() => scrollToSection('gift')} />

      <main className="relative z-10">
        {/* 1. Hero Opening with Full-Bleed Interactive 3D Coptic Cross, Bible & Birthday Balloons */}
        <section
          id="hero"
          className="relative min-h-[100svh] flex items-center pt-20 pb-14 overflow-hidden bg-[#1C0D18]"
        >
          {/* Subtle softly-blended photo of son & mom directly behind the 3D cross */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-[2%] w-[96%] sm:w-[76%] lg:w-[46%] flex items-center justify-center pointer-events-none z-0"
          >
            <div
              className="w-full max-w-[560px] opacity-[0.34] saturate-[0.9]"
              style={{
                maskImage: 'radial-gradient(ellipse 68% 72% at 50% 44%, #000 30%, transparent 95%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 68% 72% at 50% 44%, #000 30%, transparent 95%)',
              }}
            >
              <CroppedPhoto
                photo={FAMILY_PHOTOS.find((p) => p.id === 'photo-church-altar') ?? FAMILY_PHOTOS[0]}
                matchNativeRatio
                priority
                className="w-full"
              />
            </div>
          </div>

          <div className="absolute inset-0 z-[2] pointer-events-none">
            <HeroScene3D />
          </div>

          {/* Measured directional scrim ensuring razor-sharp WCAG contrast for RTL text */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[3] bg-gradient-to-l from-[#1C0D18]/94 via-[#1C0D18]/58 to-[#1C0D18]/18 lg:from-[#1C0D18]/90 lg:via-[#1C0D18]/42 lg:to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-[3] h-32 bg-gradient-to-t from-[#1C0D18] to-transparent pointer-events-none"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 sm:px-8">
            <div className="max-w-xl lg:max-w-[600px] space-y-6">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="text-sm sm:text-[15px] font-medium text-[#F9A8D4]"
              >
                إلى ست الكل وأغلى أم · عيد ميلاد سعيد
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="font-display text-4xl sm:text-6xl lg:text-[68px] font-bold leading-[1.2] text-[#FFF7FA] [text-wrap:balance]"
              >
                كل سنة وانتي طيبة يا{' '}
                <span className="pink-gold-text">تاسوني فيبي</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.18 }}
                className="text-base sm:text-lg leading-[1.9] text-[#F0DEE6] max-w-[54ch]"
              >
                إلى أحن أم في الدنيا، اللي نوّرت بيتنا وقلوبنا بضحكتها وحنانها… عملنالك الصفحة الحلوة دي مخصوص علشان نحتفل بيكي وبكل ذكرى جميلة جمعِتنا معاكي.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}
                className="pt-2 flex flex-wrap items-center gap-3.5"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('gift')}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl bg-gradient-to-l from-[#F472B6] via-[#F9A8D4] to-[#F5C878] hover:brightness-110 text-[#1C0D18] text-sm sm:text-base font-bold transition-all shadow-[0_12px_36px_rgba(244,114,182,0.34)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Gift className="w-5 h-5" aria-hidden="true" />
                  <span>افتحي هديتك</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('gallery')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2E1627]/90 hover:bg-[#3B1C32] border border-[#F472B6]/35 text-[#FFF7FA] text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Images className="w-4 h-4 text-[#F9A8D4]" aria-hidden="true" />
                  <span>تصفّحي الذكريات</span>
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="pt-6 flex items-center gap-3 text-xs text-[#C7AAB8]"
              >
                <ArrowDown className="w-3.5 h-3.5 text-[#F472B6]" aria-hidden="true" />
                <span>انزلي لتحت علشان تعيشي الرحلة وتوصلي للتورتة والهدية</span>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Quiet Editorial Ribbon Divider */}
        <div className="border-y border-[#F472B6]/20 bg-[#251120] py-4">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#F0D9E4]">
            <span>تاسوني فيبي</span>
            <span aria-hidden="true" className="text-[#F472B6]">·</span>
            <span>ست الكل وأحن أم</span>
            <span aria-hidden="true" className="text-[#F472B6]">·</span>
            <span>ضحكتك بتنور حياتنا</span>
            <span aria-hidden="true" className="text-[#F472B6]">·</span>
            <span>كل سنة وانتي أغلى بركة</span>
          </div>
        </div>

        {/* 2. Tribute & Service Section with 3D-Tilt Portraits */}
        <TributeSection onSelectPhoto={setSelectedPhoto} />

        {/* 3. Interactive Three.js 3D Orbital Memory Gallery + Album Switch */}
        <Gallery3DSection
          onSelectPhoto={setSelectedPhoto}
          likedIds={likedIds}
          onToggleLike={toggleLike}
        />

        {/* 4. Interactive Two-Tier Pink Birthday Cake & Wishes Guestbook */}
        <CandlesWishSection muted={muted} />

        {/* 5. The Grand Finale: Interactive 3D Pink Prank Gift Box + Poem & Heartfelt Letter */}
        <GiftBox3DSection
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-10 border-t border-[#F472B6]/20 bg-[#150912] py-10">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
          <div>
            <p className="font-display text-xl font-bold pink-gold-text">
              عيد ميلاد سعيد يا تاسوني فيبي
            </p>
            <p className="mt-1 text-xs text-[#C7AAB8]">
              اتعمل بكل الحب والتقدير لـ ست الكل · ربنا يديم وجودك وبركتك لينا دايماً
            </p>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={fireCelebration}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F9A8D4] hover:text-[#FFF7FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PartyPopper className="w-3.5 h-3.5" />
              <span>زينة عيد الميلاد</span>
            </button>
            <a
              href="#hero"
              className="text-xs font-medium text-[#EBD6E0] hover:text-[#F9A8D4] transition-colors whitespace-nowrap shrink-0"
            >
              ارجعي لأول الصفحة
            </a>
          </div>
        </div>
      </footer>

      <LightboxModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
        liked={selectedPhoto ? likedIds.includes(selectedPhoto.id) : false}
        onToggleLike={toggleLike}
        currentIndex={selectedIndex}
        totalCount={FAMILY_PHOTOS.length}
      />
    </div>
  );
}
