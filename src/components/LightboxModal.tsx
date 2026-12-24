import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import type { FamilyPhoto } from '../data/photos';
import { CroppedPhoto } from './CroppedPhoto';

interface LightboxModalProps {
  photo: FamilyPhoto | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  liked: boolean;
  onToggleLike: (id: string) => void;
  currentIndex: number;
  totalCount: number;
}

export function LightboxModal({
  photo,
  onClose,
  onPrev,
  onNext,
  liked,
  onToggleLike,
  currentIndex,
  totalCount,
}: LightboxModalProps) {
  useEffect(() => {
    if (!photo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNext();
      if (e.key === 'ArrowRight') onPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photo, onClose, onNext, onPrev]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={photo.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] bg-[#120710]/95 flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl bg-[#24111F] border border-[#F472B6]/30 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-[1fr_340px]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق الصورة"
              className="absolute top-3 left-3 z-20 w-10 h-10 rounded-full bg-[#1C0D18]/85 border border-[#F472B6]/35 text-[#FFF7FA] hover:text-[#F9A8D4] hover:border-[#F9A8D4] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-[#150912] flex items-center justify-center p-4 sm:p-6 min-h-[300px] max-h-[66vh] md:max-h-[82vh]">
              <div className="w-full h-full flex items-center justify-center">
                <CroppedPhoto
                  photo={photo}
                  matchNativeRatio
                  priority
                  className="max-h-[60vh] md:max-h-[74vh] w-auto max-w-full rounded-lg shadow-xl border border-[#F472B6]/25"
                />
              </div>

              <button
                type="button"
                onClick={onPrev}
                aria-label="الصورة السابقة"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1C0D18]/85 border border-[#F472B6]/35 text-[#FFF7FA] hover:bg-[#F472B6] hover:text-[#1C0D18] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="الصورة التالية"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1C0D18]/85 border border-[#F472B6]/35 text-[#FFF7FA] hover:bg-[#F472B6] hover:text-[#1C0D18] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-r border-[#F472B6]/18">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#DBC1CC] tabular-nums">
                  <span>{photo.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {currentIndex + 1} / {totalCount}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#FBCFE8] leading-snug">
                  {photo.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-[#F0DEE6]">
                  {photo.caption}
                </p>
              </div>

              <div className="pt-5 border-t border-[#F472B6]/18 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onToggleLike(photo.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    liked
                      ? 'bg-[#EC4899] text-[#FFF7FA]'
                      : 'bg-[#351A2E] text-[#FFF7FA] hover:bg-[#46213C] border border-[#F472B6]/30'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                  <span>{liked ? 'محفوظة في القلب' : 'أحببت الذكرى'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
