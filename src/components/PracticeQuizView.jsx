import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCheck,
  Trash2,
  RotateCcw,
  Home,
} from 'lucide-react';
import QuestionCard from './QuestionCard';

export default function PracticeQuizView({
  questions,
  mode, // 'practice' | 'wrong' | 'bookmark' | 'killer'
  bookmarkIds,
  wrongIds,
  onToggleBookmark,
  onAnswerRecorded,
  onRemoveWrongId,
  onRestart,
  onGoHome,
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedMap, setSelectedMap] = useState({});
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return (
      <main className="max-w-2xl mx-auto px-4 pt-12 text-center space-y-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-3 shadow-xs">
          <p className="text-lg font-extrabold text-slate-900">
            {mode === 'wrong'
              ? '오답노트가 비어 있습니다!'
              : mode === 'bookmark'
                ? '별표로 저장한 문항이 아직 없습니다.'
                : '선택한 조건에 해당하는 문항이 없습니다.'}
          </p>
          <p className="text-sm text-slate-500">
            {mode === 'wrong'
              ? '문제를 풀다 틀리면 이곳에 자동으로 모여 다시 연습할 수 있습니다.'
              : mode === 'bookmark'
                ? '문제 오른쪽 위의 별표(★)를 눌러 헷갈리는 문항을 모아 보세요.'
                : '다른 단원이나 난이도를 선택해 보세요.'}
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="mt-2 min-h-[52px] px-6 rounded-2xl bg-blue-700 text-white font-extrabold text-sm"
          >
            홈으로 돌아가기
          </button>
        </div>
      </main>
    );
  }

  if (finished) {
    const total = questions.length;
    const correctCount = questions.filter(
      (q) => selectedMap[q.id] === q.answerIndex
    ).length;
    const rate = Math.round((correctCount / total) * 100);

    return (
      <main className="max-w-2xl mx-auto px-4 pt-8 pb-12">
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCheck className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">연습 완료!</h2>
            <p className="text-sm text-slate-600 mt-1">
              총 {total}문항 중 <strong className="text-blue-700">{correctCount}문항</strong>을
              맞혔습니다 ({rate}%)
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[52px] rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>다시 섞어 풀기</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[52px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm flex items-center justify-center gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span>홈으로</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  const currentQuestion = questions[currentIdx];
  const selectedIndex = selectedMap[currentQuestion.id];
  const answered = selectedIndex !== undefined;
  const isCorrect = answered && selectedIndex === currentQuestion.answerIndex;
  const isStillInWrong = wrongIds.includes(currentQuestion.id);

  const handleSelect = (choiceIdx) => {
    if (answered) return;
    setSelectedMap((prev) => ({ ...prev, [currentQuestion.id]: choiceIdx }));
    onAnswerRecorded(currentQuestion.id, choiceIdx === currentQuestion.answerIndex);
  };

  const handleNext = () => {
    if (currentIdx === questions.length - 1) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 pt-3 pb-28 space-y-3">
      {/* 상단 진행률 바 */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
          <span>
            진행률 <strong className="text-blue-700">{currentIdx + 1}</strong> /{' '}
            {questions.length}
          </span>
          <span>
            정답{' '}
            <strong className="text-emerald-700">
              {questions.filter((q) => selectedMap[q.id] === q.answerIndex).length}
            </strong>
            문항
          </span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{
              width: `${Math.round(((currentIdx + 1) / questions.length) * 100)}%`,
            }}
          />
        </div>
      </div>

      {/* 문항 카드 */}
      <QuestionCard
        question={currentQuestion}
        index={currentIdx}
        total={questions.length}
        selectedIndex={selectedIndex}
        showAnswer={answered}
        isBookmarked={bookmarkIds.includes(currentQuestion.id)}
        onSelectChoice={handleSelect}
        onToggleBookmark={onToggleBookmark}
      />

      {/* 오답노트 복습 시: 맞혔으면 목록에서 제거 버튼 표시 */}
      {mode === 'wrong' && answered && isCorrect && isStillInWrong && (
        <button
          type="button"
          onClick={() => onRemoveWrongId(currentQuestion.id)}
          className="w-full min-h-[52px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
        >
          <Trash2 className="w-4 h-4" />
          <span>맞혔어요! 오답노트에서 이 문제 빼기</span>
        </button>
      )}
      {mode === 'wrong' && answered && isCorrect && !isStillInWrong && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-center text-xs font-extrabold text-emerald-800">
          오답노트에서 제거되었습니다!
        </div>
      )}

      {/* 하단 이전 / 다음 버튼 */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 p-3 safe-bottom">
        <div className="max-w-2xl mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => {
              setCurrentIdx((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[54px] rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-1 ${
              currentIdx === 0
                ? 'border-slate-100 bg-slate-100 text-slate-400'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>이전 문제</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="min-h-[54px] rounded-2xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white font-extrabold text-sm flex items-center justify-center gap-1 shadow-sm"
          >
            <span>{currentIdx === questions.length - 1 ? '결과 보기' : '다음 문제'}</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
