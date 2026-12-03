<x-dynamic-component :component="$getFieldWrapperView()" :field="$field">
    <div
        x-data="{
            url: $wire.$entangle('data.featured_image_url'),
        }"
        style="width: 100%;"
    >
        <div
            x-show="Boolean(url)"
            x-cloak
            style="position: relative; width: 100%; max-width: 420px; height: 220px; border-radius: 16px; overflow: hidden; border: 2px solid #D10101; background: #F4F3F1; box-shadow: 0 4px 14px rgba(0,0,0,0.08);"
        >
            <img
                :src="url"
                alt="Featured / Cover Preview"
                style="width: 100%; height: 100%; object-fit: cover; display: block;"
            />
            <span
                style="position: absolute; top: 12px; left: 12px; z-index: 10; padding: 4px 10px; border-radius: 9999px; background: #D10101; color: #FFFFFF; font-size: 11px; font-weight: 800; letter-spacing: 0.03em; box-shadow: 0 2px 8px rgba(0,0,0,0.2);"
            >
                ★ Featured / Cover
            </span>
        </div>

        <div
            x-show="!Boolean(url)"
            style="padding: 1.5rem 1.25rem; text-align: center; border-radius: 14px; border: 1.5px dashed #D4D4D8; background: rgba(248, 247, 245, 0.5); color: #71717A; font-size: 12.5px; max-width: 420px;"
        >
            No featured cover image chosen yet. Click <strong>"Media Library"</strong> above to pick or upload the main cover photo.
        </div>
    </div>
</x-dynamic-component>
