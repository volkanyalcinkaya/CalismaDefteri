import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Flag,
  Grid2x2,
  Play,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { OptionKey, StudyQuestion, StudyTopic } from '../types/study';
import { ErDiagramBox } from './ErDiagramBox';
import { FlowchartShapeBox } from './FlowchartShapeBox';
import { EmptyBankState } from './EmptyBankState';

interface ExamModeViewProps {
  topics: StudyTopic[];
  activeTopic: StudyTopic | null;
  onRecordExamResult: (
    topicId: string,
    questionId: string,
    selectedKey: OptionKey,
    correctKey: OptionKey
  ) => void;
}

type ExamPhase = 'setup' | 'running' | 'results';
type ExamOverlay = 'none' | 'optic' | 'schemas';

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamModeView: React.FC<ExamModeViewProps> = ({
  topics,
  activeTopic,
  onRecordExamResult,
}) => {
  const mcqTopics = useMemo(
    () =>
      topics.filter((t) =>
        t.questions.some((q) => q.type !== 'open' && q.options.length > 0 && Boolean(q.correctKey))
      ),
    [topics]
  );

  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    activeTopic && mcqTopics.some((t) => t.id === activeTopic.id)
      ? activeTopic.id
      : mcqTopics[0]?.id ?? ''
  );
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('all');
  const [questionCount, setQuestionCount] = useState<number>(20);
  const [durationMinutes, setDurationMinutes] = useState<number>(25);

  const [examQuestions, setExamQuestions] = useState<StudyQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [overlay, setOverlay] = useState<ExamOverlay>('none');

  const cardBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mcqTopics.length === 0) {
      setSelectedTopicId('');
      return;
    }
    if (!mcqTopics.some((t) => t.id === selectedTopicId)) {
      const nextId =
        activeTopic && mcqTopics.some((t) => t.id === activeTopic.id)
          ? activeTopic.id
          : mcqTopics[0].id;
      setSelectedTopicId(nextId);
    }
  }, [mcqTopics, activeTopic, selectedTopicId]);

  const examTopic = useMemo(
    () => mcqTopics.find((t) => t.id === selectedTopicId) ?? mcqTopics[0] ?? null,
    [mcqTopics, selectedTopicId]
  );

  const allMcqQuestions = useMemo(() => {
    if (!examTopic) return [];
    return examTopic.questions.filter(
      (q) => q.type !== 'open' && q.options.length > 0 && Boolean(q.correctKey)
    );
  }, [examTopic]);

  const mcqSubtopics = useMemo(() => {
    if (!examTopic) return [];
    const subtopicIdsWithMcq = new Set(allMcqQuestions.map((q) => q.subtopicId));
    return examTopic.subtopics.filter((st) => subtopicIdsWithMcq.has(st.id));
  }, [examTopic, allMcqQuestions]);

  useEffect(() => {
    if (
      selectedSubtopic !== 'all' &&
      !mcqSubtopics.some((st) => st.id === selectedSubtopic)
    ) {
      setSelectedSubtopic('all');
    }
  }, [selectedSubtopic, mcqSubtopics]);

  const availableQuestions = useMemo(() => {
    if (selectedSubtopic === 'all') return allMcqQuestions;
    return allMcqQuestions.filter((q) => q.subtopicId === selectedSubtopic);
  }, [allMcqQuestions, selectedSubtopic]);

  useEffect(() => {
    if (availableQuestions.length > 0 && questionCount > availableQuestions.length) {
      setQuestionCount(availableQuestions.length);
    }
  }, [availableQuestions.length, questionCount]);

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const finishExam = () => {
    if (examTopic) {
      for (const q of examQuestions) {
        const chosen = answers[q.id];
        if (chosen && q.correctKey) {
          onRecordExamResult(examTopic.id, q.id, chosen, q.correctKey);
        }
      }
    }
    setOverlay('none');
    setPhase('results');
  };

  useEffect(() => {
    if (phase === 'running' && remainingSeconds === 0 && examQuestions.length > 0) {
      finishExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && overlay !== 'none') {
        e.preventDefault();
        setOverlay('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overlay]);

  if (mcqTopics.length === 0 || !examTopic) {
    return <EmptyBankState context="exam" />;
  }

  const startExam = () => {
    const shuffleList = (items: typeof availableQuestions) => {
      const arr = [...items];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    const count = Math.min(questionCount, availableQuestions.length);
    let selected: typeof availableQuestions = [];

    if (
      selectedSubtopic === 'all' &&
      examTopic.examMixRules &&
      examTopic.examMixRules.length > 0
    ) {
      const chosenIds = new Set<string>();
      for (const rule of examTopic.examMixRules) {
        const matching = shuffleList(
          availableQuestions.filter(
            (q) => q.subtopicId === rule.subtopicId && !chosenIds.has(q.id)
          )
        );
        const rawTarget =
          rule.count !== undefined
            ? rule.count
            : Math.round(count * (rule.ratio ?? 0));
        const target = Math.min(
          Math.max(rawTarget, rule.min ?? 0),
          matching.length,
          Math.max(0, count - selected.length)
        );
        for (const q of matching.slice(0, target)) {
          selected.push(q);
          chosenIds.add(q.id);
        }
      }

      const remainingPool = shuffleList(
        availableQuestions.filter((q) => !chosenIds.has(q.id))
      );
      selected = shuffleList([
        ...selected,
        ...remainingPool.slice(0, Math.max(0, count - selected.length)),
      ]);
    } else {
      selected = shuffleList(availableQuestions).slice(0, count);
    }

    setExamQuestions(selected);
    setAnswers({});
    setCurrentIdx(0);
    setRemainingSeconds(durationMinutes * 60);
    setElapsedSeconds(0);
    setOverlay('none');
    setPhase('running');
  };

  const navigateExamQuestion = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, examQuestions.length - 1));
    setCurrentIdx(clamped);
    cardBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // SETUP PHASE
  if (phase === 'setup') {
    const presetCounts = [10, 20, 30, availableQuestions.length].filter(
      (n, idx, arr) => n > 0 && n <= availableQuestions.length && arr.indexOf(n) === idx
    );

    return (
      <div className="h-full w-full overflow-y-auto overscroll-contain">
        <div className="max-w-xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8">
          <div className="rounded-2xl bg-[#121826] border border-slate-800/90 p-5 sm:p-6 space-y-5">
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-50">
                Deneme Sınavı
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Süreli sınav başlatın, cevapları bitişte toplu değerlendirin.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="exam-topic" className="text-xs font-medium text-slate-300">
                  Ders
                </label>
                <select
                  id="exam-topic"
                  value={examTopic.id}
                  onChange={(e) => {
                    setSelectedTopicId(e.target.value);
                    setSelectedSubtopic('all');
                  }}
                  className="w-full h-11 px-3 rounded-xl bg-[#0B0F17] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  {mcqTopics.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#121826]">
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              {mcqSubtopics.length > 1 && (
                <div className="space-y-1.5">
                  <label htmlFor="exam-subtopic" className="text-xs font-medium text-slate-300">
                    Kapsam
                  </label>
                  <select
                    id="exam-subtopic"
                    value={selectedSubtopic}
                    onChange={(e) => setSelectedSubtopic(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#0B0F17] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all" className="bg-[#121826]">
                      Tüm Bölümler ({allMcqQuestions.length} soru)
                    </option>
                    {mcqSubtopics.map((st) => (
                      <option key={st.id} value={st.id} className="bg-[#121826]">
                        {st.title}
                      </option>
                    ))}
                  </select>
                  {selectedSubtopic === 'all' &&
                    examTopic.examMixRules &&
                    examTopic.examMixRules.length > 0 && (
                      <p className="text-[11px] text-slate-400">
                        Her denemede vize ve final konularından karma rastgele soru seçilir.
                      </p>
                    )}
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-300">
                  Soru Sayısı (En fazla {availableQuestions.length})
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {presetCounts.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`min-h-[44px] rounded-xl border text-sm font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                        questionCount === count
                          ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                          : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-300">Süre (Dakika)</p>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 25, 40, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`min-h-[44px] rounded-xl border text-sm font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                        durationMinutes === mins
                          ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                          : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {mins} dk
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={availableQuestions.length === 0}
              onClick={startExam}
              className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Sınavı Başlat</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RUNNING PHASE — locked 100dvh viewport matching WorksheetView
  if (phase === 'running') {
    const q = examQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const isLowTime = remainingSeconds <= 120;
    const hasSchemas = Boolean(examTopic.referenceSchemas && examTopic.referenceSchemas.length > 0);

    return (
      <div className="h-full w-full max-w-6xl mx-auto px-2.5 sm:px-5 lg:px-6 py-2 sm:py-3 flex flex-col min-h-0 overflow-hidden">
        {/* Pinned exam top bar */}
        <div className="shrink-0 mb-2 sm:mb-2.5 flex items-center justify-between gap-2 bg-[#121826] border border-slate-800/90 rounded-xl px-3 py-1.5">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
              {examTopic.title}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-slate-400">
              {answeredCount}/{examQuestions.length} işaretli
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono text-xs sm:text-sm tabular-nums font-semibold ${
                isLowTime
                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/40'
                  : 'bg-[#0B0F17] text-slate-200 border border-slate-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={() => setOverlay('optic')}
              aria-label="Optik formu aç"
              className="lg:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border border-slate-800 bg-[#0B0F17] text-slate-300 hover:text-slate-100 cursor-pointer"
            >
              <Grid2x2 className="w-4 h-4" />
            </button>

            {hasSchemas && (
              <button
                type="button"
                onClick={() => setOverlay('schemas')}
                aria-label="Referans şemaları aç"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border border-slate-800 bg-[#0B0F17] text-slate-300 hover:text-slate-100 cursor-pointer"
              >
                <Database className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={finishExam}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/45 text-emerald-200 hover:bg-emerald-500/25 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Bitir</span>
            </button>
          </div>
        </div>

        {/* Full-height split */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 overflow-hidden">
          <section className="lg:col-span-8 h-full min-h-0 flex flex-col rounded-2xl bg-[#121826] border border-slate-800/90 overflow-hidden">
            <div className="shrink-0 px-3.5 sm:px-5 py-2.5 border-b border-slate-800/80 flex items-center justify-between text-xs font-mono tabular-nums text-slate-400">
              <span className="text-indigo-300 font-semibold">
                Soru {currentIdx + 1} / {examQuestions.length}
              </span>
              <span className="font-sans truncate max-w-[60%]">{q.subtopicTitle}</span>
            </div>

            <div
              ref={cardBodyRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 sm:px-5 py-3.5 sm:py-5 space-y-4"
            >
              <div className="space-y-3">
                <h2 className="text-[15px] sm:text-[17px] leading-[1.6] font-medium text-slate-50 whitespace-pre-line">
                  {q.text}
                </h2>
                {q.erDiagram && <ErDiagramBox diagram={q.erDiagram} />}
                {q.flowchartShape && <FlowchartShapeBox spec={q.flowchartShape} />}
                {q.codeSnippet && (
                  <pre className="p-3.5 rounded-xl bg-[#0B0F17] border border-slate-800 text-xs sm:text-[13px] font-mono text-indigo-200 overflow-x-auto leading-relaxed">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}
              </div>

              <div className="space-y-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: opt.key,
                        }))
                      }
                      className={`w-full min-h-[46px] px-3 py-2.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-indigo-500/18 border-indigo-500 text-indigo-100'
                          : 'bg-[#0E1420] border-slate-800/90 text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-mono flex items-center justify-center shrink-0 mt-0.5 ${
                          selected
                            ? 'bg-indigo-500 text-white font-bold'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1 text-sm sm:text-[15px] leading-relaxed break-words">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 px-3 sm:px-5 py-2 sm:py-2.5 border-t border-slate-800/80 bg-[#0F1522]/95 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => navigateExamQuestion(currentIdx - 1)}
                className="inline-flex items-center gap-1 min-h-[44px] px-3.5 sm:px-4 rounded-xl border border-slate-800 bg-[#121826] text-slate-200 hover:border-slate-700 disabled:opacity-35 text-sm font-medium cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Önceki</span>
              </button>

              <button
                type="button"
                onClick={() => setOverlay('optic')}
                className="lg:pointer-events-none min-h-[44px] px-3 text-xs sm:text-sm font-mono tabular-nums text-slate-300 cursor-pointer"
              >
                {currentIdx + 1} / {examQuestions.length}
              </button>

              {currentIdx < examQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => navigateExamQuestion(currentIdx + 1)}
                  className="inline-flex items-center gap-1 min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold cursor-pointer"
                >
                  <span>Sonraki</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishExam}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>Tamamla</span>
                </button>
              )}
            </div>
          </section>

          {/* Desktop full-height optic form */}
          <aside className="hidden lg:flex lg:col-span-4 h-full min-h-0 flex-col rounded-2xl bg-[#121826] border border-slate-800/90 p-4 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-800/80">
              <h3 className="font-display text-sm font-bold text-slate-100">Optik Form</h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {answeredCount}/{examQuestions.length}
              </span>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-3 pr-1">
              <div className="grid grid-cols-5 gap-1.5">
                {examQuestions.map((item, idx) => {
                  const chosen = answers[item.id];
                  const active = idx === currentIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateExamQuestion(idx)}
                      className={`h-10 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                        chosen
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200'
                          : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:border-slate-600'
                      } ${active ? 'ring-2 ring-indigo-400 ring-offset-1 ring-offset-[#121826]' : ''}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile/tablet optic overlay */}
        {overlay === 'optic' && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4 lg:hidden"
            onClick={() => setOverlay('none')}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Optik Form"
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-lg max-h-[82dvh] rounded-t-3xl md:rounded-2xl bg-[#121826] border border-slate-800 flex flex-col overflow-hidden"
            >
              <div className="shrink-0 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-50">
                  Optik Form ({answeredCount}/{examQuestions.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setOverlay('none')}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-safe">
                <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
                  {examQuestions.map((item, idx) => {
                    const chosen = answers[item.id];
                    const active = idx === currentIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          navigateExamQuestion(idx);
                          setOverlay('none');
                        }}
                        className={`h-11 rounded-xl border text-xs font-mono tabular-nums font-semibold cursor-pointer ${
                          chosen
                            ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200'
                            : 'bg-[#0B0F17] border-slate-800 text-slate-400'
                        } ${active ? 'ring-2 ring-indigo-400' : ''}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reference schemas overlay */}
        {overlay === 'schemas' && hasSchemas && examTopic.referenceSchemas && (
          <div
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
            onClick={() => setOverlay('none')}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={examTopic.referenceTitle || 'Referans Şemalar'}
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-2xl max-h-[82dvh] rounded-t-3xl md:rounded-2xl bg-[#121826] border border-slate-800 flex flex-col overflow-hidden"
            >
              <div className="shrink-0 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-50">
                  {examTopic.referenceTitle || 'Referans Şemalar'}
                </h3>
                <button
                  type="button"
                  onClick={() => setOverlay('none')}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-3 pb-safe">
                {examTopic.referenceSchemas.map((schema) => (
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
  }

  // RESULTS PHASE
  const total = examQuestions.length;
  let correct = 0;
  let wrong = 0;
  for (const q of examQuestions) {
    const chosen = answers[q.id];
    if (!chosen) continue;
    if (chosen === q.correctKey) correct += 1;
    else wrong += 1;
  }
  const blank = total - correct - wrong;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="h-full w-full overflow-y-auto overscroll-contain">
      <div className="max-w-3xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4">
        <div className="rounded-2xl bg-[#121826] border border-slate-800/90 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
            <div>
              <p className="text-xs font-mono text-indigo-300">{examTopic.title}</p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-50 mt-0.5">
                Sınav Sonucu: %{score}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yeni Deneme</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-center font-mono tabular-nums">
            <div className="p-3 rounded-xl bg-[#0B0F17] border border-slate-800">
              <p className="text-lg font-bold text-emerald-400">{correct}</p>
              <p className="text-[11px] font-sans text-slate-400 mt-0.5">Doğru</p>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0F17] border border-slate-800">
              <p className="text-lg font-bold text-rose-400">{wrong}</p>
              <p className="text-[11px] font-sans text-slate-400 mt-0.5">Yanlış</p>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0F17] border border-slate-800">
              <p className="text-lg font-bold text-slate-300">{blank}</p>
              <p className="text-[11px] font-sans text-slate-400 mt-0.5">Boş</p>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0F17] border border-slate-800">
              <p className="text-lg font-bold text-indigo-300">{formatTime(elapsedSeconds)}</p>
              <p className="text-[11px] font-sans text-slate-400 mt-0.5">Süre</p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {examQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen && chosen === q.correctKey;
            const correctOption = q.options.find((o) => o.key === q.correctKey);
            const chosenOption = q.options.find((o) => o.key === chosen);

            return (
              <div
                key={q.id}
                className="rounded-xl bg-[#121826] border border-slate-800/90 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-mono text-slate-400">
                    Soru {idx + 1} (Banka #{q.number})
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isCorrect
                        ? 'text-emerald-400'
                        : chosen
                          ? 'text-rose-400'
                          : 'text-slate-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Doğru
                      </>
                    ) : chosen ? (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Yanlış
                      </>
                    ) : (
                      'Boş'
                    )}
                  </span>
                </div>

                <p className="text-sm text-slate-100 leading-relaxed">{q.text}</p>

                <div className="text-xs space-y-1 pt-1">
                  {chosenOption && !isCorrect && (
                    <p className="text-rose-300">
                      Senin cevabın: <span className="font-mono font-semibold">{chosenOption.key})</span>{' '}
                      {chosenOption.text}
                    </p>
                  )}
                  {correctOption && (
                    <p className="text-emerald-300">
                      Doğru cevap: <span className="font-mono font-semibold">{correctOption.key})</span>{' '}
                      {correctOption.text}
                    </p>
                  )}
                  {q.explanation && (
                    <p className="text-slate-400 leading-relaxed pt-1">{q.explanation}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
