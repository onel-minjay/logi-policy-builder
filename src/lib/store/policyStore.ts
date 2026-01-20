import { writable, derived } from 'svelte/store';
import { checkWeightContinuity } from '$lib/utils/validator';
import type { WeightBracket, ShippingState, MergedPolicy, ShippingMode } from '$lib/types';

// 운송 수단별 인터페이스
interface GroupedBrackets {
    mode: ShippingMode;
    items: WeightBracket[];
}

// 초기 데이터 (테스트용)
const initialBrackets: WeightBracket[] = [
    { id: '1', label: 'Small-A', minWeight: 0, maxWeight: 5, mode: 'AIR', isMerged: false, isSoftDeleted: false, isMaxInGroup: false },
    { id: '2', label: 'Small-B', minWeight: 5, maxWeight: 10, mode: 'AIR', isMerged: false, isSoftDeleted: false, isMaxInGroup: true},
    { id: '3', label: 'Ocean-A', minWeight: 0, maxWeight: 20, mode: 'SEA', isMerged: false, isSoftDeleted: false, isMaxInGroup: false},
    { id: '4', label: 'Ocean-B', minWeight: 20, maxWeight: 50, mode: 'SEA', isMerged: false, isSoftDeleted: false, isMaxInGroup: true},
];

// 기본 스토어 생성
function createPolicyStore() {
    const { subscribe, set, update } = writable<ShippingState>({
        brackets: initialBrackets,
        mergedPolicies: [],
        selectedBracketIds: [],
        selectedGroupIds: [] // 그룹 간 통합을 위한 추가 상태
    });

    return {
        subscribe,

        // 구간 추가 (Add)
        addBracket: (newBracket: Omit<WeightBracket, 'id' | 'isMerged' | 'isSoftDeleted'>) => update(state => {
            const bracket: WeightBracket = {
                ...newBracket,
                id: crypto.randomUUID(),
                isMerged: false,
                isSoftDeleted: false
            };
            return { ...state, brackets: [...state.brackets, bracket] };
        }),

        // 소프트 삭제 및 복구 (Soft Delete & Undo)
        toggleSoftDelete: (id: string) => update(state => {
            const updatedBrackets = state.brackets.map(b =>
                b.id === id ? { ...b, isSoftDeleted: !b.isSoftDeleted, isMerged: false, parentGroupId: undefined } : b
            );
            // 삭제 시 기존 통합 목록에서도 제거 로직 필요
            return { ...state, brackets: updatedBrackets };
        }),

        // 구간 통합 (Merge) 로직
        // 병합 실행 시 최대 무게 구간을 찾아 활성화 상태를 유지하는 로직
        mergeSelected: (name: string) => update(state => {
            const selectedBrackets = state.brackets.filter(b => state.selectedBracketIds.includes(b.id));

            // 선택된 구간 중 가장 큰 maxWeight 값 탐색
            const maxWeightValue = Math.max(...selectedBrackets.map(b => b.maxWeight));

            // 해당 값을 가진 브라켓의 ID 식별
            const maxBracketId = selectedBrackets.find(b => b.maxWeight === maxWeightValue)?.id;
            const groupId = crypto.randomUUID();

            const updatedBrackets = state.brackets.map(b => {
                if (state.selectedBracketIds.includes(b.id)) {
                    return {
                        ...b,
                        isMerged: true,
                        parentGroupId: groupId,
                        // 최대 무게 구간은 UI에서 조작 가능하도록 별도 표시
                        isMaxInGroup: b.id === maxBracketId
                    };
                }
                return b;
            });

            const newPolicy: MergedPolicy = {
                id: groupId,
                name,
                combinedBrackets: [...state.selectedBracketIds],
                totalPrice: 0,
                isActive: true
            };

            return { ...state, brackets: updatedBrackets, mergedPolicies: [...state.mergedPolicies, newPolicy], selectedBracketIds: [] };
        }),

        // 기존 그룹에 새 요소 추가 (Append to Merge)
        appendToMerge: (groupId: string, bracketIds: string[]) => update(state => {
            const updatedBrackets = state.brackets.map(b =>
                bracketIds.includes(b.id) ? { ...b, isMerged: true, parentGroupId: groupId } : b
            );

            const updatedPolicies = state.mergedPolicies.map(p =>
                p.id === groupId ? { ...p, combinedBrackets: [...p.combinedBrackets, ...bracketIds] } : p
            );

            return { ...state, brackets: updatedBrackets, mergedPolicies: updatedPolicies, selectedBracketIds: [] };
        }),

        // 통합 그룹끼리 재통합 (Merge Groups)
        mergeGroups: (groupIds: string[], newName: string) => update(state => {
            const newGroupId = crypto.randomUUID();
            const targetPolicies = state.mergedPolicies.filter(p => groupIds.includes(p.id));

            // 모든 하위 브라켓 ID 수집
            const allBracketIds = targetPolicies.flatMap(p => p.combinedBrackets);

            const updatedBrackets = state.brackets.map(b =>
                allBracketIds.includes(b.id) ? { ...b, parentGroupId: newGroupId } : b
            );

            const newMergedPolicy: MergedPolicy = {
                id: newGroupId,
                name: newName,
                combinedBrackets: allBracketIds,
                totalPrice: 0,
                isActive: true
            };

            // 기존 그룹들 제거하고 새 그룹 추가
            const remainingPolicies = state.mergedPolicies.filter(p => !groupIds.includes(p.id));

            return { ...state, brackets: updatedBrackets, mergedPolicies: [...remainingPolicies, newMergedPolicy] };
        }),

        unmerge: (groupId: string) => update(state => {
            const updatedBrackets = state.brackets.map(b =>
                b.parentGroupId === groupId ? { ...b, isMerged: false, parentGroupId: undefined } : b
            );
            return { ...state, brackets: updatedBrackets, mergedPolicies: state.mergedPolicies.filter(p => p.id !== groupId) };
        }),

        toggleSelect: (id: string) => update(state => ({
            ...state,
            selectedBracketIds: state.selectedBracketIds.includes(id)
                ? state.selectedBracketIds.filter(i => i !== id)
                : [...state.selectedBracketIds, id]
        })),

        reset: () => set({ brackets: initialBrackets, mergedPolicies: [], selectedBracketIds: [], selectedGroupIds: [] })
    };
}

