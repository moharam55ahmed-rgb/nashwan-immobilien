@php
    $record = $getRecord();
    $url = $record->url;
    $isImage = $record->is_image;
    $isVideo = $record->is_video;
    $isDoc = $record->is_document;
    $size = $record->human_readable_size;
    $dimensions = $record->dimensions;
    $editUrl = \App\Filament\Resources\MediaItems\MediaItemResource::getUrl('edit', ['record' => $record]);
@endphp

<div class="media-card" onclick="window.location.href='{{ $editUrl }}'">
    <!-- Visual Thumbnail Box -->
    <div class="media-thumbnail-box">
        @if ($isImage)
            <img 
                src="{{ $url }}" 
                alt="{{ $record->alt_text ?? $record->title ?? $record->filename }}" 
                loading="lazy"
                onerror="this.onerror=null; this.src='/images/hero-main.png';"
            />
        @elseif ($isVideo)
            <div class="flex flex-col items-center justify-center text-center p-4">
                <div class="w-10 h-10 rounded-full bg-red-100 text-[#D10101] flex items-center justify-center mb-1">
                    <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>
                <span class="text-[10px] font-bold text-gray-700 uppercase tracking-wide">Video</span>
            </div>
        @else
            <div class="flex flex-col items-center justify-center text-center p-4">
                <div class="w-10 h-10 rounded-xl bg-red-50 text-[#D10101] flex items-center justify-center mb-1">
                    <svg class="w-6 h-6 stroke-current fill-none" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                </div>
                <span class="text-[10px] font-bold text-gray-800 uppercase tracking-wide">
                    {{ strtoupper(pathinfo($record->filename, PATHINFO_EXTENSION) ?: 'PDF') }}
                </span>
            </div>
        @endif

        <!-- Category Badge -->
        <span class="media-folder-badge">
            {{ $record->folder ?? 'general' }}
        </span>

        <!-- Quick Copy URL Button -->
        <button 
            type="button" 
            onclick="event.stopPropagation(); navigator.clipboard.writeText('{{ $url }}'); alert('Copied Asset URL to clipboard:\n{{ $url }}');"
            title="Copy URL"
            class="media-copy-btn"
        >
            <svg class="w-3.5 h-3.5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
        </button>
    </div>

    <!-- Metadata Details -->
    <div class="media-meta-box">
        <h4 class="media-title" title="{{ $record->title ?? $record->filename }}">
            {{ $record->title ?? $record->filename }}
        </h4>
        <p class="media-filename" title="{{ $record->filename }}">
            {{ $record->filename }}
        </p>

        <div class="media-footer">
            <span class="media-size-badge">
                {{ $size }}
            </span>
            @if ($dimensions)
                <span class="media-dimensions">
                    {{ $dimensions }}
                </span>
            @endif
        </div>
    </div>
</div>
