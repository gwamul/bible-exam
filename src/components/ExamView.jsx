import React, { useEffect, useState } from 'react';
import { Clock, LayoutGrid, ChevronLeft, ChevronRight, Send, X } from 'lucide-react';
import QuestionCard from './QuestionCard';

const EXAM_SECONDS = 50 * 60; // 50분

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function ExamView({
  questions,
  timed,
  bookmarkIds,
  onToggleBookmark,
  onFinishExam,
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(() => ({}));
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showOmr, setShowOmr] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const total = questions.length;
  const currentQuestion = questions[currentIdx];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (timed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timed]);

  useEffect(() => {
    if (timed && secondsLeft === 0) {
      onFinishExam(answers, elapsedSeconds);
    }
  }, [timed, secondsLeft, answers, elapsedSeconds, onFinishExam]);

  const handleSelect = (choiceIdx) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: choiceIdx }));
  };

  const handleSubmit = () => {
    const unanswered = total - answeredCount;
    if (unanswered > 0) {
      const ok = window.confirm(
        `아직 풀지 않은 문제가 ${unanswered}문항 있습니다.\n지금 바로 채점하시겠습니까?`
      );
      if (!ok) return;
    }
    onFinishExam(answers, elapsedSeconds);
  };

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 pt-3 pb-28 space-y-3">
      {/* 상단 진행률 + 타이머 + OMR 버튼 */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-blue-700">
              {answeredCount} / {total} 풀음
            </span>
            <span className="text-xs text-slate-400">|</span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-extrabold px-2 py-1 rounded-lg ${
                timed && secondsLeft < 300
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timed ? formatTime(secondsLeft) : '시간 제한 없음'}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowOmr(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>문항표</span>
          </button>
        </div>

        {/* 진행률 바 */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${Math.round(((currentIdx + 1) / total) * 100)}%` }}
          />
        </div>
      </div>

      {/* 현재 문항 카드 */}
      <QuestionCard
        question={currentQuestion}
        index={currentIdx}
        total={total}
        selectedIndex={answers[currentQuestion.id]}
        showAnswer={false}
        isBookmarked={bookmarkIds.includes(currentQuestion.id)}
        onSelectChoice={handleSelect}
        onToggleBookmark={onToggleBookmark}
      />

      {/* 하단 고정 이전/다음/채점 네비게이션 */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 p-3 safe-bottom">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => {
              setCurrentIdx((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[52px] rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-1 ${
              currentIdx === 0
                ? 'border-slate-100 bg-slate-100 text-slate-400'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>이전</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="min-h-[52px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>채점하기</span>
          </button>

          <button
            type="button"
            disabled={currentIdx === total - 1}
            onClick={() => {
              setCurrentIdx((i) => Math.min(total - 1, i + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[52px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-1 ${
              currentIdx === total - 1
                ? 'bg-slate-100 text-slate-400'
                : 'bg-blue-700 hover:bg-blue-800 text-white shadow-sm'
            }`}
          >
            <span>다음</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* OMR 문항 이동 패널 */}
      {showOmr && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowOmr(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-xl max-h-[82vh] flex flex-col safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  OMR 문항 이동 ({answeredCount}/{total})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  파란색은 답을 선택한 문항입니다
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOmr(false)}
                className="p-2 -mr-2 rounded-full text-slate-500 hover:bg-slate-100"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 py-4 overflow-y-auto">
              {questions.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                const isCurrent = idx === currentIdx;
                const marked = bookmarkIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowOmr(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`relative h-12 rounded-xl font-extrabold text-sm border-2 transition-all ${
                      answered
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    } ${isCurrent ? 'ring-3 ring-amber-400' : ''}`}
                  >
                    {idx + 1}
                    {marked && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-yellow-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowOmr(false);
                handleSubmit();
              }}
              className="w-full min-h-[52px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base mt-2"
            >
              시험 제출 및 채점하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
