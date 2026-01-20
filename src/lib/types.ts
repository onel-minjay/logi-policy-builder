// 기본 타입 정의 (성별 -> 운송 수단)
export type ShippingMode = 'AIR' | 'SEA'; // 항공 vs 해상

// 개별 무게 구간(체급) 인터페이스
export interface WeightBracket {
    id: string;               // 고유 ID
    label: string;            // 구간 명칭 (예: "소형 A", "중형 B")
    minWeight: number;        // 최소 무게
    maxWeight: number;        // 최대 무게
    mode: ShippingMode;       // 운송 수단 (제약 조건의 핵심)
    isMerged: boolean;        // 합쳐진 상태인지 여부
    isSoftDeleted: boolean;   // 삭제 취소를 위한 상태 값
    isMaxInGroup: boolean;    // 그룹 내 최대 무게 여부를 판별하는 필드
    parentGroupId?: string;   // 합쳐졌을 때 속한 그룹 ID
}

// 합쳐진 정책 그룹 인터페이스
export interface MergedPolicy {
    id: string;
    name: string;             // 합쳐진 정책 이름
    combinedBrackets: string[]; // 합쳐진 구간들의 ID 배열
    totalPrice: number;       // 합쳐진 후 적용될 통합 운임
    isActive: boolean;        // 정책 활성화 여부
}

// 스토어에서 관리할 전체 상태 타입
export interface ShippingState {
    brackets: WeightBracket[];
    mergedPolicies: MergedPolicy[];
    selectedBracketIds: string[]; // 현재 운영자가 선택 중인 아이템들
    selectedGroupIds: string[] // 그룹 간 통합을 위한 추가 상태
}