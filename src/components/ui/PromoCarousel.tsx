'use client';

import { useState, useEffect } from 'react';
import { PublicPromo } from '@/types';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { createGeneralWhatsAppLink } from '@/lib/whatsapp';

export default function PromoCarousel({ promos }: { promos: PublicPromo[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!promos || promos.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % promos.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [promos]);

  if (!promos || promos.length === 0) return null;

  const current = promos[currentIndex % promos.length];

  return (
    <div className="rl-promo-card p-6 md:p-8 shadow-xl mb-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-white/15 text-white border border-white/20 uppercase tracking-wider font-['Barlow_Condensed']">
            <span>Promo Spesial</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-['Barlow_Condensed'] uppercase">
            {current.nama_promo}
          </h2>

          <a href={createGeneralWhatsAppLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-white underline">
            <MessageCircle className="w-4 h-4" /> Tanyakan penawaran via WhatsApp
          </a>
        </div>

      </div>

      {promos.length > 1 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/15 relative z-10">
          <div className="flex items-center gap-1.5">
            {promos.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  currentIndex === i ? 'w-6 bg-white' : 'w-2 bg-white/40'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentIndex((prev) => (prev - 1 + promos.length) % promos.length)}
              className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-white border border-white/10 transition-colors"
              aria-label="Previous promo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % promos.length)}
              className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-white border border-white/10 transition-colors"
              aria-label="Next promo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
