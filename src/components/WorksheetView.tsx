import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  Grid2x2,
  Lightbulb,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  StickyNote,
  X,
  XCircle,
} from 'lucide-react';
import {
  OptionKey,
  QuestionFilterStatus,
  StudyQuestion,
  StudyTopic,
  TopicProgress,
} from '../types/study';
import { ErDiagramBox } from './ErDiagramBox';
import { FlowchartShapeBox } from './FlowchartShapeBox';
import { EmptyBankState } from './EmptyBankState';

interface WorksheetViewProps {
  topics: StudyTopic[];
  topic: StudyTopic | null;
  progress: TopicProgress;
  onSelectTopic: (topicId: string) => void;
  onRecordAnswer: (questionId: string, selectedKey: OptionKey, correctKey: OptionKey) => void;
  onRecordOpenAttempt: (questionId: string, isCorrect: boolean, userResponse?: string) => void;
  onClearAnswer: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onSaveNote: (questionId: string, note: string) => void;
  onResetProgress: () => void;
}

const STATUS_FILTERS: { id: QuestionFilterStatus; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'unanswered', label: 'Çözülmemiş' },
  { id: 'wrong', label: 'Yanlışlar' },
  { id: 'correct', label: 'Doğrular' },
  { id: 'bookmarked', label: 'İşaretliler' },
];

type ActiveSheet = 'none' | 'filters' | 'map' | 'schemas';

