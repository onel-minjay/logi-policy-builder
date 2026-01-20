<script lang="ts">
    import { policyStore, mergeStatus } from '$lib/store/policyStore';
    import { slide } from 'svelte/transition';

    // 스토어 상태 구독 ($ 기호로 반응성 확보)
    $: selectedCount = $policyStore.selectedBracketIds.length;
    $: mergedPolicies = $policyStore.mergedPolicies;
    $: canMerge = $mergeStatus.canMerge;
    $: statusMessage = $mergeStatus.message;

    let selectedGroupIds: string[] = []; // 6번: 통합할 그룹 ID들
    let newPolicyName = '';
    let groupMergeName = '';

    // 기본 통합 실행 (새로운 그룹 생성)
    function handleMerge() {
        if (!canMerge) return;
        const name = newPolicyName.trim() || `${new Date().toLocaleDateString()} 통합 정책`;
        policyStore.mergeSelected(name);
        newPolicyName = '';
    }

    // 4번: 기존 통합 목록에 선택된 일반 요소를 추가
    function handleAppendToGroup(groupId: string) {
        if (selectedCount === 0) return alert('추가할 구간을 먼저 선택해주세요.');
        policyStore.appendToMerge(groupId, $policyStore.selectedBracketIds);
    }

    // 6번: 그룹 간 통합 ((A+B) + (C+D))
    function handleGroupMerge() {
        if (selectedGroupIds.length >= 2) {
            const name = groupMergeName.trim() || "상위 통합 정책";
            policyStore.mergeGroups(selectedGroupIds, name);
            selectedGroupIds = [];
            groupMergeName = '';
        }
    }

    function handleReset() {
        if (confirm('모든 설정을 초기화하시겠습니까?')) {
            policyStore.reset();
            selectedGroupIds = [];
        }
    }
</script>

<div class="group-editor card">
    <h4>🔗 통합 정책 리스트</h4>
    <p class="subtitle">기존 그룹을 선택해 재통합하거나, 선택된 구간을 그룹에 추가하세요.</p>

    {#each mergedPolicies as policy (policy.id)}
        <div class="policy-group-item">
            <div class="group-info">
                <input type="checkbox" bind:group={selectedGroupIds} value={policy.id} />
                <span class="group-name">{policy.name}</span>
                <span class="count-badge">{policy.combinedBrackets.length}개</span>
            </div>

            <div class="group-actions">
                <button
                        class="btn-append"
                        on:click={() => handleAppendToGroup(policy.id)}
                        disabled={selectedCount === 0}
                        title="선택된 구간을 이 그룹에 추가"
                >
                    ➕ 추가
                </button>
                <button class="btn-cancel" on:click={() => policyStore.unmerge(policy.id)}>취소</button>
            </div>
        </div>
    {:else}
        <div class="empty-msg">생성된 통합 정책이 없습니다.</div>
    {/each}

    {#if selectedGroupIds.length >= 2}
        <div class="merge-action-box" transition:slide>
            <input bind:value={groupMergeName} placeholder="그룹 통합 명칭 (예: 상위 정책)" />
            <button class="btn-group-merge" on:click={handleGroupMerge}>
                선택한 {selectedGroupIds.length}개 그룹 합치기
            </button>
        </div>
    {/if}
</div>

<div class="policy-editor card">
    <div class="editor-header">
        <h4>📦 신규 정책 구성</h4>
        <button class="btn-reset" on:click={handleReset}>전체 초기화</button>
    </div>

    <div class="selection-summary">
        <p>현재 <strong>{selectedCount}</strong>개의 구간이 선택되었습니다.</p>
    </div>

    <div class="input-group">
        <input
                type="text"
                bind:value={newPolicyName}
                placeholder="통합 정책 명칭 입력"
                disabled={selectedCount === 0}
        />
        <button
                class="btn-merge"
                disabled={!canMerge}
                on:click={handleMerge}
        >
            신규 통합 실행
        </button>
    </div>

    {#if selectedCount > 0}
        <div
                class="message-box"
                class:success={canMerge}
                class:error={!canMerge}
                transition:slide
        >
            <span class="icon">{canMerge ? '✅' : '⚠️'}</span>
            {statusMessage}
        </div>
    {/if}
</div>

<style>
    .card {
        background: white;
        padding: 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        border: 1px solid #f1f5f9;
        margin-bottom: 1.5rem;
    }

    h4 { margin: 0 0 0 0; color: #1e293b; }
    .subtitle { font-size: 0.8rem; color: #64748b; margin-bottom: 1rem; }

    .policy-group-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        border-bottom: 1px solid #f1f5f9;
    }

    .group-info { display: flex; align-items: center; gap: 0.75rem; }
    .group-name { font-weight: 600; font-size: 0.9rem; }
    .count-badge { font-size: 0.75rem; background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }

    .group-actions { display: flex; gap: 0.5rem; }

    .btn-append {
        font-size: 0.75rem;
        background: #f0fdf4;
        color: #166534;
        border: 1px solid #bbf7d0;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
    }
    .btn-append:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-cancel {
        font-size: 0.75rem;
        background: none;
        border: none;
        color: #94a3b8;
        cursor: pointer;
        text-decoration: underline;
    }

    .merge-action-box {
        margin-top: 1rem;
        padding: 1rem;
        background: #f8fafc;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .btn-group-merge {
        background: #0f172a;
        color: white;
        border: none;
        padding: 0.5rem;
        border-radius: 6px;
        font-weight: 600;
        cursor: pointer;
    }

    /* 기존 policy-editor 스타일 유지 */
    .editor-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .btn-reset { font-size: 0.75rem; color: #ef4444; background: none; border: none; cursor: pointer; text-decoration: underline; }
    .input-group { display: flex; gap: 0.5rem; }
    input { flex: 1; padding: 0.2rem 1rem; border: 1px solid #cbd5e1; border-radius: 6px; }
    .btn-merge { width: 50%; padding: 0.2rem 1.25rem; background: #2563eb; color: white; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; }
    .btn-merge:disabled { background: #94a3b8; cursor: not-allowed; }
    .message-box { margin-top: 1rem; padding: 0.75rem; border-radius: 6px; display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; }
    .message-box.success { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
    .message-box.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
</style>