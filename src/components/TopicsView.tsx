import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { StudyTopic, TopicProgress } from '../types/study';
import { EmptyBankState } from './EmptyBankState';

interface TopicsViewProps {
  topics: StudyTopic[];
  activeTopicId: string | null;
  getTopicProgress: (topicId: string) => TopicProgress;
  onSelectTopic: (topicId: string) => void;
  onResetTopic: (topicId: string) => void;
}

export const TopicsView: React.FC<TopicsViewProps> = ({
  topics,
  activeTopicId,
  getTopicProgress,
  onSelectTopic,
  onResetTopic,
}) => {
  if (topics.length === 0) {
    return <EmptyBankState context="topics" />;
  }

  return (
    <div className="h-full w-full overflow-y-auto overscroll-contain">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-5 pb-3.5 border-b border-slate-800/80">
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-50">
              Konular &amp; Dersler
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Çalışmak istediğiniz dersi seçin veya ilerlemenizi takip edin.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {topics.length} ders · {topics.reduce((sum, t) => sum + t.questions.length, 0)} soru
          </span>
        </div>

        <div className="space-y-3">
          {topics.map((topic) => {
            const progress = getTopicProgress(topic.id);
            const total = topic.questions.length;
            const answered = Object.keys(progress.attempts).length;
            const correct = Object.values(progress.attempts).filter((a) => a.isCorrect).length;
            const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
            const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : null;
            const isActive = topic.id === activeTopicId;
            const removedDupes = topic.deduplicationReport?.removedExactDuplicates ?? 0;

            return (
              <div
                key={topic.id}
                className={`rounded-2xl bg-[#121826] border p-4 sm:p-5 transition-colors ${
                  isActive
                    ? 'border-indigo-500/60'
                    : 'border-slate-800/90 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-slate-400 mb-1">
                      <span className="text-slate-300">{topic.subtitle}</span>
                      <span>·</span>
                      <span className="tabular-nums">{total} soru</span>
                      {removedDupes > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-400 tabular-nums">
                            {removedDupes} birebir mükerrer ayıklandı
                          </span>
                        </>
                      )}
                      {isActive && (
                        <>
                          <span>·</span>
                          <span className="text-indigo-300 font-semibold">Aktif</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-50 leading-snug">
                      {topic.title}
                    </h2>
                    {topic.description && (
                      <p className="text-xs sm:text-sm text-slate-400 mt-1 line-clamp-2">
                        {topic.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {answered > 0 && (
                      <button
                        type="button"
                        onClick={() => onResetTopic(topic.id)}
                        title="Cevapları sıfırla"
                        className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-800 text-slate-400 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectTopic(topic.id)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>{isActive ? 'Devam Et' : 'Çalış'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums mb-1.5">
                    <span>
                      {answered}/{total} çözüldü
                      {progress.bookmarks.length > 0 && ` · ${progress.bookmarks.length} işaretli`}
                    </span>
                    <span className="font-mono text-slate-300">
                      {accuracy !== null ? `%${accuracy} başarı` : `%${pct}`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
