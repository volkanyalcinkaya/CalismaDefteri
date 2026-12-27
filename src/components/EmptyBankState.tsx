import React from 'react';
import { BookOpenCheck, CheckCircle2, Layers, ShieldCheck } from 'lucide-react';

interface EmptyBankStateProps {
  context?: 'worksheet' | 'exam' | 'topics';
}

export const EmptyBankState: React.FC<EmptyBankStateProps> = ({ context = 'worksheet' }) => {
  const headline =
    context === 'exam'
      ? 'Deneme sınavı için henüz soru eklenmedi'
      : context === 'topics'
        ? 'Soru bankası sıfırlandı'
        : 'Yeni soru setine hazır';

  const description =
    context === 'exam'
      ? 'Sohbetten çoktan seçmeli sorularınızı gönderdiğinizde burada süreli deneme sınavı başlatabilirsiniz.'
      : 'Eski dersler ve ilerleme kayıtları tamamen temizlendi. Sorularınızı sohbetten gönderdiğinizde birebir mükerrer kayıtlar ayıklanarak tek ekran çalışma düzenine eklenecek.';

  return (
    <div className="h-full w-full flex items-center justify-center px-4 py-4 overflow-y-auto overscroll-contain">
      <div className="w-full max-w-lg rounded-2xl bg-[#121826] border border-slate-800/90 p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-indigo-300">
              Temiz Başlangıç
            </p>
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-50 leading-snug">
              {headline}
            </h1>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-5">
          {description}
        </p>

        <div className="space-y-2.5 pt-4 border-t border-slate-800/80 text-xs sm:text-[13px] text-slate-300">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-100 font-semibold">Birebir mükerrer kontrolü aktif:</strong>{' '}
              Aynı soru metni ve şıkları otomatik ayıklanır, benzer sorular korunur.
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Layers className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-100 font-semibold">Sabit tam ekran yerleşim:</strong>{' '}
              Mobil, tablet ve masaüstünde üst/alt kontroller sabit kalır, her soru tek sayfada açılır.
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-100 font-semibold">Sohbetten gönderin:</strong>{' '}
              PDF, metin veya ekran görüntüsü olarak ilk dersin sorularını paylaşmanız yeterli.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
