import { useCallback, useEffect, useMemo, useState } from 'react';
import { BUILT_IN_TOPICS } from '../data/topics';
import { OptionKey, StudyTopic, TopicProgress } from '../types/study';

const PROGRESS_STORAGE_KEY = 'calisma_defteri_progress_v2';
const ACTIVE_TOPIC_STORAGE_KEY = 'calisma_defteri_active_topic_v2';

const LEGACY_KEYS = [
  'calisma_defteri_progress_v1',
  'calisma_defteri_custom_topics_v1',
  'calisma_defteri_active_topic_v1',
];

const EMPTY_PROGRESS: TopicProgress = {
  attempts: {},
  bookmarks: [],
  notes: {},
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStudyStore() {
  const topics: StudyTopic[] = BUILT_IN_TOPICS;

  const [progressByTopic, setProgressByTopic] = useState<Record<string, TopicProgress>>(() =>
    readStorage<Record<string, TopicProgress>>(PROGRESS_STORAGE_KEY, {})
  );

  const [activeTopicId, setActiveTopicId] = useState<string | null>(() => {
    const saved = readStorage<string | null>(ACTIVE_TOPIC_STORAGE_KEY, null);
    if (saved && topics.some((t) => t.id === saved)) {
      return saved;
    }
    return topics[0]?.id ?? null;
  });

  useEffect(() => {
    try {
      for (const legacyKey of LEGACY_KEYS) {
        window.localStorage.removeItem(legacyKey);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const activeTopic: StudyTopic | null = useMemo(() => {
    if (topics.length === 0) return null;
    return topics.find((t) => t.id === activeTopicId) ?? topics[0] ?? null;
  }, [topics, activeTopicId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progressByTopic));
    } catch {
      // Ignore quota errors
    }
  }, [progressByTopic]);

  useEffect(() => {
    try {
      if (activeTopic) {
        window.localStorage.setItem(ACTIVE_TOPIC_STORAGE_KEY, JSON.stringify(activeTopic.id));
      } else {
        window.localStorage.removeItem(ACTIVE_TOPIC_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [activeTopic]);

  const activeProgress: TopicProgress = useMemo(() => {
    if (!activeTopic) return EMPTY_PROGRESS;
    return progressByTopic[activeTopic.id] ?? EMPTY_PROGRESS;
  }, [progressByTopic, activeTopic]);

  const getTopicProgress = useCallback(
    (topicId: string): TopicProgress => {
      return progressByTopic[topicId] ?? EMPTY_PROGRESS;
    },
    [progressByTopic]
  );

  const recordAnswer = useCallback(
    (topicId: string, questionId: string, selectedKey: OptionKey, correctKey: OptionKey) => {
      setProgressByTopic((prev) => {
        const current = prev[topicId] ?? EMPTY_PROGRESS;
        return {
          ...prev,
          [topicId]: {
            ...current,
            attempts: {
              ...current.attempts,
              [questionId]: {
                selectedKey,
                isCorrect: selectedKey === correctKey,
                updatedAt: Date.now(),
              },
            },
          },
        };
      });
    },
    []
  );

  const recordOpenAttempt = useCallback(
    (topicId: string, questionId: string, isCorrect: boolean, userResponse?: string) => {
      setProgressByTopic((prev) => {
        const current = prev[topicId] ?? EMPTY_PROGRESS;
        const existing = current.attempts[questionId];
        return {
          ...prev,
          [topicId]: {
            ...current,
            attempts: {
              ...current.attempts,
              [questionId]: {
                userResponse: userResponse ?? existing?.userResponse ?? '',
                isCorrect,
                updatedAt: Date.now(),
              },
            },
          },
        };
      });
    },
    []
  );

  const clearAnswer = useCallback((topicId: string, questionId: string) => {
    setProgressByTopic((prev) => {
      const current = prev[topicId];
      if (!current || !current.attempts[questionId]) return prev;
      const nextAttempts = { ...current.attempts };
      delete nextAttempts[questionId];
      return {
        ...prev,
        [topicId]: {
          ...current,
          attempts: nextAttempts,
        },
      };
    });
  }, []);

  const toggleBookmark = useCallback((topicId: string, questionId: string) => {
    setProgressByTopic((prev) => {
      const current = prev[topicId] ?? EMPTY_PROGRESS;
      const exists = current.bookmarks.includes(questionId);
      const nextBookmarks = exists
        ? current.bookmarks.filter((id) => id !== questionId)
        : [...current.bookmarks, questionId];
      return {
        ...prev,
        [topicId]: {
          ...current,
          bookmarks: nextBookmarks,
        },
      };
    });
  }, []);

  const saveNote = useCallback((topicId: string, questionId: string, note: string) => {
    setProgressByTopic((prev) => {
      const current = prev[topicId] ?? EMPTY_PROGRESS;
      const trimmed = note.trim();
      const nextNotes = { ...current.notes };
      if (trimmed) {
        nextNotes[questionId] = note;
      } else {
        delete nextNotes[questionId];
      }
      return {
        ...prev,
        [topicId]: {
          ...current,
          notes: nextNotes,
        },
      };
    });
  }, []);

  const resetTopicProgress = useCallback((topicId: string) => {
    setProgressByTopic((prev) => {
      const current = prev[topicId] ?? EMPTY_PROGRESS;
      return {
        ...prev,
        [topicId]: {
          ...current,
          attempts: {},
        },
      };
    });
  }, []);

  return {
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
  };
}
