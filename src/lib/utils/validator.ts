import type { WeightBracket } from '$lib/types';

/**
 * 선택된 구간들이 무게순으로 빈틈없이 이어져 있는지 확인하는 함수
 */
export const checkWeightContinuity = (selectedBrackets: WeightBracket[]): boolean => {
    if (selectedBrackets.length < 2) return true;

    // 최소 무게 순으로 정렬 (0~5, 5~10, 10~15...)
    const sorted = [...selectedBrackets].sort((a, b) => a.minWeight - b.minWeight);

    // 루프를 돌며 연속성 확인
    for (let i = 0; i < sorted.length - 1; i++) {
        const currentMax = sorted[i].maxWeight;
        const nextMin = sorted[i + 1].minWeight;

        // 앞 구간의 끝과 뒷 구간의 시작이 맞지 않으면 연속성 파괴
        if (currentMax !== nextMin) {
            return false;
        }
    }

    return true;
};