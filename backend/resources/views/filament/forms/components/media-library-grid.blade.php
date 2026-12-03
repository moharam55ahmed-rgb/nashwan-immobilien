@php
    $allowDocuments = $allowDocuments ?? false;
    $multiple = $multiple ?? false;
    $query = \App\Models\MediaItem::latest();
    if (! $allowDocuments) {
        $query->where('mime_type', 'like', 'image/%');
    }
    $items = $query->get()->map(function ($item) {
        return [
            'id' => (string) $item->id,
            'title' => $item->title ?: $item->filename,
            'filename' => $item->filename,
            'url' => $item->url,
            'folder' => $item->folder ?: 'general',
            'is_image' => (bool) $item->is_image,
            'ext' => strtoupper(pathinfo($item->filename ?? '', PATHINFO_EXTENSION) ?: 'FILE'),
            'size' => $item->human_readable_size,
        ];
    })->values()->all();
@endphp

<x-dynamic-component :component="$getFieldWrapperView()" :field="$field">
    <div
        x-data="{
            state: $wire.$entangle('{{ $getStatePath() }}'),
            multiple: @js((bool) $multiple),
            search: '',
            folder: 'all',
            items: @js($items),
            isSelected(id) {
                const sid = String(id);
                if (this.multiple) {
                    return Array.isArray(this.state) && this.state.map(String).includes(sid);
                }
                return String(this.state ?? '') === sid;
            },
            selectionOrder(id) {
                if (!this.multiple || !Array.isArray(this.state)) return null;
                const idx = this.state.map(String).indexOf(String(id));
                return idx >= 0 ? idx + 1 : null;
            },
            toggleItem(id) {
                const sid = String(id);
                if (this.multiple) {
                    const arr = Array.isArray(this.state) ? this.state.map(String) : [];
                    if (arr.includes(sid)) {
                        this.state = arr.filter(x => x !== sid);
                    } else {
                        this.state = [...arr, sid];
                    }
                } else {
                    this.state = sid;
                }
            },
            get selectedCount() {
                if (this.multiple) {
                    return Array.isArray(this.state) ? this.state.length : 0;
                }
                return this.state ? 1 : 0;
            },
            get filtered() {
                const q = this.search.trim().toLowerCase();
                return this.items.filter(item => {
                    const matchFolder = this.folder === 'all' || item.folder === this.folder;
                    const matchQuery = !q
                        || (item.title && item.title.toLowerCase().includes(q))
                        || (item.filename && item.filename.toLowerCase().includes(q))
                        || (item.folder && item.folder.toLowerCase().includes(q));
                    return matchFolder && matchQuery;
                });
            }
        }"
        style="display: flex; flex-direction: column; gap: 0.85rem;"
    >
        {{-- Search & Folder Filter Bar --}}
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.65rem;">
            <input
                type="text"
                x-model="search"
                placeholder="Search by title or filename..."
                style="flex: 1 1 220px; height: 38px; padding: 0 12px; border-radius: 10px; border: 1px solid #E5E3E0; background: #FFFFFF; font-size: 13px; color: #1C1C1C; outline: none;"
            />

            <div style="display: flex; flex-wrap: wrap; gap: 0.35rem;">
                @foreach (['all' => 'All', 'properties' => 'Properties', 'documents' => 'Documents', 'pages' => 'Pages', 'general' => 'General', 'branding' => 'Branding'] as $fKey => $fLabel)
                    <button
                        type="button"
                        x-on:click="folder = '{{ $fKey }}'"
                        x-bind:style="folder === '{{ $fKey }}'
                            ? 'background: #D10101; color: #FFFFFF; border-color: #D10101;'
                            : 'background: #F8F7F5; color: #52525B; border-color: #E5E3E0;'"
                        style="padding: 5px 11px; border-radius: 9999px; border: 1px solid #E5E3E0; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: all 0.15s;"
                    >
                        {{ $fLabel }}
                    </button>
                @endforeach
            </div>
        </div>

        {{-- Multi-Select Status Bar --}}
        <div
            x-show="multiple"
            style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 8px 12px; border-radius: 10px; background: #FFF5F5; border: 1px solid rgba(209, 1, 1, 0.2); font-size: 12px;"
        >
            <span style="font-weight: 700; color: #1C1C1C;">
                <span x-text="selectedCount"></span>
                <span> images selected (click thumbnails to select/deselect multiple)</span>
            </span>
            <button
                type="button"
                x-show="selectedCount > 0"
                x-on:click="state = []"
                style="padding: 4px 10px; border-radius: 9999px; border: 1px solid #D10101; background: #FFFFFF; color: #D10101; font-size: 11px; font-weight: 700; cursor: pointer;"
            >
                Clear selection
            </button>
        </div>

        {{-- Empty State --}}
        <template x-if="filtered.length === 0">
            <div style="padding: 2.5rem 1rem; text-align: center; border-radius: 14px; border: 1px dashed #D4D4D8; background: #FAFAFA; color: #71717A; font-size: 13px;">
                No matching files found in the Media Library. Switch to the <strong>Upload from Device</strong> tab to upload a new file.
            </div>
        </template>

        {{-- Visual Media Grid --}}
        <div
            x-show="filtered.length > 0"
            style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.75rem; max-height: 360px; overflow-y: auto; padding: 2px;"
        >
            <template x-for="item in filtered" :key="item.id">
                <button
                    type="button"
                    x-on:click="toggleItem(item.id)"
                    x-bind:style="isSelected(item.id)
                        ? 'border: 2px solid #D10101; background: #FFF5F5; box-shadow: 0 0 0 3px rgba(209, 1, 1, 0.12);'
                        : 'border: 1px solid #E5E3E0; background: #FFFFFF;'"
                    style="position: relative; display: flex; flex-direction: column; text-align: left; border-radius: 14px; padding: 8px; cursor: pointer; transition: all 0.15s; overflow: hidden;"
                >
                    {{-- Selected Badge (Numbered in multiple mode, checkmark in single mode) --}}
                    <div
                        x-show="isSelected(item.id)"
                        style="position: absolute; top: 12px; right: 12px; z-index: 10; min-width: 24px; height: 24px; padding: 0 5px; border-radius: 9999px; background: #D10101; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; box-shadow: 0 2px 6px rgba(0,0,0,0.2);"
                    >
                        <span x-text="multiple ? (selectionOrder(item.id) ?? '✓') : '✓'"></span>
                    </div>

                    {{-- Thumbnail Preview --}}
                    <div style="width: 100%; height: 105px; border-radius: 9px; overflow: hidden; background: #F4F3F1; display: flex; align-items: center; justify-content: center; position: relative;">
                        <template x-if="item.is_image">
                            <img
                                :src="item.url"
                                :alt="item.title"
                                style="width: 100%; height: 100%; object-fit: cover; display: block;"
                                x-on:error="$el.style.display='none'"
                            />
                        </template>
                        <template x-if="!item.is_image">
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; color: #D10101;">
                                <svg width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                                <span x-text="item.ext" style="font-size: 10px; font-weight: 800; letter-spacing: 0.06em; padding: 2px 7px; border-radius: 9999px; background: #FEE2E2; color: #B91C1C;"></span>
                            </div>
                        </template>
                        <span
                            x-text="item.folder"
                            style="position: absolute; bottom: 6px; left: 6px; font-size: 9px; font-weight: 700; text-transform: uppercase; padding: 2px 6px; border-radius: 6px; background: rgba(255,255,255,0.92); color: #3F3F46; border: 1px solid #E4E4E7;"
                        ></span>
                    </div>

                    {{-- Metadata --}}
                    <div style="margin-top: 7px; width: 100%; min-width: 0;">
                        <div
                            x-text="item.title"
                            style="font-size: 12px; font-weight: 700; color: #1C1C1C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"
                        ></div>
                        <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: 2px; font-size: 10.5px; color: #71717A;">
                            <span x-text="item.filename" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: monospace;"></span>
                            <span x-text="item.size" style="flex-shrink: 0; font-weight: 600;"></span>
                        </div>
                    </div>
                </button>
            </template>
        </div>
    </div>
</x-dynamic-component>
