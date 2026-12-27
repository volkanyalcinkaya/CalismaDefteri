import React from 'react';
import { BookOpenCheck } from 'lucide-react';
import { StudyTopic, StudyViewMode } from '../types/study';

interface TopBarProps {
  viewMode: StudyViewMode;
  onChangeViewMode: (mode: StudyViewMode) => void;
  topics: StudyTopic[];
  activeTopic: StudyTopic | null;
}

const NAV_ITEMS: { id: StudyViewMode; label: string }[] = [
  { id: 'worksheet', label: 'Çalışma' },
  { id: 'exam', label: 'Deneme Sınavı' },
  { id: 'topics', label: 'Konular' },
];

export const TopBar: React.FC<TopBarProps> = ({
  viewMode,
  onChangeViewMode,
  topics,
  activeTopic,
}) => {
  const totalQuestions = topics.reduce((sum, topic) => sum + topic.questions.length, 0);

  return (
    <header className="no-print shrink-0 h-11 md:h-[52px] bg-[#0B0F17] border-b border-slate-800/90">
      <div className="max-w-6xl h-full mx-auto px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-3">
        {/* Left: Wordmark */}
        <button
          type="button"
          onClick={() => onChangeViewMode('worksheet')}
          className="flex items-center gap-2 text-left group shrink-0 min-h-[40px] cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0 group-hover:bg-indigo-500/20 transition-colors">
            <BookOpenCheck className="w-4 h-4 text-indigo-300" />
          </span>
          <span className="font-display font-bold text-[15px] sm:text-base text-slate-50 tracking-tight whitespace-nowrap">
            Çalışma Defteri
          </span>
        </button>

        {/* Center: Primary navigation on tablet & desktop */}
        <nav className="hidden md:flex items-center h-full gap-1" aria-label="Ana menü">
          {NAV_ITEMS.map((item) => {
            const active = viewMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeViewMode(item.id)}
                className={`relative h-full px-3.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'text-slate-50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-indigo-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Clean unboxed contextual summary */}
        <div className="flex items-center shrink-0 text-xs font-mono tabular-nums text-slate-400">
          {activeTopic ? (
            <span className="truncate max-w-[140px] sm:max-w-[220px]">
              <span className="hidden sm:inline text-slate-300">{topics.length} ders · </span>
              {totalQuestions} soru
            </span>
          ) : (
            <span>0 soru</span>
          )}
        </div>
      </div>
    </header>
  );
};
