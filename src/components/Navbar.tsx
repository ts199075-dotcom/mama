import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';

interface NavbarProps {
  onJumpToGift: () => void;
}

/**
 * Clean 3-zone top bar contract in RTL:
 * [Single-element Brand Wordmark] — [4 concise single-line nav links] — [1 primary action]
 */
export function Navbar({ onJumpToGift }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#1C0D18]/95 border-b border-[#F472B6]/25'
          : 'bg-[#1C0D18]/55 border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#hero"
          className="font-display text-2xl sm:text-[26px] font-bold tracking-normal pink-gold-text whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6]/70 rounded-sm"
        >
          تاسوني فيبي
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#EBD6E0]"
        >
          <a
            href="#hero"
            className="hover:text-[#F9A8D4] transition-colors whitespace-nowrap shrink-0"
          >
            البداية
          </a>
          <a
            href="#tribute"
            className="hover:text-[#F9A8D4] transition-colors whitespace-nowrap shrink-0"
          >
            البيت والمحبة
          </a>
          <a
            href="#gallery"
            className="hover:text-[#F9A8D4] transition-colors whitespace-nowrap shrink-0"
          >
            الذكريات
          </a>
          <a
            href="#candles"
            className="hover:text-[#F9A8D4] transition-colors whitespace-nowrap shrink-0"
          >
            التورتة والتهنئات
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onJumpToGift}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-[#1C0D18] bg-gradient-to-l from-[#F472B6] via-[#F9A8D4] to-[#F5C878] hover:brightness-110 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A8D4]"
          >
            <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>افتحي الهدية</span>
          </button>
        </div>
      </div>
    </header>
  );
}
