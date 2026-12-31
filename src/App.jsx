import React, { useCallback, useEffect, useMemo, useState } from 'react';
import questionsData from './data/questions.json';
import Header from './components/Header';
import HomeView from './components/HomeView';
import ExamView from './components/ExamView';
import ExamResultView from './components/ExamResultView';
import PracticeSetupView from './components/PracticeSetupView';
import PracticeQuizView from './components/PracticeQuizView';
import {
  EXAM_DIFFICULTY_PRESETS,
  buildPracticeSet,
  generateMockExam,
  shuffleArray,
  shuffleQuestionChoices,
} from './utils/quizEngine';
import {
  loadBookmarkIds,
  loadExamHistory,
  loadFontSize,
  loadSolvedIds,
  loadWrongIds,
  saveBookmarkIds,
  saveExamHistory,
  saveFontSize,
  saveSolvedIds,
  saveWrongIds,
} from './utils/storage';

export default function App() {
  // 화면 상태: home | exam | examResult | practiceSetup | practiceQuiz
  const [screen, setScreen] = useState('home');
  const [fontSize, setFontSize] = useState(() => loadFontSize());

  // localStorage 영속 상태
  const [wrongIds, setWrongIds] = useState(() => loadWrongIds());
  const [bookmarkIds, setBookmarkIds] = useState(() => loadBookmarkIds());
  const [solvedIds, setSolvedIds] = useState(() => loadSolvedIds());
  const [examHistory, setExamHistory] = useState(() => loadExamHistory());

  // 모의고사 상태
  const [examSession, setExamSession] = useState(null);
  const [examResult, setExamResult] = useState(null);

  // 연습/복습 상태
  const [practiceSession, setPracticeSession] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
    saveFontSize(fontSize);
  }, [fontSize]);

  const killerCount = useMemo(
    () => questionsData.filter((q) => q.difficulty === 'killer').length,
    []
  );

  const toggleBookmark = useCallback((qid) => {
    setBookmarkIds((prev) => {
      const next = prev.includes(qid)
        ? prev.filter((id) => id !== qid)
        : [...prev, qid];
      saveBookmarkIds(next);
      return next;
    });
  }, []);

  const recordAnswer = useCallback((qid, isCorrect) => {
    setSolvedIds((prev) => {
      if (prev.includes(qid)) return prev;
      const next = [...prev, qid];
      saveSolvedIds(next);
      return next;
    });
    if (!isCorrect) {
      setWrongIds((prev) => {
        if (prev.includes(qid)) return prev;
        const next = [...prev, qid];
        saveWrongIds(next);
        return next;
      });
    }
  }, []);

  const removeWrongId = useCallback((qid) => {
    setWrongIds((prev) => {
      const next = prev.filter((id) => id !== qid);
      saveWrongIds(next);
      return next;
    });
  }, []);

  // 실전 모의고사 시작
  const handleStartExam = useCallback(({ difficultyPreset, timed }) => {
    const generated = generateMockExam(questionsData, {
      totalCount: 50,
      difficultyPreset,
    });
    const presetObj =
      EXAM_DIFFICULTY_PRESETS.find((p) => p.id === difficultyPreset) ||
      EXAM_DIFFICULTY_PRESETS[0];

    setExamSession({
      questions: generated.questions,
      meta: generated.meta,
      timed,
      difficultyPreset,
      difficultyLabel: presetObj.label,
      sessionKey: Date.now(),
    });
    setExamResult(null);
    setScreen('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 실전 모의고사 채점 완료
  const handleFinishExam = useCallback(
    (answers, elapsedSeconds) => {
      if (!examSession) return;
      const qs = examSession.questions;
      const total = qs.length;

      let correctCount = 0;
      let modifiedCorrect = 0;
      let modifiedTotal = 0;
      let outsideCorrect = 0;
      let outsideTotal = 0;
      let killerCorrect = 0;
      let killerTotal = 0;

      const newWrong = [];
      const newSolved = [];

      for (const q of qs) {
        const picked = answers[q.id];
        const ok = picked === q.answerIndex;
        newSolved.push(q.id);
        if (ok) {
          correctCount += 1;
        } else {
          newWrong.push(q.id);
        }

        if (q.origin === 'modified') {
          modifiedTotal += 1;
          if (ok) modifiedCorrect += 1;
        } else {
          outsideTotal += 1;
          if (ok) outsideCorrect += 1;
        }

        if (q.difficulty === 'killer') {
          killerTotal += 1;
          if (ok) killerCorrect += 1;
        }
      }

      const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      // localStorage 업데이트
      setSolvedIds((prev) => {
        const next = Array.from(new Set([...prev, ...newSolved]));
        saveSolvedIds(next);
        return next;
      });

      if (newWrong.length > 0) {
        setWrongIds((prev) => {
          const next = Array.from(new Set([...prev, ...newWrong]));
          saveWrongIds(next);
          return next;
        });
      }

      const now = new Date();
      const dateLabel = `${now.getMonth() + 1}/${now.getDate()} ${String(
        now.getHours()
      ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const record = {
        date: now.toISOString(),
        dateLabel,
        score,
        correctCount,
        total,
        modifiedCorrect,
        modifiedTotal,
        outsideCorrect,
        outsideTotal,
        difficultyLabel: examSession.difficultyLabel,
      };

      setExamHistory((prev) => {
        const next = [record, ...prev].slice(0, 20);
        saveExamHistory(next);
        return next;
      });

      setExamResult({
        questions: qs,
        answers,
        elapsedSeconds,
        score,
        correctCount,
        total,
        modifiedCorrect,
        modifiedTotal,
        outsideCorrect,
        outsideTotal,
        killerCorrect,
        killerTotal,
        difficultyLabel: examSession.difficultyLabel,
      });

      setScreen('examResult');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [examSession]
  );

  // 킬러문제 1탭 바로 시작
  const handleStartKillerPractice = useCallback(() => {
    const qs = buildPracticeSet(questionsData, {
      difficultyFilter: 'killer',
      shuffleOrder: true,
    });
    setPracticeSession({
      questions: qs,
      title: '킬러문제 집중 연습',
      mode: 'killer',
      sessionKey: Date.now(),
    });
    setScreen('practiceQuiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 오답노트 바로 시작
  const handleStartWrongReview = useCallback(() => {
    const wrongSet = new Set(wrongIds);
    const qs = shuffleArray(questionsData.filter((q) => wrongSet.has(q.id))).map(
      shuffleQuestionChoices
    );
    setPracticeSession({
      questions: qs,
      title: '오답노트 복습',
      mode: 'wrong',
      sessionKey: Date.now(),
    });
    setScreen('practiceQuiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [wrongIds]);

  // 별표 북마크 바로 시작
  const handleStartBookmarkReview = useCallback(() => {
    const markSet = new Set(bookmarkIds);
    const qs = shuffleArray(questionsData.filter((q) => markSet.has(q.id))).map(
      shuffleQuestionChoices
    );
    setPracticeSession({
      questions: qs,
      title: '별표(★) 복습',
      mode: 'bookmark',
      sessionKey: Date.now(),
    });
    setScreen('practiceQuiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [bookmarkIds]);

  const handleStartCustomPractice = useCallback((qs, title) => {
    setPracticeSession({
      questions: qs,
      title,
      mode: 'practice',
      sessionKey: Date.now(),
    });
    setScreen('practiceQuiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackToHome = () => {
    if (screen === 'exam') {
      const ok = window.confirm(
        '진행 중인 모의고사를 종료하고 홈으로 돌아가시겠습니까?'
      );
      if (!ok) return;
    }
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerTitle =
    screen === 'home'
      ? '성경고사 연습'
      : screen === 'exam'
        ? `모의고사 (${examSession?.difficultyLabel || '표준'})`
        : screen === 'examResult'
          ? '채점 결과'
          : screen === 'practiceSetup'
            ? '단원 · 유형별 연습'
            : practiceSession?.title || '연습';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        title={headerTitle}
        showBack={screen !== 'home'}
        onBack={handleBackToHome}
        fontSize={fontSize}
        onChangeFontSize={setFontSize}
      />

      {screen === 'home' && (
        <HomeView
          totalQuestions={questionsData.length}
          killerCount={killerCount}
          wrongCount={wrongIds.length}
          bookmarkCount={bookmarkIds.length}
          solvedCount={solvedIds.length}
          examHistory={examHistory}
          onStartExam={handleStartExam}
          onOpenPractice={() => {
            setScreen('practiceSetup');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onStartKillerPractice={handleStartKillerPractice}
          onStartWrongReview={handleStartWrongReview}
          onStartBookmarkReview={handleStartBookmarkReview}
        />
      )}

      {screen === 'exam' && examSession && (
        <ExamView
          key={examSession.sessionKey}
          questions={examSession.questions}
          timed={examSession.timed}
          bookmarkIds={bookmarkIds}
          onToggleBookmark={toggleBookmark}
          onFinishExam={handleFinishExam}
        />
      )}

      {screen === 'examResult' && examResult && (
        <ExamResultView
          result={examResult}
          bookmarkIds={bookmarkIds}
          onToggleBookmark={toggleBookmark}
          onRetakeExam={() =>
            handleStartExam({
              difficultyPreset: examSession?.difficultyPreset || 'standard',
              timed: examSession?.timed ?? true,
            })
          }
          onGoHome={() => setScreen('home')}
        />
      )}

      {screen === 'practiceSetup' && (
        <PracticeSetupView
          allQuestions={questionsData}
          onStartPractice={handleStartCustomPractice}
        />
      )}

      {screen === 'practiceQuiz' && practiceSession && (
        <PracticeQuizView
          key={practiceSession.sessionKey}
          questions={practiceSession.questions}
          mode={practiceSession.mode}
          bookmarkIds={bookmarkIds}
          wrongIds={wrongIds}
          onToggleBookmark={toggleBookmark}
          onAnswerRecorded={recordAnswer}
          onRemoveWrongId={removeWrongId}
          onRestart={() => {
            if (practiceSession.mode === 'wrong') {
              handleStartWrongReview();
            } else if (practiceSession.mode === 'bookmark') {
              handleStartBookmarkReview();
            } else if (practiceSession.mode === 'killer') {
              handleStartKillerPractice();
            } else {
              const reshuffled = shuffleArray(practiceSession.questions).map(
                shuffleQuestionChoices
              );
              setPracticeSession((prev) => ({
                ...prev,
                questions: reshuffled,
                sessionKey: Date.now(),
              }));
            }
          }}
          onGoHome={() => setScreen('home')}
        />
      )}
    </div>
  );
}