export const WorksheetView: React.FC<WorksheetViewProps> = ({
  topics,
  topic,
  progress,
  onSelectTopic,
  onRecordAnswer,
  onRecordOpenAttempt,
  onClearAnswer,
  onToggleBookmark,
  onSaveNote,
  onResetProgress,
}) => {
  const [search, setSearch] = useState('');
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<QuestionFilterStatus>('all');
  const [shuffleOrder, setShuffleOrder] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [hintOpenIds, setHintOpenIds] = useState<Record<string, boolean>>({});
  const [noteOpenIds, setNoteOpenIds] = useState<Record<string, boolean>>({});
  const [openDrafts, setOpenDrafts] = useState<Record<string, string>>({});

  const cardBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedSubtopic('all');
    setStatusFilter('all');
    setSearch('');
    setShuffleOrder(false);
    setCurrentIndex(0);
    setActiveSheet('none');
    setRevealedIds({});
    setHintOpenIds({});
    setNoteOpenIds({});
  }, [topic?.id]);

  const stats = useMemo(() => {
    if (!topic) return { total: 0, answered: 0, correct: 0, wrong: 0, accuracy: null as number | null };
    const total = topic.questions.length;
    let answered = 0;
    let correct = 0;
    for (const q of topic.questions) {
      const att = progress.attempts[q.id];
      if (att) {
        answered += 1;
        if (att.isCorrect) correct += 1;
      }
    }
    return {
      total,
      answered,
      correct,
      wrong: answered - correct,
      accuracy: answered > 0 ? Math.round((correct / answered) * 100) : null,
    };
  }, [topic, progress.attempts]);

  const filteredQuestions: StudyQuestion[] = useMemo(() => {
    if (!topic) return [];
    const term = search.trim().toLocaleLowerCase('tr');

    const base = topic.questions.filter((q) => {
      if (selectedSubtopic !== 'all' && q.subtopicId !== selectedSubtopic) {
        return false;
      }
      const attempt = progress.attempts[q.id];
      const bookmarked = progress.bookmarks.includes(q.id);

      if (statusFilter === 'unanswered' && attempt) return false;
      if (statusFilter === 'wrong' && (!attempt || attempt.isCorrect)) return false;
      if (statusFilter === 'correct' && (!attempt || !attempt.isCorrect)) return false;
      if (statusFilter === 'bookmarked' && !bookmarked) return false;

      if (term) {
        const hay = [
          String(q.number),
          q.text,
          q.codeSnippet ?? '',
          q.modelAnswer ?? '',
          q.subtopicTitle,
          ...q.options.map((o) => o.text),
        ]
          .join(' ')
          .toLocaleLowerCase('tr');
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    if (!shuffleOrder) return base;

    const arr = [...base];
    let seed = shuffleSeed + 1337;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [topic, selectedSubtopic, statusFilter, search, progress.attempts, progress.bookmarks, shuffleOrder, shuffleSeed]);

  const safeIndex =
    filteredQuestions.length === 0
      ? 0
      : Math.min(currentIndex, filteredQuestions.length - 1);

  const currentQuestion = filteredQuestions[safeIndex] ?? null;

  const goToQuestion = useCallback(
    (index: number) => {
      if (filteredQuestions.length === 0) return;
      const clamped = Math.max(0, Math.min(index, filteredQuestions.length - 1));
      setCurrentIndex(clamped);
      cardBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [filteredQuestions.length]
  );

  // Keyboard navigation and option shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeSheet !== 'none') {
        e.preventDefault();
        setActiveSheet('none');
        return;
      }
      if (activeSheet !== 'none' || !currentQuestion) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToQuestion(safeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToQuestion(safeIndex - 1);
      } else if (currentQuestion.type !== 'open' && currentQuestion.correctKey) {
        const keyMap: Record<string, OptionKey> = {
          a: 'A',
          b: 'B',
          c: 'C',
          d: 'D',
          e: 'E',
          '1': 'A',
          '2': 'B',
          '3': 'C',
          '4': 'D',
          '5': 'E',
        };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped && currentQuestion.options.some((o) => o.key === mapped)) {
          e.preventDefault();
          onRecordAnswer(currentQuestion.id, mapped, currentQuestion.correctKey);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSheet, currentQuestion, safeIndex, goToQuestion, onRecordAnswer]);

  if (!topic) {
    return <EmptyBankState context="worksheet" />;
  }

  const hasActiveFilters =
    selectedSubtopic !== 'all' ||
    statusFilter !== 'all' ||
    search.trim().length > 0 ||
    shuffleOrder;

  const hasSchemas = Boolean(topic.referenceSchemas && topic.referenceSchemas.length > 0);
  const progressPct = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;

  const isOpenQuestion = currentQuestion?.type === 'open';
  const attempt = currentQuestion ? progress.attempts[currentQuestion.id] : undefined;
  const isBookmarked = currentQuestion ? progress.bookmarks.includes(currentQuestion.id) : false;
  const note = currentQuestion ? progress.notes[currentQuestion.id] ?? '' : '';
  const isRevealed = currentQuestion ? Boolean(revealedIds[currentQuestion.id]) : false;
  const isHintOpen = currentQuestion ? Boolean(hintOpenIds[currentQuestion.id]) : false;
  const isNoteOpen = currentQuestion ? Boolean(noteOpenIds[currentQuestion.id] || note) : false;
  const showFeedback = Boolean(attempt) || isRevealed;

  const openDraftValue = currentQuestion
    ? openDrafts[currentQuestion.id] ?? attempt?.userResponse ?? ''
    : '';

  const resetFilters = () => {
    setSelectedSubtopic('all');
    setStatusFilter('all');
    setSearch('');
    setShuffleOrder(false);
    setCurrentIndex(0);
  };

  return (
    <div className="h-full w-full max-w-6xl mx-auto px-2.5 sm:px-5 lg:px-6 py-2 sm:py-3 flex flex-col min-h-0 overflow-hidden">
      {/* Pinned compact top toolbar */}
      <div className="no-print shrink-0 mb-2 sm:mb-2.5 space-y-1.5">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex-1 min-w-0">
            <label htmlFor="active-course-select" className="sr-only">
              Ders seçimi
            </label>
            <select
              id="active-course-select"
              value={topic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="w-full h-10 sm:h-11 px-3 rounded-xl bg-[#121826] border border-slate-800 text-xs sm:text-sm font-semibold text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors truncate cursor-pointer"
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#121826] text-slate-100">
                  {t.title} ({t.questions.length} soru)
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setActiveSheet('map')}
            aria-label="Soru haritasını aç"
            className="lg:hidden inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] min-w-[40px] sm:min-w-[44px] px-2.5 sm:px-3 rounded-xl border border-slate-800 bg-[#121826] text-slate-300 hover:border-slate-700 hover:text-slate-100 text-xs sm:text-sm font-medium transition-colors shrink-0 cursor-pointer"
          >
            <Grid2x2 className="w-4 h-4" />
            <span className="hidden sm:inline">Sorular</span>
          </button>

          {hasSchemas && (
            <button
              type="button"
              onClick={() => setActiveSheet('schemas')}
              aria-label="Referans şemaları aç"
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] min-w-[40px] sm:min-w-[44px] px-2.5 sm:px-3 rounded-xl border border-slate-800 bg-[#121826] text-slate-300 hover:border-slate-700 hover:text-slate-100 text-xs sm:text-sm font-medium transition-colors shrink-0 cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">{topic.referenceShortLabel || 'Şemalar'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveSheet('filters')}
            aria-label="Filtreleri aç"
            className={`relative inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] min-w-[40px] sm:min-w-[44px] px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors shrink-0 cursor-pointer ${
              hasActiveFilters
                ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-200'
                : 'bg-[#121826] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-slate-100'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filtrele</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
            )}
          </button>
        </div>

        {/* Slim progress strip & concise stats */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1 rounded-full bg-slate-800/90 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono tabular-nums text-slate-400 shrink-0">
            <span>
              {stats.answered}/{stats.total} çözüldü
            </span>
            {stats.accuracy !== null && (
              <span className="text-emerald-400">· %{stats.accuracy}</span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-indigo-300 hover:text-indigo-200 underline underline-offset-2 font-sans cursor-pointer"
              >
                Temizle
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main full-height workspace */}
      {filteredQuestions.length === 0 || !currentQuestion ? (
        <div className="flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-[#121826] border border-slate-800/90 p-6 text-center">
          <div className="max-w-sm">
            <p className="font-display text-base font-bold text-slate-100">
              Seçili filtreye uygun soru bulunamadı
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Arama terimini veya durum filtresini temizleyerek tüm sorulara dönebilirsiniz.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Filtreleri Temizle
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 overflow-hidden">
          {/* Single-question full-height card */}
          <section className="lg:col-span-8 h-full min-h-0 flex flex-col rounded-2xl bg-[#121826] border border-slate-800/90 overflow-hidden">
            {/* Pinned card header */}
            <div className="shrink-0 px-3.5 sm:px-5 py-2 border-b border-slate-800/80 flex items-center justify-between gap-2 bg-[#121826]">
              <div className="flex items-center gap-1.5 min-w-0 text-xs font-mono tabular-nums text-slate-400">
                <span className="font-semibold text-indigo-300 shrink-0">
                  Soru {currentQuestion.number}
                </span>
                <span>·</span>
                <span className="shrink-0">
                  {safeIndex + 1}/{filteredQuestions.length}
                </span>
                {currentQuestion.subtopicTitle && (
                  <>
                    <span className="hidden sm:inline">·</span>
                    <span className="hidden sm:inline font-sans text-slate-400 truncate">
                      {currentQuestion.subtopicTitle}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {currentQuestion.hint && (
                  <button
                    type="button"
                    onClick={() =>
                      setHintOpenIds((prev) => ({
                        ...prev,
                        [currentQuestion.id]: !prev[currentQuestion.id],
                      }))
                    }
                    title={isHintOpen ? 'İpucunu gizle' : 'İpucu göster'}
                    aria-label={isHintOpen ? 'İpucunu gizle' : 'İpucu göster'}
                    className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      isHintOpen
                        ? 'bg-amber-500/15 border-amber-500/45 text-amber-200'
                        : 'border-transparent text-amber-300/80 hover:text-amber-200 hover:bg-amber-500/10'
                    }`}
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span className="hidden sm:inline ml-1.5">İpucu</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((prev) => ({
                      ...prev,
                      [currentQuestion.id]: !prev[currentQuestion.id],
                    }))
                  }
                  title={isRevealed ? 'Cevabı gizle' : 'Cevabı gör'}
                  aria-label={isRevealed ? 'Cevabı gizle' : 'Cevabı gör'}
                  className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    isRevealed
                      ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-200'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                  }`}
                >
                  {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span className="hidden sm:inline ml-1.5">Cevap</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setNoteOpenIds((prev) => ({
                      ...prev,
                      [currentQuestion.id]: !prev[currentQuestion.id],
                    }))
                  }
                  title="Kişisel not"
                  aria-label="Kişisel not"
                  className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border transition-colors cursor-pointer ${
                    note || isNoteOpen
                      ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                  }`}
                >
                  <StickyNote className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(currentQuestion.id)}
                  title={isBookmarked ? 'İşareti kaldır' : 'Soruyu işaretle'}
                  aria-label={isBookmarked ? 'İşareti kaldır' : 'Soruyu işaretle'}
                  className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* Scrollable inner question body */}
            <div
              ref={cardBodyRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 sm:px-5 py-3.5 sm:py-5 space-y-4"
            >
              {/* Question stem */}
              <div className="space-y-3">
                <h2 className="text-[15px] sm:text-[17px] leading-[1.6] font-medium text-slate-50 whitespace-pre-line">
                  {currentQuestion.text}
                </h2>

                {currentQuestion.erDiagram && (
                  <ErDiagramBox diagram={currentQuestion.erDiagram} />
                )}

                {currentQuestion.flowchartShape && (
                  <FlowchartShapeBox spec={currentQuestion.flowchartShape} />
                )}

                {currentQuestion.codeSnippet && (
                  <pre className="p-3.5 rounded-xl bg-[#0B0F17] border border-slate-800 text-xs sm:text-[13px] font-mono text-indigo-200 overflow-x-auto leading-relaxed">
                    <code>{currentQuestion.codeSnippet}</code>
                  </pre>
                )}

                {currentQuestion.hint && isHintOpen && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-100 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-amber-300 font-semibold">
                        <Lightbulb className="w-3.5 h-3.5" />
                        İpucu
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setHintOpenIds((prev) => ({
                            ...prev,
                            [currentQuestion.id]: false,
                          }))
                        }
                        className="text-xs text-amber-200/80 hover:text-amber-100 underline underline-offset-2 cursor-pointer"
                      >
                        Gizle
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-amber-50/95">
                      {currentQuestion.hint}
                    </p>
                  </div>
                )}
              </div>

              {/* Multiple choice options */}
              {!isOpenQuestion && currentQuestion.options.length > 0 && (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = attempt?.selectedKey === opt.key;
                    const isCorrectOpt = currentQuestion.correctKey === opt.key;

                    let rowStyle =
                      'bg-[#0E1420] border-slate-800/90 text-slate-200 hover:border-slate-700 hover:bg-[#161E2F]';
                    let letterStyle = 'bg-slate-800/90 text-slate-300';

                    if (showFeedback) {
                      if (isCorrectOpt) {
                        rowStyle = 'bg-emerald-500/12 border-emerald-500/60 text-emerald-100';
                        letterStyle = 'bg-emerald-500 text-slate-950 font-bold';
                      } else if (isSelected && !isCorrectOpt) {
                        rowStyle = 'bg-rose-500/12 border-rose-500/60 text-rose-100';
                        letterStyle = 'bg-rose-500 text-white font-bold';
                      } else {
                        rowStyle = 'bg-[#0E1420]/60 border-slate-800/60 text-slate-400';
                        letterStyle = 'bg-slate-800/60 text-slate-500';
                      }
                    } else if (isSelected) {
                      rowStyle = 'bg-indigo-500/15 border-indigo-500/60 text-indigo-100';
                      letterStyle = 'bg-indigo-500 text-white font-bold';
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          if (currentQuestion.correctKey) {
                            onRecordAnswer(currentQuestion.id, opt.key, currentQuestion.correctKey);
                          }
                        }}
                        className={`w-full min-h-[46px] px-3 py-2.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${rowStyle}`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-mono flex items-center justify-center shrink-0 mt-0.5 ${letterStyle}`}
                        >
                          {opt.key}
                        </span>
                        <span className="flex-1 text-sm sm:text-[15px] leading-relaxed break-words">
                          {opt.text}
                        </span>
                        {showFeedback && isCorrectOpt && (
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                        )}
                        {showFeedback && isSelected && !isCorrectOpt && (
                          <X className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Open-ended question workflow */}
              {isOpenQuestion && (
                <div className="space-y-3">
                  {currentQuestion.openTaskLabel && (
                    <p className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-semibold">
                      {currentQuestion.openTaskLabel}
                    </p>
                  )}

                  <textarea
                    rows={3}
                    value={openDraftValue}
                    onChange={(e) =>
                      setOpenDrafts((prev) => ({
                        ...prev,
                        [currentQuestion.id]: e.target.value,
                      }))
                    }
                    placeholder={
                      currentQuestion.openPlaceholder ||
                      'Kendi cevabınızı veya SQL sorgunuzu buraya yazıp model cevapla karşılaştırabilirsiniz...'
                    }
                    className={`w-full p-3 rounded-xl bg-[#0B0F17] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 resize-y ${
                      currentQuestion.modelAnswerIsCode ? 'font-mono' : 'font-sans'
                    }`}
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    {currentQuestion.hint && (
                      <button
                        type="button"
                        onClick={() =>
                          setHintOpenIds((prev) => ({
                            ...prev,
                            [currentQuestion.id]: !prev[currentQuestion.id],
                          }))
                        }
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                          isHintOpen
                            ? 'bg-amber-500/20 border-amber-500/60 text-amber-200'
                            : 'bg-amber-500/10 border-amber-500/35 text-amber-200 hover:bg-amber-500/20'
                        }`}
                      >
                        <Lightbulb className="w-4 h-4 text-amber-300" />
                        <span>{isHintOpen ? 'İpucunu Gizle' : 'İpucu Al'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({
                          ...prev,
                          [currentQuestion.id]: true,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Model Cevabı Göster</span>
                    </button>

                    {showFeedback && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onRecordOpenAttempt(currentQuestion.id, true, openDraftValue)
                          }
                          className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                            attempt?.isCorrect
                              ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200'
                              : 'border-slate-700 text-slate-200 hover:border-emerald-500/50'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Doğru yaptım</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRecordOpenAttempt(currentQuestion.id, false, openDraftValue)
                          }
                          className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                            attempt && !attempt.isCorrect
                              ? 'bg-rose-500/20 border-rose-500/60 text-rose-200'
                              : 'border-slate-700 text-slate-200 hover:border-rose-500/50'
                          }`}
                        >
                          <XCircle className="w-4 h-4 text-rose-400" />
                          <span>Tekrar çalış</span>
                        </button>
                      </>
                    )}
                  </div>

                  {showFeedback && currentQuestion.modelAnswer && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                      <p className="text-xs font-mono uppercase tracking-wider text-emerald-300">
                        Model Cevap
                      </p>
                      {currentQuestion.modelAnswerIsCode ? (
                        <pre className="text-xs sm:text-[13px] font-mono text-emerald-100 overflow-x-auto leading-relaxed">
                          <code>{currentQuestion.modelAnswer}</code>
                        </pre>
                      ) : (
                        <p className="text-sm text-emerald-100 leading-relaxed whitespace-pre-line">
                          {currentQuestion.modelAnswer}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Dual-coded feedback & explanation panel */}
              {showFeedback && (!isOpenQuestion || currentQuestion.explanation) && (
                <div
                  className={`p-3.5 rounded-xl border text-sm space-y-1.5 ${
                    attempt
                      ? attempt.isCorrect
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'
                        : 'bg-rose-500/10 border-rose-500/35 text-rose-100'
                      : 'bg-indigo-500/10 border-indigo-500/35 text-indigo-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold">
                      {attempt ? (
                        attempt.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>Doğru</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            <span>
                              Yanlış
                              {currentQuestion.correctKey
                                ? ` · Doğru cevap: ${currentQuestion.correctKey}`
                                : ''}
                            </span>
                          </>
                        )
                      ) : (
                        <>
                          <Eye className="w-4 h-4 text-indigo-300 shrink-0" />
                          <span>
                            Cevap Anahtarı
                            {currentQuestion.correctKey ? `: ${currentQuestion.correctKey}` : ''}
                          </span>
                        </>
                      )}
                    </div>

                    {attempt && (
                      <button
                        type="button"
                        onClick={() => onClearAnswer(currentQuestion.id)}
                        className="text-xs text-slate-300 hover:text-white underline underline-offset-2 cursor-pointer"
                      >
                        Temizle
                      </button>
                    )}
                  </div>

                  {currentQuestion.explanation && (
                    <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  )}
                </div>
              )}

              {/* Personal note editor */}
              {isNoteOpen && (
                <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                  <label
                    htmlFor="question-note"
                    className="block text-xs font-medium text-sky-300"
                  >
                    Kişisel Notun
                  </label>
                  <textarea
                    id="question-note"
                    rows={2}
                    value={note}
                    onChange={(e) => onSaveNote(currentQuestion.id, e.target.value)}
                    placeholder="Bu soruyla ilgili hatırlatma notu ekle..."
                    className="w-full p-2.5 rounded-xl bg-[#0B0F17] border border-slate-800 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500 resize-none"
                  />
                </div>
              )}
            </div>

            {/* Pinned bottom navigation footer */}
            <div className="no-print shrink-0 px-3 sm:px-5 py-2 sm:py-2.5 border-t border-slate-800/80 bg-[#0F1522]/95 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={safeIndex <= 0}
                onClick={() => goToQuestion(safeIndex - 1)}
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 sm:px-4 rounded-xl border border-slate-800 bg-[#121826] text-slate-200 hover:border-slate-700 disabled:opacity-35 disabled:pointer-events-none text-sm font-medium transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Önceki</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSheet('map')}
                className="lg:pointer-events-none inline-flex items-center justify-center min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-mono tabular-nums text-slate-300 hover:bg-slate-800/70 lg:hover:bg-transparent transition-colors cursor-pointer"
              >
                <span>
                  {safeIndex + 1} / {filteredQuestions.length}
                </span>
                <span className="hidden lg:inline ml-2 text-[11px] font-sans text-slate-500">
                  (← / →)
                </span>
              </button>

              <button
                type="button"
                disabled={safeIndex >= filteredQuestions.length - 1}
                onClick={() => goToQuestion(safeIndex + 1)}
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-35 disabled:pointer-events-none text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Desktop full-height Question Map sidebar */}
          <aside className="hidden lg:flex lg:col-span-4 h-full min-h-0 flex-col rounded-2xl bg-[#121826] border border-slate-800/90 p-4 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
              <h3 className="font-display text-sm font-bold text-slate-100">
                Soru Haritası
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {stats.correct}D · {stats.wrong}Y · {stats.total - stats.answered}B
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-3 pr-1">
              <div className="grid grid-cols-5 gap-1.5">
                {filteredQuestions.map((q, idx) => {
                  const att = progress.attempts[q.id];
                  const marked = progress.bookmarks.includes(q.id);
                  const active = idx === safeIndex;

                  let cellClass =
                    'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-600';
                  if (att) {
                    cellClass = att.isCorrect
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-500/50 text-rose-200';
                  }
                  if (active) {
                    cellClass += ' ring-2 ring-indigo-400 ring-offset-1 ring-offset-[#121826]';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToQuestion(idx)}
                      className={`relative h-10 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer ${cellClass}`}
                    >
                      {q.number}
                      {marked && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Doğru
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400" /> Yanlış
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> İşaretli
              </span>
            </div>
          </aside>
        </div>
      )}

      {/* Overlay Sheet: Filters & Tools */}
      {activeSheet === 'filters' && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setActiveSheet('none')}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtreler ve Araçlar"
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg max-h-[85dvh] rounded-t-3xl md:rounded-2xl bg-[#121826] border border-slate-800 flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-50">
                Filtreler &amp; Araçlar
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4">
              {/* Search */}
              <div className="space-y-1.5">
                <label htmlFor="question-search" className="text-xs font-medium text-slate-300">
                  Soru içi arama
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="question-search"
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentIndex(0);
                    }}
                    placeholder="Kelime, kavram veya soru numarası..."
                    className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#0B0F17] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Subtopic filter */}
              {topic.subtopics.length > 1 && (
                <div className="space-y-1.5">
                  <label htmlFor="subtopic-select" className="text-xs font-medium text-slate-300">
                    Bölüm
                  </label>
                  <select
                    id="subtopic-select"
                    value={selectedSubtopic}
                    onChange={(e) => {
                      setSelectedSubtopic(e.target.value);
                      setCurrentIndex(0);
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-[#0B0F17] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all" className="bg-[#121826]">
                      Tüm Bölümler ({topic.questions.length})
                    </option>
                    {topic.subtopics.map((st) => (
                      <option key={st.id} value={st.id} className="bg-[#121826]">
                        {st.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Status filter */}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-300">Durum</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STATUS_FILTERS.map((item) => {
                    const active = statusFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setStatusFilter(item.id);
                          setCurrentIndex(0);
                        }}
                        className={`min-h-[42px] px-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                            : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tools */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (shuffleOrder) {
                      setShuffleOrder(false);
                    } else {
                      setShuffleSeed((s) => s + 1);
                      setShuffleOrder(true);
                    }
                    setCurrentIndex(0);
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    shuffleOrder
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                      : 'bg-[#0B0F17] border-slate-800 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                  <span>{shuffleOrder ? 'Karışık Sıra Açık' : 'Soruları Karıştır'}</span>
                </button>

                {stats.answered > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setRevealedIds({});
                      setActiveSheet('none');
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 text-sm font-medium transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Cevapları Sıfırla</span>
                  </button>
                )}
              </div>
            </div>

            <div className="shrink-0 px-5 py-3 border-t border-slate-800 flex items-center justify-between gap-2 pb-safe">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[44px] px-3 text-sm text-slate-300 hover:text-white cursor-pointer"
                >
                  Filtreleri Sıfırla
                </button>
              ) : (
                <span className="text-xs font-mono text-slate-400">
                  {filteredQuestions.length} soru eşleşti
                </span>
              )}
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="min-h-[44px] px-5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Uygula
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay Sheet: Mobile & Tablet Question Map */}
      {activeSheet === 'map' && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4 lg:hidden"
          onClick={() => setActiveSheet('none')}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Soru Haritası"
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg max-h-[82dvh] rounded-t-3xl md:rounded-2xl bg-[#121826] border border-slate-800 flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-50">Soru Haritası</h3>
                <p className="text-xs font-mono tabular-nums text-slate-400">
                  {stats.correct} Doğru · {stats.wrong} Yanlış · {stats.total - stats.answered} Boş
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-safe">
              <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
                {filteredQuestions.map((q, idx) => {
                  const att = progress.attempts[q.id];
                  const marked = progress.bookmarks.includes(q.id);
                  const active = idx === safeIndex;

                  let cellClass = 'bg-[#0B0F17] border-slate-800 text-slate-300';
                  if (att) {
                    cellClass = att.isCorrect
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-500/50 text-rose-200';
                  }
                  if (active) {
                    cellClass += ' ring-2 ring-indigo-400';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        goToQuestion(idx);
                        setActiveSheet('none');
                      }}
                      className={`relative h-11 rounded-xl border text-xs font-mono tabular-nums font-semibold cursor-pointer ${cellClass}`}
                    >
                      {q.number}
                      {marked && (
                        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overlay Sheet: Reference Schemas */}
      {activeSheet === 'schemas' && hasSchemas && topic.referenceSchemas && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setActiveSheet('none')}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={topic.referenceTitle || 'Referans Şemalar'}
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-2xl max-h-[82dvh] rounded-t-3xl md:rounded-2xl bg-[#121826] border border-slate-800 flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-50">
                {topic.referenceTitle || 'Referans Şemalar'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-3 pb-safe">
              {topic.referenceSchemas.map((schema) => (
                <div
                  key={schema.name}
                  className="p-3.5 rounded-xl bg-[#0B0F17] border border-slate-800 space-y-1.5"
                >
                  <p className="text-xs font-semibold text-indigo-300">{schema.name}</p>
                  <p className="text-xs font-mono text-slate-300 leading-relaxed break-words">
                    {schema.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
