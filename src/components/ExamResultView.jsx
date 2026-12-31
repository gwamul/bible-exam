import React, { useMemo, useState } from 'react';
import {
  Trophy,
  RotateCcw,
  Home,
  CheckCircle2,
  XCircle,
  Star,
  Flame,
  BookOpenText,
} from 'lucide-react';
import { CIRCLED_NUMS, DIFFICULTY_META } from '../utils/quizEngine';

export default function ExamResultView({
  result,
  bookmarkIds,
  onToggleBookmark,
  onRetakeExam,
  onGoHome,
}) {
  const [filterMode, setFilterMode] = useState('wrong'); // wrong | all

  const {
    questions,
    answers,
    score,
    correctCount,
    total,
    modifiedCorrect,
    modifiedTotal,
    outsideCorrect,
    outsideTotal,
    killerCorrect,
    killerTotal,
    difficultyLabel,
  } = result;

  const modifiedRate = modifiedTotal
    ? Math.round((modifiedCorrect / modifiedTotal) * 100)
    : 0;
  const outsideRate = outsideTotal
    ? Math.round((outsideCorrect / outsideTotal) * 100)
    : 0;
  const killerRate = killerTotal
    ? Math.round((killerCorrect / killerTotal) * 100)
    : 0;

  const wrongCount = total - correctCount;

  const reviewItems = useMemo(() => {
    const items = questions.map((q, idx) => ({
      question: q,
      index: idx,
      userAnswer: answers[q.id],
      isCorrect: answers[q.id] === q.answerIndex,
    }));
    if (filterMode === 'wrong') {
      return items.filter((item) => !item.isCorrect);
    }
    return items;
  }, [questions, answers, filterMode]);

  const gradeComment =
    score >= 90
      ? '훌륭합니다! 전국대회 수상권 실력입니다.'
      : score >= 75
        ? '아주 잘하셨습니다! 틀린 문제만 정리하면 완벽합니다.'
        : score >= 60
          ? '좋은 출발입니다! 오답노트로 핵심 구절을 복습해 보세요.'
          : '차근차근 단원별 연습과 외울말씀부터 다져 보세요!';

  return (
    <main className="max-w-2xl mx-auto px-4 pt-5 pb-14 space-y-5">
      {/* 총점 카드 */}
      <section className="bg-blue-700 text-white rounded-3xl p-6 shadow-md text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
          <Trophy className="w-3.5 h-3.5" />
          <span>모의고사 채점 완료 · {difficultyLabel}</span>
        </div>
        <div className="text-5xl font-black tracking-tight pt-1">
          {score}
          <span className="text-2xl font-bold ml-1">점</span>
        </div>
        <p className="text-sm text-blue-100 font-bold">
          총 {total}문항 중 {correctCount}문항 정답 (오답 {wrongCount}문항 자동 저장됨)
        </p>
        <p className="text-xs text-blue-100/95 pt-1">{gradeComment}</p>
      </section>

      {/* 80:20 분리 분석 + 킬러문항 분석 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">
          출제 영역별 정답률 분석 (80:20)
        </h2>

        {/* 예상문제 변형 (80%) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-indigo-800">
              예상문제 변형 ({modifiedTotal}문항 · 80%)
            </span>
            <span className="font-extrabold text-slate-900">
              {modifiedCorrect}/{modifiedTotal} ({modifiedRate}%)
            </span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${modifiedRate}%` }}
            />
          </div>
        </div>

        {/* 예상문제 외 신규 (20%) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-purple-800">
              예상문제 외 신규 ({outsideTotal}문항 · 20%)
            </span>
            <span className="font-extrabold text-slate-900">
              {outsideCorrect}/{outsideTotal} ({outsideRate}%)
            </span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-600 rounded-full"
              style={{ width: `${outsideRate}%` }}
            />
          </div>
        </div>

        {/* 킬러문항 분석 */}
        {killerTotal > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-rose-700 flex items-center gap-1">
                <Flame className="w-4 h-4" />
                <span>킬러문항 정답률 ({killerTotal}문항)</span>
              </span>
              <span className="font-extrabold text-slate-900">
                {killerCorrect}/{killerTotal} ({killerRate}%)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 rounded-full"
                style={{ width: `${killerRate}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* 빠른 이동 버튼 */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onRetakeExam}
          className="min-h-[52px] rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          <span>새 모의고사 풀기</span>
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[52px] rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 font-extrabold text-sm flex items-center justify-center gap-1.5"
        >
          <Home className="w-4 h-4" />
          <span>홈으로 이동</span>
        </button>
      </div>

      {/* 해설 리스트 필터 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900">문항별 해설</h3>
          <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setFilterMode('wrong')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                filterMode === 'wrong'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              틀린 문제 ({wrongCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                filterMode === 'all'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              전체 ({total})
            </button>
          </div>
        </div>

        {reviewItems.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center text-emerald-800 font-bold text-sm">
            틀린 문제가 없습니다! 만점을 축하드립니다 🎉
          </div>
        ) : (
          <div className="space-y-3">
            {reviewItems.map(({ question, index, userAnswer, isCorrect }) => {
              const diff = DIFFICULTY_META[question.difficulty] || DIFFICULTY_META.medium;
              const marked = bookmarkIds.includes(question.id);
              return (
                <article
                  key={question.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-extrabold ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        <span>{index + 1}번</span>
                      </span>
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {question.unit}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg border ${diff.badgeClass}`}
                      >
                        {diff.label}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                          question.origin === 'modified'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {question.origin === 'modified'
                          ? `예상 #${question.originalQuestionNo} 변형`
                          : '예상외 신규'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(question.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 shrink-0"
                      aria-label="별표 저장"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          marked ? 'fill-yellow-400 text-yellow-500' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <p className="font-extrabold text-slate-900 text-base leading-snug">
                    {question.question}
                  </p>

                  <div className="space-y-1.5 text-sm">
                    {!isCorrect && (
                      <div className="bg-rose-50 text-rose-800 rounded-xl px-3 py-2 font-semibold">
                        내 선택:{' '}
                        {userAnswer !== undefined
                          ? `${CIRCLED_NUMS[userAnswer]} ${question.choices[userAnswer]}`
                          : '미응답'}
                      </div>
                    )}
                    <div className="bg-emerald-50 text-emerald-900 rounded-xl px-3 py-2 font-bold">
                      정답: {CIRCLED_NUMS[question.answerIndex]}{' '}
                      {question.choices[question.answerIndex]}
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 space-y-1 leading-relaxed">
                    <div className="font-extrabold text-blue-800 flex items-center gap-1">
                      <BookOpenText className="w-3.5 h-3.5" />
                      <span>{question.verse}</span>
                    </div>
                    <p>{question.explanation}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