export const policyStore = createPolicyStore();

export const groupedBrackets = derived(policyStore, ($state) => {
    const modes: ShippingMode[] = ['AIR', 'SEA'];

    return modes.map(mode => {
        // 해당 모드에 맞는 브라켓만 필터링
        const filtered = $state.brackets.filter(b => b.mode === mode);

        // 그 안에서 최소 무게(minWeight) 순으로 정렬
        const sorted = filtered.sort((a, b) => a.minWeight - b.minWeight);

        return {
            mode,
            items: sorted
        };
    });
});

export const mergeStatus = derived(policyStore, ($state) => {
    const selectedItems = $state.brackets.filter(b => $state.selectedBracketIds.includes(b.id));

    if (selectedItems.length === 0) return { canMerge: false, message: '구간을 선택해주세요.' };

    // 기존 조건: 동일 운송 수단 체크
    const firstMode = selectedItems[0].mode;
    const isSameMode = selectedItems.every(b => b.mode === firstMode);
    if (!isSameMode) return { canMerge: false, message: '운송 수단이 다르면 합칠 수 없습니다.' };

    // 신규 조건: 무게 연속성 체크 (0~5와 10~15 사이의 5~10 누락 방지)
    const isContiguous = checkWeightContinuity(selectedItems);
    if (!isContiguous) {
        return {
            canMerge: false,
            message: '무게 구간이 연속되지 않습니다. 누락된 중간 구간을 포함해주세요.'
        };
    }

    if (selectedItems.length < 2) return { canMerge: false, message: '최소 2개 이상의 구간을 선택하세요.' };

    return { canMerge: true, message: '통합 가능한 구간입니다.' };
});
