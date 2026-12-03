<x-dynamic-component :component="$getFieldWrapperView()" :field="$field">
    <div
        x-data="{
            state: $wire.$entangle('{{ $getStatePath() }}'),
            get list() {
                return Array.isArray(this.state) ? this.state : [];
            },
            moveLeft(idx) {
                if (idx <= 0) return;
                const copy = [...this.list];
                const tmp = copy[idx - 1];
                copy[idx - 1] = copy[idx];
                copy[idx] = tmp;
                this.state = copy;
            },
            moveRight(idx) {
                if (idx >= this.list.length - 1) return;
                const copy = [...this.list];
                const tmp = copy[idx + 1];
                copy[idx + 1] = copy[idx];
                copy[idx] = tmp;
                this.state = copy;
            },
            removeItem(idx) {
                this.state = this.list.filter((_, i) => i !== idx);
            }
        }"
        style="width: 100%;"
    >
        {{-- Empty State --}}
        <template x-if="list.length === 0">
            <div style="padding: 2.25rem 1.25rem; text-align: center; border-radius: 14px; border: 1.5px dashed #D4D4D8; background: rgba(248, 247, 245, 0.5); color: #71717A; font-size: 13px; line-height: 1.6;">
                No gallery photos added yet. Click <strong>"Select / Upload Gallery Photos (Multi-Select)"</strong> above to pick multiple images at once from your Media Library or upload from your device.
            </div>
        </template>

        {{-- Gallery Preview Grid --}}
        <div
            x-show="list.length > 0"
            style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.85rem;"
        >
            <template x-for="(url, idx) in list" :key="url + '-' + idx">
                <div style="position: relative; display: flex; flex-direction: column; gap: 0.45rem; padding: 8px; border-radius: 14px; border: 1px solid #E5E3E0; background: #FFFFFF; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    {{-- Order Badge --}}
                    <span
                        x-text="'#' + (idx + 1)"
                        style="position: absolute; top: 14px; left: 14px; z-index: 10; padding: 2px 8px; border-radius: 9999px; background: rgba(28, 28, 28, 0.82); color: #FFFFFF; font-size: 10.5px; font-weight: 800;"
                    ></span>

                    {{-- Thumbnail --}}
                    <div style="width: 100%; height: 115px; border-radius: 10px; overflow: hidden; background: #F4F3F1;">
                        <img
                            :src="url"
                            alt="Gallery Photo"
                            style="width: 100%; height: 100%; object-fit: cover; display: block;"
                        />
                    </div>

                    {{-- Action Controls --}}
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                        <div style="display: flex; align-items: center; gap: 4px;">
                            <button
                                type="button"
                                x-on:click="moveLeft(idx)"
                                x-bind:disabled="idx === 0"
                                title="Move Left"
                                style="width: 28px; height: 28px; border-radius: 8px; border: 1px solid #E5E3E0; background: #F8F7F5; color: #1C1C1C; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;"
                                x-bind:style="idx === 0 ? 'opacity: 0.35; cursor: not-allowed;' : ''"
                            >
                                &larr;
                            </button>
                            <button
                                type="button"
                                x-on:click="moveRight(idx)"
                                x-bind:disabled="idx === list.length - 1"
                                title="Move Right"
                                style="width: 28px; height: 28px; border-radius: 8px; border: 1px solid #E5E3E0; background: #F8F7F5; color: #1C1C1C; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;"
                                x-bind:style="idx === list.length - 1 ? 'opacity: 0.35; cursor: not-allowed;' : ''"
                            >
                                &rarr;
                            </button>
                        </div>

                        <button
                            type="button"
                            x-on:click="removeItem(idx)"
                            title="Remove Photo"
                            style="width: 28px; height: 28px; border-radius: 8px; border: 1px solid rgba(209, 1, 1, 0.25); background: #FFF1F1; color: #D10101; font-size: 14px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;"
                        >
                            &times;
                        </button>
                    </div>
                </div>
            </template>
        </div>
    </div>
</x-dynamic-component>
