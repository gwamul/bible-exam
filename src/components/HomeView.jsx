import React, { useState } from 'react';
import {
  FileCheck2,
  BookMarked,
  Flame,
  AlertCircle,
  Star,
  Clock,
  ChevronRight,
  Trophy,
  X,
  Check,
  Smartphone,
} from 'lucide-react';
import { EXAM_DIFFICULTY_PRESETS } from '../utils/quizEngine';

export default function HomeView({
  totalQuestions,
  killerCount,
  wrongCount,
  bookmarkCount,
  solvedCount,
  examHistory,
  onStartExam,
  onOpenPractice,
  onStartKillerPractice,
  onStartWrongReview,
  onStartBookmarkReview,
}) {
  const [showExamModal, setShowExamModal] = useState(false);
  const [difficultyPreset, setDifficultyPreset] = useState('standard');
  const [timed, setTimed] = useState(true);

  const bestScore =
    examHistory.length > 0 ? Math.max(...examHistory.map((h) => h.score)) : null;

  const handleLaunchExam = () => {
    setShowExamModal(false);
    onStartExam({ difficultyPreset, timed });
  };

  return (
    <main className="max-w-2xl mx-auto px-4 pt-5 pb-12 space-y-4">
      {/* 상단 요약 배너 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-blue-700 tracking-tight">
              2026 노회 · 2027 전국성경고사대회 (장년부)
            </p>
            <h1 className="text-lg font-extrabold text-slate-900 mt-0.5 leading-snug">
              하나님 나라 백성의 세계관
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              로그인 없이 바로 연습 · 4지 선다형 {totalQuestions}문항 수록
            </p>
          </div>
          {bestScore !== null && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 text-center shrink-0">
              <div className="flex items-center justify-center gap-1 text-amber-700 text-xs font-bold">
                <Trophy className="w-3.5 h-3.5" />
                <span>최고점</span>
              </div>
              <div className="text-base font-extrabold text-amber-900 leading-tight">
                {bestScore}점
              </div>
            </div>
          )}
        </div>

        {/* 전체 진도 바 */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
            <span>학습한 문항</span>
            <span className="font-bold text-slate-800">
              {solvedCount} / {totalQuestions}문항
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{
                width: `${totalQuestions ? Math.min(100, Math.round((solvedCount / totalQuestions) * 100)) : 0}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* 1. 실전 모의고사 메인 카드 */}
      <button
        type="button"
        onClick={() => setShowExamModal(true)}
        className="w-full text-left bg-blue-700 hover:bg-blue-800 active:scale-[0.99] transition-all text-white rounded-2xl p-5 shadow-md"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              <span>실전 비율 80:20</span>
              <span>·</span>
              <span>난이도 선택</span>
            </div>
            <h2 className="text-xl font-extrabold leading-tight flex items-center gap-2">
              <FileCheck2 className="w-6 h-6 shrink-0" />
              <span>실전 모의고사 (50문항)</span>
            </h2>
            <p className="text-sm text-blue-100 leading-snug">
              예상문제 변형 40문항 + 예상문제 외 10문항 자동 출제
            </p>
          </div>
          <ChevronRight className="w-6 h-6 text-blue-200 shrink-0" />
        </div>
      </button>

      {/* 2. 단원·유형별 연습 */}
      <button
        type="button"
        onClick={onOpenPractice}
        className="w-full text-left bg-white hover:bg-slate-50 active:scale-[0.99] transition-all rounded-2xl p-5 border-2 border-slate-200 shadow-xs"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <BookMarked className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                단원 · 유형별 연습
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                과별 · 외울말씀 · 난이도별 즉시 해설 확인
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </div>
      </button>

      {/* 3. 킬러문제 집중 도전 (1탭 바로가기) */}
      <button
        type="button"
        onClick={onStartKillerPractice}
        className="w-full text-left bg-rose-50 hover:bg-rose-100/70 active:scale-[0.99] transition-all rounded-2xl p-4 border-2 border-rose-200 shadow-xs"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-rose-950">
                  킬러문제 집중 연습
                </h2>
                <span className="text-xs font-bold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                  {killerCount}문항
                </span>
              </div>
              <p className="text-sm text-rose-800 mt-0.5">
                오답 함정·부정형·세부 본문 고난도 문항만 모아 풀기
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-rose-400 shrink-0" />
        </div>
      </button>

      {/* 4. 오답노트 & 별표 복습 (2열 큰 버튼) */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onStartWrongReview}
          className="text-left bg-white hover:bg-slate-50 active:scale-[0.99] transition-all rounded-2xl p-4 border-2 border-slate-200 shadow-xs flex flex-col justify-between min-h-[116px]"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <span
              className={`text-sm font-extrabold px-2.5 py-0.5 rounded-full ${
                wrongCount > 0
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {wrongCount}문항
            </span>
          </div>
          <div className="mt-3">
            <div className="text-base font-extrabold text-slate-900">오답노트</div>
            <div className="text-xs text-slate-500 mt-0.5">틀린 문제 다시 풀기</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onStartBookmarkReview}
          className="text-left bg-white hover:bg-slate-50 active:scale-[0.99] transition-all rounded-2xl p-4 border-2 border-slate-200 shadow-xs flex flex-col justify-between min-h-[116px]"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-500" />
            </div>
            <span
              className={`text-sm font-extrabold px-2.5 py-0.5 rounded-full ${
                bookmarkCount > 0
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {bookmarkCount}문항
            </span>
          </div>
          <div className="mt-3">
            <div className="text-base font-extrabold text-slate-900">별표 복습</div>
            <div className="text-xs text-slate-500 mt-0.5">헷갈리는 문제 모음</div>
          </div>
        </button>
      </div>

      {/* 최근 모의고사 점수 기록 */}
      {examHistory.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-800 mb-2.5">
            최근 모의고사 기록
          </h3>
          <div className="space-y-2">
            {examHistory.slice(0, 3).map((rec, idx) => (
              <div
                key={`${rec.date}-${idx}`}
                className="flex items-center justify-between bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-100"
              >
                <div>
                  <div className="text-xs font-bold text-slate-700">
                    {rec.dateLabel} · {rec.difficultyLabel}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    예상변형 {rec.modifiedCorrect}/{rec.modifiedTotal} · 예상외{' '}
                    {rec.outsideCorrect}/{rec.outsideTotal}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-extrabold text-blue-700">
                    {rec.score}점
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 앱처럼 쓰기 안내 */}
      <div className="bg-slate-100/80 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
        <Smartphone className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          브라우저 메뉴에서 <strong>&lsquo;홈 화면에 추가&rsquo;</strong>를 누르시면 앱처럼
          바탕화면에서 바로 열어 연습하실 수 있습니다. 모든 기록은 이 기기에만 안전하게
          저장됩니다.
        </p>
      </div>

      {/* 실전 모의고사 시작 설정 모달 (초간단 2가지 선택) */}
      {showExamModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowExamModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-xl space-y-5 safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                실전 모의고사 설정
              </h3>
              <button
                type="button"
                onClick={() => setShowExamModal(false)}
                className="p-2 -mr-2 rounded-full text-slate-500 hover:bg-slate-100"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 난이도 선택 */}
            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-700">1. 난이도 선택</p>
              <div className="space-y-2">
                {EXAM_DIFFICULTY_PRESETS.map((preset) => {
                  const active = difficultyPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDifficultyPreset(preset.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                        active
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                          <span>{preset.label}</span>
                          {preset.id === 'killer' && (
                            <Flame className="w-4 h-4 text-rose-600" />
                          )}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {preset.shortDesc}
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-blue-600 text-white'
                            : 'border-2 border-slate-300'
                        }`}
                      >
                        {active && <Check className="w-4 h-4" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 시간 제한 선택 */}
            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-700">2. 시간 제한</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTimed(true)}
                  className={`min-h-[52px] rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 transition-all ${
                    timed
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>50분 타이머</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimed(false)}
                  className={`min-h-[52px] rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 transition-all ${
                    !timed
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <span>시간 제한 없음</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunchExam}
              className="w-full min-h-[56px] rounded-2xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white font-extrabold text-base shadow-md"
            >
              50문항 모의고사 시작하기
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
