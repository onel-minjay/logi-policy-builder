<script lang="ts">
    import { policyStore } from '$lib/store/policyStore';
    import type { ShippingMode } from '$lib/types';

    // 입력 필드 초기값 설정
    let label = '';
    let minWeight = 0;
    let maxWeight = 0;
    let mode: ShippingMode = 'AIR';
    let isMaxInGroup = false;

    $: isOpen = false

    function handleSubmit() {
        // 간단한 유효성 검사
        if (!label.trim()) return alert('구간 명칭을 입력해주세요.');
        if (minWeight >= maxWeight) return alert('최대 무게는 최소 무게보다 커야 합니다.');

        // 스토어의 addBracket 함수 호출
        policyStore.addBracket({
            label,
            minWeight,
            maxWeight,
            mode,
            isMaxInGroup
        });

        // 입력 필드 초기화
        label = '';
        minWeight = 0;
        maxWeight = 0;
    }
</script>

<div class="add-form card">
    <h4>➕ 새 무게 구간 추가</h4>
    {#if isOpen}
        <form on:submit|preventDefault={handleSubmit}>
            <div class="form-group">
                <label for="label">구간 명칭</label>
                <input id="label" type="text" bind:value={label} placeholder="예: 소형 항공 A" />
            </div>

            <div class="row">
                <div class="form-group">
                    <label for="min">최소 무게(kg)</label>
                    <input id="min" type="number" bind:value={minWeight} min="0" />
                </div>
                <div class="form-group">
                    <label for="max">최대 무게(kg)</label>
                    <input id="max" type="number" bind:value={maxWeight} min="0" />
                </div>
            </div>

            <div class="form-group">
                <p>구간 명칭</p>
                <div class="radio-group">
                    <label><input type="radio" bind:group={mode} value="AIR" /> ✈️ 항공</label>
                    <label><input type="radio" bind:group={mode} value="SEA" /> 🚢 해상</label>
                </div>
            </div>

            <button type="submit" class="btn-add">구간 추가하기</button>
        </form>
    {:else}
        <button class="btn-add" on:click={() => isOpen = true}>새 무게 구간 추가</button>
    {/if}
</div>

<style>
    * { box-sizing: border-box;}
    .add-form {
        background: white;
        padding: 1.5rem;
        border-radius: 12px;
        border: 1px solid #e2e8f0;
        margin-bottom: 1rem;
    }
    h4 { margin: 0 0 1rem 0; font-size: 1rem; color: #1e293b; }
    .form-group { margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.25rem; }
    label, p { font-size: 0.875rem; font-weight: 600; color: #64748b; margin: 0;}
    input { padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 6px;  }
    .radio-group { display: flex; gap: 1rem; margin-top: 0.25rem; }
    .btn-add {
        width: 100%;
        padding: 0.75rem;
        background: #0f172a;
        color: white;
        border: none;
        border-radius: 6px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s;
    }
    .btn-add:hover { background: #1e293b; }
</style>