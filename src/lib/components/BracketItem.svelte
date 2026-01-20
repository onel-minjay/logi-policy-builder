<script lang="ts">
    import { policyStore } from '$lib/store/policyStore';
    import type { WeightBracket } from '$lib/types';
    import { fade } from 'svelte/transition';

    export let bracket: WeightBracket;

    // 병합되었더라도 그룹 내 최대 무게 구간이라면 비활성화하지 않음
    $: isDisabled = bracket.isMerged && !bracket.isMaxInGroup;
    $: isSelected = $policyStore.selectedBracketIds.includes(bracket.id);

    function handleToggle() {
        if (isDisabled || bracket.isSoftDeleted) return;
        policyStore.toggleSelect(bracket.id);
    }

    function handleSoftDelete() {
        policyStore.toggleSoftDelete(bracket.id);
    }
</script>

<div
        class="bracket-card"
        class:selected={isSelected}
        class:merged={bracket.isMerged}
        class:is-max={bracket.isMaxInGroup}
        class:disabled={isDisabled}
        transition:fade={{ duration: 200 }}
>
    <div class="checkbox-area">
        <input
                type="checkbox"
                checked={isSelected}
                disabled={isDisabled}
                on:change={handleToggle}
        />
    </div>

    <div class="info-area" on:click={handleToggle} role="button" tabindex="1">
        <div class="header">
            <span class="label">{bracket.label}</span>
            <p class="mode-badge" >
                <!--{bracket.mode === 'AIR' ? '✈️ 항공' : '🚢 해상'}-->
                {#if bracket.isSoftDeleted}
                    <span class="delete-badge">삭제</span>
                {/if}
            </p>
        </div>

        <div class="weight-range">
            <strong>{bracket.minWeight}kg</strong> ~ <strong>{bracket.maxWeight}kg</strong>
        </div>

<!--        {#if bracket.isMerged}-->
<!--            <div class="status-text">통합 완료 (그룹: {bracket.parentGroupId?.slice(0, 8)})</div>-->
<!--        {/if}-->
    </div>

    <div class="action-area">

        {#if bracket.isSoftDeleted}
            <button class="btn-restore" on:click={handleSoftDelete}>복구</button>
        {:else}
            <button class="btn-delete" on:click|stopPropagation={handleSoftDelete} title="삭제">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
        {/if}
    </div>
</div>

<style>
    p {
        margin: 0;
    }

    .bracket-card {
        display: flex;
        align-items: center;
        padding: 1rem;
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        transition: all 0.2s ease;
        cursor: pointer;
        gap: 1rem;
    }

    /* 선택되었을 때의 스타일 */
    .bracket-card.selected {
        border-color: #3b82f6;
        background-color: #eff6ff;
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
    }

    /* 이미 통합된 항목 스타일 */
    .bracket-card.merged {
        background-color: #f8fafc;
        opacity: 0.6;
        cursor: not-allowed;
        border-style: dashed;
    }

    .checkbox-area {
        display: flex;
        align-items: center;
    }

    .info-area {
        flex: 1;
    }

    .header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.25rem;
    }

    .label {
        font-weight: 600;
        font-size: 1rem;
        color: #1e293b;
    }

    .mode-badge {
        font-size: 0.75rem;
        padding: 2px 8px;
        border-radius: 999px;
        font-weight: 500;
    }

    .weight-range {
        font-size: 0.875rem;
        color: #64748b;
    }

    .btn-delete {
        padding: 0.5rem;
        color: #94a3b8;
        border: none;
        background: transparent;
        cursor: pointer;
        border-radius: 4px;
        transition: all 0.2s;
    }

    .btn-delete:hover {
        color: #ef4444;
        background: #fee2e2;
    }

    .delete-badge {
        font-size: 0.7rem;
        color: #ef4444;
        background: #fee2e2;
        padding: 2px 6px;
        border-radius: 4px;
    }

    .btn-restore {
        font-size: 0.8rem;
        color: #3b82f6;
        border: 1px solid #3b82f6;
        background: white;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
    }

    .bracket-card.disabled {
        opacity: 0.5;
        cursor: not-allowed;
        pointer-events: none;
    }

    .bracket-card.merged.is-max {
        border: 2px solid #3b82f6;
        background-color: #ffffff;
        opacity: 1;
    }
</style>