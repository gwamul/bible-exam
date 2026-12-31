import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Flame, Play } from 'lucide-react';
import { buildPracticeSet } from '../utils/quizEngine';

const CATEGORIES = ['전체', '1~44과', '고난주간·부활', '절기·가정예배'];

const ORIGIN_OPTIONS = [
  { id: 'all', label: '전체' },
  { id: 'modified', label: '예상변형 (80%)' },
  { id: 'outside', label: '예상외 (20%)' },
  { id: 'memory', label: '외울말씀' },
];

const DIFFICULTY_OPTIONS = [
  { id: 'all', label: '전체 난이도' },
  { id: 'easy', label: '기본' },
  { id: 'medium', label: '표준' },
  { id: 'killer', label: '킬러' },
];

export default function PracticeSetupView({ allQuestions, onStartPractice }) {
  const [category, setCategory] = useState('전체');
  const [selectedUnits, setSelectedUnits] = useState([]);
  const [originFilter, setOriginFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [showUnits, setShowUnits] = useState(false);

  const unitsInCategory = useMemo(() => {
    const filtered =
      category === '전체'
        ? allQuestions
        : allQuestions.filter((q) => q.category === category);
    return Array.from(new Set(filtered.map((q) => q.unit)));
  }, [allQuestions, category]);

  const matchedQuestions = useMemo(
    () =>
      buildPracticeSet(allQuestions, {
        category,
        selectedUnits,
        originFilter,
        difficultyFilter,
        shuffleOrder: false,
      }),
    [allQuestions, category, selectedUnits, originFilter, difficultyFilter]
  );

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setSelectedUnits([]);
  };

  const toggleUnit = (unit) => {
    setSelectedUnits((prev) =>
      prev.includes(unit) ? prev.filter((u) => u !== unit) : [...prev, unit]
    );
  };

  const handleStart = () => {
    const qs = buildPracticeSet(allQuestions, {
      category,
      selectedUnits,
      originFilter,
      difficultyFilter,
      shuffleOrder: true,
    });
    if (qs.length === 0) return;

    const labelParts = [];
    if (selectedUnits.length > 0) {
      labelParts.push(`${selectedUnits.length}개 단원`);
    } else if (category !== '전체') {
      labelParts.push(category);
    }
    if (originFilter !== 'all') {
      const o = ORIGIN_OPTIONS.find((x) => x.id === originFilter);
      if (o) labelParts.push(o.label);
    }
    if (difficultyFilter !== 'all') {
      const d = DIFFICULTY_OPTIONS.find((x) => x.id === difficultyFilter);
      if (d) labelParts.push(d.label);
    }

    onStartPractice(qs, labelParts.length > 0 ? labelParts.join(' · ') : '전체 연습');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-5 pb-28 space-y-5">
      {/* 1. 출제 유형 선택 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-800">1. 출제 유형</h2>
        <div className="grid grid-cols-2 gap-2">
          {ORIGIN_OPTIONS.map((opt) => {
            const active = originFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOriginFilter(opt.id)}
                className={`min-h-[48px] px-3 rounded-xl border-2 font-bold text-sm transition-all ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 난이도 선택 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-800">2. 난이도</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DIFFICULTY_OPTIONS.map((opt) => {
            const active = difficultyFilter === opt.id;
            const isKiller = opt.id === 'killer';
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDifficultyFilter(opt.id)}
                className={`min-h-[48px] px-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-1 transition-all ${
                  active
                    ? isKiller
                      ? 'border-rose-600 bg-rose-50 text-rose-800'
                      : 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isKiller && <Flame className="w-4 h-4 text-rose-600" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. 단원 범위 선택 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-800">3. 단원 범위</h2>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`min-h-[48px] px-3 rounded-xl border-2 font-bold text-sm transition-all ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 개별 과 다중 선택 (접고 펼치기) */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowUnits((v) => !v)}
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-800 font-bold text-xs flex items-center justify-between"
          >
            <span>
              개별 과 직접 고르기{' '}
              {selectedUnits.length > 0 && (
                <strong className="text-blue-700">({selectedUnits.length}개 선택됨)</strong>
              )}
            </span>
            {showUnits ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showUnits && (
            <div className="mt-3 space-y-2">
              {selectedUnits.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedUnits([])}
                  className="text-xs font-bold text-blue-700 underline"
                >
                  선택 초기화
                </button>
              )}
              <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto py-1">
                {unitsInCategory.map((unit) => {
                  const active = selectedUnits.includes(unit);
                  return (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => toggleUnit(unit)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {unit}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 하단 고정 시작 버튼 */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 p-3 safe-bottom">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            disabled={matchedQuestions.length === 0}
            onClick={handleStart}
            className={`w-full min-h-[56px] rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 shadow-md transition-all ${
              matchedQuestions.length > 0
                ? 'bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Play className="w-5 h-5 fill-current" />
            <span>
              {matchedQuestions.length > 0
                ? `선택한 ${matchedQuestions.length}문항 연습 시작`
                : '조건에 맞는 문항이 없습니다'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
