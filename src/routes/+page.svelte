<script lang="ts">
    import { flip } from 'svelte/animate';
    import { slide } from 'svelte/transition';
    import { policyStore } from '$lib/store/policyStore';
    import { groupedBrackets } from '$lib/store/policyStore';
    import PolicyEditor from '$lib/components/PolicyEditor.svelte';
    import BracketItem from '$lib/components/BracketItem.svelte';
    import AddBracketForm from '$lib/components/AddBracketForm.svelte';

    // 스토어 상태 구독 ($ 기호를 사용하여 자동 구독 및 해제)
    $: brackets = $policyStore.brackets;
    $: mergedPolicies = $policyStore.mergedPolicies;

    // 전체 구간: 삭제되지 않은 모든 브라켓 (항공 + 해상)
    $: totalValidBrackets = $policyStore.brackets.filter(b => !b.isSoftDeleted).length;

    // 활성 구간: 삭제되지 않았고 + 아직 통합되지 않은 구간
    $: activeBracketsCount = $policyStore.brackets.filter(b => !b.isSoftDeleted && !b.isMerged).length;

    // 통합 정책: 생성된 통합 그룹의 개수
    $: mergedPoliciesCount = $policyStore.mergedPolicies.length;

    // 삭제 대기 중인 구간 개수 (운영자에게 번복 기회를 알림)
    $: deletedCount = $policyStore.brackets.filter(b => b.isSoftDeleted).length;
</script>

<svelte:head>
    <title>LogiConfig Pro | 배송 정책 빌더</title>
</svelte:head>

<div class="dashboard-container">
    <header class="main-header">
        <div class="logo">
            <span class="icon">🚚</span>
            <h1>LogiConfig <span class="version">v1.0</span></h1>
        </div>
        <div class="user-info">
<!--            <span>관리자 모드</span>-->
        </div>
    </header>

    <main class="content-grid">
        <aside class="sidebar">
            <AddBracketForm />

            <PolicyEditor />

            <div class="summary-card">
                <h4>📊 정책 현황 요약</h4>
                <ul>
                    <li>
                        <span>전체 가용 구간</span>
                        <strong>{totalValidBrackets}개</strong>
                    </li>
                    <li>
                        <span>미통합 활성 구간</span>
                        <strong class="text-blue">{activeBracketsCount}개</strong>
                    </li>
                    <li>
                        <span>수립된 통합 정책</span>
                        <strong>{mergedPoliciesCount}건</strong>
                    </li>

                    {#if deletedCount > 0}
                        <li class="deleted-info" transition:slide>
                            <span>삭제 대기(복구 가능)</span>
                            <strong class="text-red">{deletedCount}개</strong>
                        </li>
                    {/if}
                </ul>
            </div>
        </aside>

        <section class="main-stage">
            <div class="section-title">
                <h2>운송 무게 구간 목록</h2>
                <p>통합할 구간을 선택하여 새로운 배송 정책을 수립하세요.</p>
            </div>

            {#each $groupedBrackets as group}
            <section class="mode-section">
                <div class="section-header">
                    <h2>{group.mode === 'AIR' ? '✈️ 항공 운송 구간' : '🚢 해상 운송 구간'}</h2>
                    <span class="count-badge">{group.items.length}개 구간</span>
                </div>

                <div class="bracket-list">
                    {#each group.items as bracket (bracket.id)}
                        <div animate:flip={{ duration: 400 }}>
                            <BracketItem {bracket} />
                        </div>
                    {:else}
                        <div class="empty-msg">해당 운송 수단에 등록된 구간이 없습니다.</div>
                    {/each}
                </div>
            </section>
            {/each}
        </section>
    </main>
</div>

<style>
    :global(body) {
        background-color: #f1f5f9;
        margin: 0;
        font-family: 'Pretendard', sans-serif;
    }

    .dashboard-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 2rem;
    }

    .main-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2.5rem;
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .logo h1 {
        margin: 0;
        font-size: 1.5rem;
        color: #0f172a;
        font-weight: 800;
    }

    .version {
        font-size: 0.75rem;
        background: #e2e8f0;
        padding: 2px 6px;
        border-radius: 4px;
        vertical-align: middle;
    }

    .content-grid {
        display: grid;
        grid-template-columns: 350px 1fr;
        gap: 2rem;
        align-items: start;
    }

    .sidebar {
        position: sticky;
        top: 2rem;
    }

    .summary-card {
        background: white;
        padding: 1.25rem;
        border-radius: 12px;
        border: 1px solid #e2e8f0;
        margin-top: 1rem;
    }

    .summary-card h4 {
        margin: 0 0 1rem 0;
        font-size: 0.9rem;
        color: #64748b;
    }

    .summary-card ul {
        list-style: none;
        padding: 0;
        margin: 0;
    }

    .summary-card li {
        display: flex;
        justify-content: space-between;
        font-size: 0.875rem;
        margin-bottom: 0.5rem;
        color: #1e293b;
    }

    .section-title {
        margin-bottom: 1.5rem;
    }

    .section-title h2 {
        margin: 0;
        font-size: 1.25rem;
        color: #1e293b;
    }

    .section-title p {
        margin: 0.25rem 0 0 0;
        color: #64748b;
        font-size: 0.875rem;
    }

    .mode-section {
        margin-bottom: 3rem;
        padding: 1.5rem;
        background: #f8fafc;
        border-radius: 16px;
        border: 1px solid #e2e8f0;
    }

    .section-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
        border-bottom: 2px solid #cbd5e1;
        padding-bottom: 0.5rem;
    }

    .section-header h2 {
        font-size: 1.25rem;
        color: #1e293b;
        margin: 0;
    }

    .count-badge {
        font-size: 0.75rem;
        background: #64748b;
        color: white;
        padding: 2px 8px;
        border-radius: 999px;
    }

    .bracket-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .empty-msg {
        padding: 2rem;
        text-align: center;
        color: #94a3b8;
        background: white;
        border-radius: 8px;
        border: 1px dashed #cbd5e1;
    }

    /* 반응형 처리 */
    @media (max-width: 1024px) {
        .content-grid {
            grid-template-columns: 1fr;
        }
        .sidebar {
            position: static;
        }
    }
</style>