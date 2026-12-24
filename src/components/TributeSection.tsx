import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Sun } from 'lucide-react';
import { FAMILY_PHOTOS, type FamilyPhoto } from '../data/photos';
import { CroppedPhoto } from './CroppedPhoto';

interface TributeSectionProps {
  onSelectPhoto: (photo: FamilyPhoto) => void;
}

const PILLARS = [
  {
    icon: Heart,
    number: '٠١',
    title: 'قلب البيت وسنده',
    body: 'كل تفصيلة صغيرة في البيت عليها لمسة حنانك، كل صلاة في السر، وكل دعوة طالعة من قلبك بتحفظنا وتطمننا وتجمعنا دايماً على الخير.',
  },
  {
    icon: Sparkles,
    number: '٠٢',
    title: 'حضن بيطمن الدنيا',
    body: 'مهما كبرنا ومهما الدنيا شغلتنا، بتفضلي أنتي المكان اللي بنرجعله علشان نرتاح، ونلاقي فيه الكلمة الحلوة والقلب اللي بيسامح ويحتوي.',
  },
  {
    icon: Sun,
    number: '٠٣',
    title: 'ابتسامة بتغيّر الجو كله',
    body: 'ضحكتك الدافية وصبرك الطويل وروحك الحلوة هما اللي بيخلّوا أي يوم صعب يعدّي بسلام، وأي لحظة فرح تبقى مضاعفة ألف مرة.',
  },
];

function TiltPortraitCard({
  photo,
  onClick,
  className = '',
}: {
  photo: FamilyPhoto;
  onClick: () => void;
  className?: string;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 10, ry: x * 12, active: true });
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
      className={`group relative block w-full text-right rounded-2xl overflow-hidden bg-[#2A1424] border border-[#F472B6]/30 shadow-2xl cursor-pointer transition-transform duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6] ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
          tilt.active ? 1.02 : 1
        })`,
      }}
    >
      <CroppedPhoto photo={photo} matchNativeRatio priority className="w-full" />
      <div className="p-4 sm:p-5 bg-gradient-to-t from-[#1C0D18] via-[#1C0D18]/95 to-[#1C0D18]/85 border-t border-[#F472B6]/18">
        <p className="text-xs text-[#F9A8D4]">{photo.categoryLabel}</p>
        <p className="mt-1 font-display text-lg sm:text-xl font-bold text-[#FFF7FA]">
          {photo.title}
        </p>
      </div>
    </button>
  );
}

export function TributeSection({ onSelectPhoto }: TributeSectionProps) {
  const churchPhoto = FAMILY_PHOTOS.find((p) => p.id === 'photo-church-altar')!;
  const soloPhoto = FAMILY_PHOTOS.find((p) => p.id === 'photo-solo')!;

  return (
    <section id="tribute" className="relative z-10 py-20 sm:py-28 bg-[#1C0D18]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-sm font-medium text-[#F9A8D4]">لأحن أم في الدنيا</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#FFF7FA] leading-[1.25] [text-wrap:balance]">
              ضحكتك هي الدفء والنور اللي في بيتنا
            </h2>
            <p className="text-[16px] leading-[1.85] text-[#EAD6E0] max-w-[60ch]">
              النهارده عيد ميلاد أغلى إنسانة في حياتنا… بنحتفل بقلبك الطيب، وحنانك اللي ملوش حدود،
              وبكل تعب وتضحية عملتيهم علشان نكون دايماً مبسوطين ومرتاحين. وجودك في حياتنا أكبر
              نعمة وبركة، وكل سنة وانتي منوّرة دنيتنا يا{' '}
              <span className="text-[#FBCFE8] font-semibold">ماما فيبي</span>.
            </p>

            <div className="pt-2">
              <div className="rounded-xl bg-[#271322] border border-[#F472B6]/28 px-6 py-5">
                <p className="font-display text-2xl sm:text-[26px] text-[#FBCFE8] leading-relaxed">
                  «امْرَأَةٌ فَاضِلَةٌ مَنْ يَجِدُهَا؟ لأَنَّ ثَمَنَهَا يَفُوقُ اللآلِئَ.»
                </p>
                <p className="mt-2 text-xs text-[#DBC1CC]">أمثال ٣١: ١٠ · إهداء خاص من القلب لماما</p>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6 items-start">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              <TiltPortraitCard photo={churchPhoto} onClick={() => onSelectPhoto(churchPhoto)} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-8 sm:mt-14"
            >
              <TiltPortraitCard photo={soloPhoto} onClick={() => onSelectPhoto(soloPhoto)} />
            </motion.div>
          </div>
        </div>

        <div className="mt-20 pt-14 border-t border-[#F472B6]/18 grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-3 text-[#F472B6]">
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="text-xs tabular-nums text-[#DBC1CC]">{pillar.number}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#FFF7FA]">
                  {pillar.title}
                </h3>
                <p className="text-[15px] leading-[1.8] text-[#DBC1CC]">{pillar.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
