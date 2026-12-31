// 출제 엔진: 80:20 비율 추출, 단원 균형 배분, 난이도 가중치, 보기 셔플

export const CIRCLED_NUMS = ['①', '②', '③', '④'];

export const DIFFICULTY_META = {
  easy: {
    label: '기본',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    desc: '핵심 외울말씀 및 기본 개념',
  },
  medium: {
    label: '표준',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    desc: '실제 시험 수준의 변형 문항',
  },
  killer: {
    label: '킬러',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    desc: '오답 함정·세부 본문 고난도',
  },
};

export const EXAM_DIFFICULTY_PRESETS = [
  {
    id: 'standard',
    label: '실전 표준',
    shortDesc: '기본·표준·킬러를 실제 시험 비율로 고르게 출제',
  },
  {
    id: 'hard',
    label: '고난도 (킬러 강화)',
    shortDesc: '표준과 킬러 문항 중심으로 실력을 다지는 모드',
  },
  {
    id: 'killer',
    label: '킬러 집중 도전',
    shortDesc: '오답 함정·세부 본문 킬러 문항을 최우선 출제',
  },
];

export function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 한 문항의 ①②③④ 보기 순서를 랜덤 셔플하고 정답 인덱스를 재계산
 */
export function shuffleQuestionChoices(question) {
  const indexed = question.choices.map((text, idx) => ({
    text,
    isAnswer: idx === question.answerIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newAnswerIndex = shuffled.findIndex((item) => item.isAnswer);

  return {
    ...question,
    choices: shuffled.map((item) => item.text),
    answerIndex: newAnswerIndex,
  };
}

/**
 * 단원 편중 없이 라운드 로빈으로 targetCount개 추출
 */
function pickBalancedByUnit(pool, targetCount) {
  if (pool.length <= targetCount) {
    return shuffleArray(pool);
  }

  const byUnit = new Map();
  for (const q of shuffleArray(pool)) {
    const key = q.unit || q.category || '기타';
    if (!byUnit.has(key)) byUnit.set(key, []);
    byUnit.get(key).push(q);
  }

  const unitKeys = shuffleArray(Array.from(byUnit.keys()));
  const picked = [];
  let round = 0;

  while (picked.length < targetCount) {
    let addedInRound = false;
    for (const key of unitKeys) {
      const bucket = byUnit.get(key);
      if (bucket && bucket.length > round) {
        picked.push(bucket[round]);
        addedInRound = true;
        if (picked.length >= targetCount) break;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return picked;
}

/**
 * 난이도 프리셋에 따라 풀에서 우선순위를 두고 targetCount개 추출
 */
function pickWithDifficulty(pool, targetCount, difficultyPreset) {
  if (targetCount <= 0 || pool.length === 0) return [];
  if (pool.length <= targetCount) return shuffleArray(pool);

  const easy = pool.filter((q) => q.difficulty === 'easy');
  const medium = pool.filter((q) => q.difficulty === 'medium' || !q.difficulty);
  const killer = pool.filter((q) => q.difficulty === 'killer');

  let desiredKiller = 0;
  let desiredMedium = 0;
  let desiredEasy = 0;

  if (difficultyPreset === 'killer') {
    desiredKiller = targetCount;
  } else if (difficultyPreset === 'hard') {
    desiredKiller = Math.round(targetCount * 0.55);
    desiredMedium = targetCount - desiredKiller;
  } else {
    // 실전 표준: 기본 25% / 표준 50% / 킬러 25%
    desiredKiller = Math.round(targetCount * 0.25);
    desiredEasy = Math.round(targetCount * 0.25);
    desiredMedium = targetCount - desiredKiller - desiredEasy;
  }

  const picked = [];
  const usedIds = new Set();

  const takeFrom = (src, count) => {
    const avail = src.filter((q) => !usedIds.has(q.id));
    const chosen = pickBalancedByUnit(avail, count);
    for (const q of chosen) {
      usedIds.add(q.id);
      picked.push(q);
    }
  };

  if (difficultyPreset === 'killer') {
    takeFrom(killer, desiredKiller);
    if (picked.length < targetCount) takeFrom(medium, targetCount - picked.length);
    if (picked.length < targetCount) takeFrom(easy, targetCount - picked.length);
  } else if (difficultyPreset === 'hard') {
    takeFrom(killer, desiredKiller);
    takeFrom(medium, desiredMedium);
    if (picked.length < targetCount) takeFrom(killer, targetCount - picked.length);
    if (picked.length < targetCount) takeFrom(easy, targetCount - picked.length);
  } else {
    takeFrom(killer, desiredKiller);
    takeFrom(medium, desiredMedium);
    takeFrom(easy, desiredEasy);
    if (picked.length < targetCount) {
      const rest = pool.filter((q) => !usedIds.has(q.id));
      takeFrom(rest, targetCount - picked.length);
    }
  }

  return picked;
}

/**
 * 실전 모의고사 문항 생성 (기본 50문항, 예상문제 변형 80% : 예상문제 외 20% 강제)
 * - 문제 은행이 50문항 미만일 경우 80:20 비율을 유지하며 최대 문항 수로 자동 조정
 */
export function generateMockExam(allQuestions, { totalCount = 50, difficultyPreset = 'standard' } = {}) {
  const modifiedPool = allQuestions.filter((q) => q.origin === 'modified');
  const outsidePool = allQuestions.filter((q) => q.origin === 'outside');

  // 80:20 비율 유지 가능한 최대 세트 크기 계산 (4:1 단위)
  const maxUnitsFromModified = Math.floor(modifiedPool.length / 4);
  const maxUnitsFromOutside = outsidePool.length;
  const maxPossibleSets = Math.min(maxUnitsFromModified, maxUnitsFromOutside);
  const targetSets = Math.min(Math.floor(totalCount / 5), maxPossibleSets);

  let targetModified = targetSets * 4;
  let targetOutside = targetSets * 1;

  // 만약 한쪽이 극단적으로 적어 targetSets가 0이면 가능한 전체 사용
  if (targetModified + targetOutside === 0) {
    targetModified = Math.min(modifiedPool.length, Math.round(totalCount * 0.8));
    targetOutside = Math.min(outsidePool.length, totalCount - targetModified);
  }

  const pickedModified = pickWithDifficulty(modifiedPool, targetModified, difficultyPreset);
  const pickedOutside = pickWithDifficulty(outsidePool, targetOutside, difficultyPreset);

  const combined = shuffleArray([...pickedModified, ...pickedOutside]).map(shuffleQuestionChoices);

  return {
    questions: combined,
    meta: {
      total: combined.length,
      modifiedCount: pickedModified.length,
      outsideCount: pickedOutside.length,
      difficultyPreset,
    },
  };
}

/**
 * 연습 모드 필터링 및 보기 셔플
 */
export function buildPracticeSet(
  allQuestions,
  {
    category = '전체',
    selectedUnits = [],
    originFilter = 'all', // all | modified | outside | memory
    difficultyFilter = 'all', // all | easy | medium | killer
    shuffleOrder = true,
  } = {}
) {
  let list = [...allQuestions];

  if (category !== '전체') {
    list = list.filter((q) => q.category === category);
  }

  if (selectedUnits.length > 0) {
    const unitSet = new Set(selectedUnits);
    list = list.filter((q) => unitSet.has(q.unit));
  }

  if (originFilter === 'modified') {
    list = list.filter((q) => q.origin === 'modified');
  } else if (originFilter === 'outside') {
    list = list.filter((q) => q.origin === 'outside');
  } else if (originFilter === 'memory') {
    list = list.filter((q) => q.sourceType === '외울말씀');
  }

  if (difficultyFilter !== 'all') {
    list = list.filter((q) => q.difficulty === difficultyFilter);
  }

  const ordered = shuffleOrder ? shuffleArray(list) : list;
  return ordered.map(shuffleQuestionChoices);
}
