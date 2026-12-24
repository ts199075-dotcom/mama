import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, PartyPopper, Send, Trash2, Wind } from 'lucide-react';
import { playCandleChime } from '../lib/audio';

interface CandlesWishSectionProps {
  muted: boolean;
}

const CANDLES = [
  { id: 0, label: 'صحة' },
  { id: 1, label: 'بركة' },
  { id: 2, label: 'فرحة' },
  { id: 3, label: 'أيام سعيدة' },
  { id: 4, label: 'راحة بال' },
  { id: 5, label: 'محبة' },
  { id: 6, label: 'عمر مديد' },
];

export interface SavedWish {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

const STORAGE_KEY = 'tasouni_phoebe_wishes_v1';

function loadWishes(): SavedWish[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CandlesWishSection({ muted }: CandlesWishSectionProps) {
  // Start with all 7 candles glowing festively on the birthday cake!
  const [litIds, setLitIds] = useState<number[]>(CANDLES.map((c) => c.id));
  const [blownIds, setBlownIds] = useState<number[]>([]);
  const [wishUnlocked, setWishUnlocked] = useState(false);

  const [wishes, setWishes] = useState<SavedWish[]>(loadWishes);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');

  const allOut = litIds.length === 0;

  const firePinkConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 85,
      origin: { y: 0.58 },
      colors: ['#F472B6', '#FBCFE8', '#FFF7FA', '#F5C878', '#EC4899'],
    });
  };

  const toggleCandle = (id: number) => {
    if (litIds.includes(id)) {
      // Blow out single candle
      setLitIds((prev) => {
        const next = prev.filter((item) => item !== id);
        if (next.length === 0) {
          setWishUnlocked(true);
          firePinkConfetti();
        }
        return next;
      });
      setBlownIds((prev) => [...prev.filter((x) => x !== id), id]);
      window.setTimeout(() => {
        setBlownIds((prev) => prev.filter((x) => x !== id));
      }, 1450);
    } else {
      // Relight candle
      playCandleChime(muted, id);
      setWishUnlocked(false);
      setLitIds((prev) => [...prev, id]);
    }
  };

  const blowOrLightAll = () => {
    if (allOut) {
      CANDLES.forEach((c, idx) => {
        window.setTimeout(() => playCandleChime(muted, idx), idx * 75);
      });
      setWishUnlocked(false);
      setLitIds(CANDLES.map((c) => c.id));
    } else {
      setBlownIds(litIds);
      setLitIds([]);
      setWishUnlocked(true);
      firePinkConfetti();
      window.setTimeout(() => setBlownIds([]), 1500);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) return;
    const entry: SavedWish = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: author.trim() || 'من قلب محب',
      text: cleanText,
      createdAt: new Date().toLocaleDateString('ar-EG', {
        day: 'numeric',
        month: 'long',
      }),
    };
    const next = [entry, ...wishes];
    setWishes(next);
    setAuthor('');
    setText('');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    playCandleChime(muted, 6);
  };

  const deleteWish = (id: string) => {
    const next = wishes.filter((w) => w.id !== id);
    setWishes(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <section id="candles" className="relative z-10 py-20 sm:py-28 bg-[#1C0D18]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 space-y-20">
        {/* Interactive Two-Tier Pink Birthday Cake */}
        <div className="rounded-3xl bg-[#271222] border border-[#F472B6]/28 px-5 py-12 sm:px-12 sm:py-16 text-center overflow-hidden">
          <p className="text-sm font-medium text-[#F9A8D4]">اتمنّي أمنية حلوة</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#FFF7FA] [text-wrap:balance]">
            تورتة عيد ميلاد تاسوني فيبي
          </h2>
          <p className="mt-3 text-[15px] text-[#DBC1CC] max-w-xl mx-auto">
            اضغطي على الشموع أو على زر «انفخي الشموع» علشان تطفيها وتتمنّي أمنيتك للسنة الجديدة.
          </p>

          {/* Layered Pink & Cream Birthday Cake Visual */}
          <div className="mt-12 mx-auto max-w-[460px] flex flex-col items-center select-none">
            {/* 7 Interactive Candles seated cleanly on the top cake tier */}
            <div className="relative z-20 flex items-end justify-center gap-3 sm:gap-5 px-4 mb-[-3px]">
              {CANDLES.map((candle, idx) => {
                const isLit = litIds.includes(candle.id);
                const isSmoking = blownIds.includes(candle.id);
                const hClass = idx === 3 ? 'h-16 sm:h-20' : idx === 2 || idx === 4 ? 'h-14 sm:h-16' : 'h-11 sm:h-14';
                return (
                  <button
                    key={candle.id}
                    type="button"
                    onClick={() => toggleCandle(candle.id)}
                    aria-label={isLit ? `إطفاء شمعة ${candle.label}` : `إشعال شمعة ${candle.label}`}
                    title={candle.label}
                    className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6] rounded-md"
                  >
                    <span className="relative h-9 w-6 flex items-end justify-center">
                      {isLit && (
                        <>
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 w-10 h-10 rounded-full bg-[radial-gradient(circle,rgba(255,220,145,0.65)_0%,rgba(244,114,182,0.22)_48%,transparent_72%)] pointer-events-none"
                          />
                          <span
                            aria-hidden="true"
                            className="relative w-3 h-6 rounded-[50%_50%_50%_50%/68%_68%_32%_32%] bg-gradient-to-t from-[#F472B6] via-[#F9D06B] to-[#FFFCE8] shadow-[0_0_14px_rgba(249,208,107,0.95)] animate-candle-flicker"
                          />
                        </>
                      )}
                      {isSmoking && !isLit && (
                        <span
                          aria-hidden="true"
                          className="w-2.5 h-2.5 rounded-full bg-[#F5E1EA]/70 blur-[2px] animate-smoke-rise"
                        />
                      )}
                    </span>
                    <span aria-hidden="true" className="w-[2px] h-1.5 bg-[#3D2430]" />
                    <span
                      aria-hidden="true"
                      className={`w-3.5 sm:w-4 ${hClass} rounded-t-sm border border-[#FFF0F6]/30 transition-all ${
                        idx % 2 === 0
                          ? 'bg-gradient-to-b from-[#FCE7F3] via-[#F9A8D4] to-[#EC4899]'
                          : 'bg-gradient-to-b from-[#FFF7E6] via-[#F9D79B] to-[#E2A954]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Top Cake Tier (Blush Cream & Pink Drip Icing) */}
            <div className="relative z-10 w-[230px] sm:w-[270px] h-[68px] sm:h-[78px] rounded-t-2xl bg-gradient-to-b from-[#FCE7F3] via-[#F9A8D4] to-[#F472B6] border border-[#FFF0F6]/35 shadow-lg overflow-hidden">
              {/* Cream drip scallop */}
              <div className="absolute top-0 inset-x-0 h-5 flex justify-around">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-6 rounded-b-full bg-[#FFF5FA] ${
                      i % 2 === 0 ? 'h-5' : 'h-7'
                    }`}
                  />
                ))}
              </div>
              {/* Gold pearl band */}
              <div className="absolute bottom-2 inset-x-2 flex justify-between items-center">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="w-2.5 h-2.5 rounded-full bg-[#FFF2C9] shadow-sm" />
                ))}
              </div>
            </div>

            {/* Bottom Cake Tier (Deep Berry-Rose Velvet & Champagne Ribbon) */}
            <div className="relative w-[300px] sm:w-[370px] h-[86px] sm:h-[96px] -mt-1 rounded-t-2xl bg-gradient-to-b from-[#E65C9C] via-[#C63D7C] to-[#98255A] border border-[#FBCFE8]/35 shadow-2xl overflow-hidden">
              {/* Frosting top drips */}
              <div className="absolute top-0 inset-x-0 h-6 flex justify-around">
                {Array.from({ length: 11 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-6 sm:w-7 rounded-b-full bg-[#FDE8F2] ${
                      i % 2 === 0 ? 'h-6' : 'h-9'
                    }`}
                  />
                ))}
              </div>
              {/* Name ribbon band across the front */}
              <div className="absolute inset-x-0 top-1/2 translate-y-1 flex items-center justify-center">
                <span className="font-display text-lg sm:text-xl font-bold text-[#FFF7FA] drop-shadow">
                  عيد ميلاد سعيد · فيبي
                </span>
              </div>
              {/* Bottom pearls */}
              <div className="absolute bottom-1.5 inset-x-2 flex justify-between">
                {Array.from({ length: 15 }).map((_, i) => (
                  <span key={i} className="w-2.5 h-2.5 rounded-full bg-[#FBCFE8]" />
                ))}
              </div>
            </div>

            {/* Cake Golden Stand Plate */}
            <div className="w-[332px] sm:w-[416px] h-4 rounded-full bg-gradient-to-b from-[#FBE5A4] via-[#E5B863] to-[#A87A2A] shadow-[0_12px_36px_rgba(244,114,182,0.3)]" />
            <div className="w-28 h-3 bg-gradient-to-b from-[#B48534] to-[#7A5618] rounded-b-xl" />

            {/* Unboxed candle wish labels */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#DBC1CC]">
              {CANDLES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCandle(c.id)}
                  className={`transition-colors cursor-pointer ${
                    litIds.includes(c.id) ? 'text-[#FBCFE8] font-semibold' : 'text-[#8F7080] line-through'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={blowOrLightAll}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-gradient-to-l from-[#F472B6] via-[#F9A8D4] to-[#F5C878] text-[#1C0D18] hover:brightness-110 transition-all shadow-[0_10px_30px_rgba(244,114,182,0.28)] cursor-pointer"
              >
                {allOut ? <Flame className="w-4 h-4" /> : <Wind className="w-4 h-4" />}
                <span>{allOut ? 'نوّري الشموع تاني' : 'انفخي الشموع واتمنّي أمنية'}</span>
              </button>
              <button
                type="button"
                onClick={firePinkConfetti}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-[#36182D] border border-[#F472B6]/30 text-[#FBCFE8] hover:bg-[#461F3B] transition-colors cursor-pointer"
              >
                <PartyPopper className="w-4 h-4" />
                <span>أطلقي زينة العيد</span>
              </button>
            </div>

            <AnimatePresence>
              {wishUnlocked && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-display text-2xl sm:text-3xl pink-gold-text"
                >
                  كل سنة وانتي طيبة وبألف خير يا تاسوني فيبي… ربنا يحقق كل أمنية في قلبك!
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Wishes Wall (LocalStorage guestbook) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#F9A8D4]">دفتر التهنئات</p>
            <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#FFF7FA]">
              سيبي كلمة حلوة لـ تاسوني فيبي
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#DBC1CC]">
              أي دعوة أو تهنئة بتتكتب هنا بتتحفظ على الجهاز علشان ترجعلها وتفرح بيها في أي وقت.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="wish-author" className="block text-xs font-medium text-[#EBD6E0] mb-1.5">
                  الاسم (اختياري)
                </label>
                <input
                  id="wish-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="مثلاً: ولادك أو أصحابك أو ولاد الخدمة"
                  className="w-full rounded-xl bg-[#2A1424] border border-[#F472B6]/25 focus:border-[#F472B6] focus:outline-none px-4 py-3 text-sm text-[#FFF7FA] placeholder:text-[#9F7C8E]"
                />
              </div>

              <div>
                <label htmlFor="wish-text" className="block text-xs font-medium text-[#EBD6E0] mb-1.5">
                  رسالتك أو دعوتك
                </label>
                <textarea
                  id="wish-text"
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                  placeholder="اكتبي تهنئة أو دعوة حلوة لتاسوني فيبي..."
                  className="w-full rounded-xl bg-[#2A1424] border border-[#F472B6]/25 focus:border-[#F472B6] focus:outline-none px-4 py-3 text-sm text-[#FFF7FA] placeholder:text-[#9F7C8E] resize-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-l from-[#F472B6] to-[#F9A8D4] hover:brightness-110 text-[#1C0D18] text-sm font-bold transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>أضيفي التهنئة</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {wishes.length === 0 ? (
              <div className="rounded-2xl bg-[#271222] border border-dashed border-[#F472B6]/30 p-8 text-center">
                <p className="font-display text-2xl text-[#FBCFE8]">
                  لسه دفتر التهنئات مستني أول كلمة منك
                </p>
                <p className="mt-2 text-sm text-[#DBC1CC]">
                  اكتبي دعوة أو ذكرى حلوة في النموذج وهتظهر هنا فوراً.
                </p>
              </div>
            ) : (
              wishes.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl bg-[#271222] border border-[#F472B6]/22 p-5 sm:p-6 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#DBC1CC]">
                      <span className="font-semibold text-[#F9A8D4]">{w.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{w.createdAt}</span>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#F5E7EE]">{w.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWish(w.id)}
                    aria-label="حذف التهنئة"
                    className="p-2 text-[#9F7C8E] hover:text-[#F472B6] transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
