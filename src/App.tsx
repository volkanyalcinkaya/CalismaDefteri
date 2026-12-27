import React, { useState } from 'react';
import { BookOpen, FolderKanban, Timer } from 'lucide-react';
import { StudyViewMode } from './types/study';
import { useStudyStore } from './hooks/useStudyStore';
import { TopBar } from './components/TopBar';
import { WorksheetView } from './components/WorksheetView';
import { ExamModeView } from './components/ExamModeView';
import { TopicsView } from './components/TopicsView';

export function App() {
  const {
    topics,
    activeTopic,
    activeProgress,
    setActiveTopicId,
    getTopicProgress,
    recordAnswer,
    recordOpenAttempt,
    clearAnswer,
    toggleBookmark,
    saveNote,
    resetTopicProgress,
  } = useStudyStore();

  const [viewMode, setViewMode] = useState<StudyViewMode>('worksheet');

  const handleSelectTopic = (topicId: string) => {
    setActiveTopicId(topicId);
    setViewMode('worksheet');
  };

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-[#0B0F17] text-slate-100">
      <TopBar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        topics={topics}
        activeTopic={activeTopic}
      />

      <main className="flex-1 min-h-0 overflow-hidden">
        {viewMode === 'worksheet' && (
          <WorksheetView
            topics={topics}
            topic={activeTopic}
            progress={activeProgress}
            onSelectTopic={setActiveTopicId}
            onRecordAnswer={(questionId, selectedKey, correctKey) => {
              if (activeTopic) recordAnswer(activeTopic.id, questionId, selectedKey, correctKey);
            }}
            onRecordOpenAttempt={(questionId, isCorrect, userResponse) => {
              if (activeTopic) recordOpenAttempt(activeTopic.id, questionId, isCorrect, userResponse);
            }}
            onClearAnswer={(questionId) => {
              if (activeTopic) clearAnswer(activeTopic.id, questionId);
            }}
            onToggleBookmark={(questionId) => {
              if (activeTopic) toggleBookmark(activeTopic.id, questionId);
            }}
            onSaveNote={(questionId, note) => {
              if (activeTopic) saveNote(activeTopic.id, questionId, note);
            }}
            onResetProgress={() => {
              if (activeTopic) resetTopicProgress(activeTopic.id);
            }}
          />
        )}

        {viewMode === 'exam' && (
          <ExamModeView
            topics={topics}
            activeTopic={activeTopic}
            onRecordExamResult={(topicId, questionId, selectedKey, correctKey) =>
              recordAnswer(topicId, questionId, selectedKey, correctKey)
            }
          />
        )}

        {viewMode === 'topics' && (
          <TopicsView
            topics={topics}
            activeTopicId={activeTopic?.id ?? null}
            getTopicProgress={getTopicProgress}
            onSelectTopic={handleSelectTopic}
            onResetTopic={resetTopicProgress}
          />
        )}
      </main>

      {/* Mobile bottom tab bar participates in flex layout (never overlays question controls) */}
      <nav
        aria-label="Mobil gezinme"
        className="no-print md:hidden shrink-0 bg-[#0F1522] border-t border-slate-800/90 pb-safe"
      >
        <div className="grid grid-cols-3 h-[52px]">
          <button
            type="button"
            onClick={() => setViewMode('worksheet')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'worksheet' ? 'text-indigo-300' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-[18px] h-[18px]" />
            <span>Çalışma</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('exam')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'exam' ? 'text-indigo-300' : 'text-slate-400'
            }`}
          >
            <Timer className="w-[18px] h-[18px]" />
            <span>Deneme</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('topics')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'topics' ? 'text-indigo-300' : 'text-slate-400'
            }`}
          >
            <FolderKanban className="w-[18px] h-[18px]" />
            <span>Konular</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
