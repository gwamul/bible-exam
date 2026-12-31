import React from 'react';
import { Star, Flame, CheckCircle2, XCircle, BookOpenText } from 'lucide-react';
import { CIRCLED_NUMS, DIFFICULTY_META } from '../utils/quizEngine';

export default function QuestionCard({
  question,
  index,
  total,
  selectedIndex,
  showAnswer,
  isBookmarked,
  onSelectChoice,
  onToggleBookmark,
}) {
  const diff = DIFFICULTY_META[question.difficulty] || DIFFICULTY_META.medium;
  const isCorrect = selectedIndex === question.answerIndex;

  return (
    <article className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
      {/* 상단 메타 배지 & 별표 버튼 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-extrabold text-xs">
            Q.{index + 1} / {total}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-bold text-xs">
            {question.unit}
          </span>
          <span
            className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg border font-bold text-xs ${diff.badgeClass}`}
          >
            {question.difficulty === 'killer' && <Flame className="w-3.5 h-3.5" />}
            <span>{diff.label}</span>
          </span>
          {showAnswer && (
            <span
              className={`inline-flex items-center px-2 py-1 rounded-lg font-bold text-xs ${
                question.origin === 'modified'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : 'bg-purple-50 text-purple-700 border border-purple-200'
              }`}
            >
              {question.origin === 'modified'
                ? `예상 #${question.originalQuestionNo} 변형`
                : '예상문제 외 신규'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleBookmark(question.id)}
          className={`p-2 -mr-1 -mt-1 rounded-xl transition-colors shrink-0 ${
            isBookmarked
              ? 'bg-yellow-50 text-yellow-500'
              : 'text-slate-400 hover:bg-slate-100'
          }`}
          aria-label={isBookmarked ? '별표 해제' : '별표 저장'}
          title={isBookmarked ? '별표 해제' : '별표 저장'}
        >
          <Star className={`w-6 h-6 ${isBookmarked ? 'fill-yellow-400 text-yellow-500' : ''}`} />
        </button>
      </div>

      {/* 문제 지문 */}
      <h2 className="text-lg font-extrabold text-slate-900 leading-relaxed">
        {question.question}
      </h2>

      {/* 4지 선다 버튼 (최소 높이 56px 이상) */}
      <div className="space-y-2.5 pt-1">
        {question.choices.map((choice, idx) => {
          const isPicked = selectedIndex === idx;
          const isRightChoice = idx === question.answerIndex;

          let btnStyle =
            'border-slate-200 bg-white text-slate-900 hover:bg-slate-50 active:bg-slate-100';
          let numStyle = 'text-slate-500';

          if (!showAnswer) {
            if (isPicked) {
              btnStyle =
                'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-200';
              numStyle = 'text-blue-700';
            }
          } else {
            if (isRightChoice) {
              btnStyle =
                'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
              numStyle = 'text-emerald-700';
            } else if (isPicked && !isRightChoice) {
              btnStyle =
                'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200';
              numStyle = 'text-rose-600';
            } else {
              btnStyle = 'border-slate-200 bg-slate-50/70 text-slate-500';
              numStyle = 'text-slate-400';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={showAnswer}
              onClick={() => onSelectChoice(idx)}
              className={`w-full min-h-[56px] px-4 py-3.5 rounded-2xl border-2 text-left transition-all flex items-start gap-3 ${btnStyle}`}
            >
              <span className={`font-extrabold text-lg leading-snug shrink-0 ${numStyle}`}>
                {CIRCLED_NUMS[idx]}
              </span>
              <span className="font-semibold text-base leading-snug flex-1">
                {choice}
              </span>
              {showAnswer && isRightChoice && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              )}
              {showAnswer && isPicked && !isRightChoice && (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* 즉시 해설 영역 (연습/복습 모드) */}
      {showAnswer && (
        <div
          className={`rounded-2xl p-4 border-2 space-y-2 ${
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-rose-50/70 border-rose-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 font-extrabold text-sm">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span className="text-emerald-800">정답입니다!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600" />
                  <span className="text-rose-800">
                    아쉽습니다! 정답은 {CIRCLED_NUMS[question.answerIndex]}번입니다.
                  </span>
                </>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
              <BookOpenText className="w-3.5 h-3.5 text-blue-700" />
              <span>{question.verse}</span>
            </span>
          </div>

          <p className="text-sm text-slate-800 leading-relaxed">
            {question.explanation}
          </p>
        </div>
      )}
    </article>
  );
}
