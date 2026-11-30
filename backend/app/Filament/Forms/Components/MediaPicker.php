<?php

namespace App\Filament\Forms\Components;

use App\Models\MediaItem;
use Filament\Actions\Action;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\ViewField;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Support\HtmlString;

class MediaPicker extends TextInput
{
    protected bool $allowDocuments = false;

    protected string $defaultFolder = 'pages';

    public function allowDocuments(bool $condition = true): static
    {
        $this->allowDocuments = $condition;

        return $this;
    }

    public function imagesOnly(): static
    {
        $this->allowDocuments = false;

        return $this;
    }

    public function defaultFolder(string $folder): static
    {
        $this->defaultFolder = $folder;

        return $this;
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->placeholder('/storage/media/... (or click Media Library to browse & pick)')
            ->hint(function ($state) {
                if (! $state || ! is_string($state)) {
                    return null;
                }
                $ext = strtolower(pathinfo($state, PATHINFO_EXTENSION));
                $isImg = in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'], true);
                if ($isImg) {
                    return new HtmlString("<img src='{$state}' class='h-7 w-10 object-cover rounded border border-gray-200 inline-block shadow-xs' onerror=\"this.style.display='none'\" />");
                }
                $name = e(basename($state));
                return new HtmlString("<a href='{$state}' target='_blank' class='text-xs font-semibold text-primary-600 hover:underline'>📄 {$name}</a>");
            })
            ->suffixAction(
                Action::make('selectMedia')
                    ->label('Media Library')
                    ->icon('heroicon-o-photo')
                    ->tooltip('Browse Visual Media Library or Upload from Device')
                    ->modalWidth('4xl')
                    ->modalHeading(fn () => $this->allowDocuments ? 'Media Library — Pick a File or Upload' : 'Media Library — Pick an Image or Upload')
                    ->modalDescription('Click any thumbnail below to select it from your Media Library, or switch to Upload from Device.')
                    ->modalSubmitActionLabel('Use Selected File')
                    ->form(fn () => [
                        Tabs::make('media_picker_tabs')
                            ->tabs([
                                Tab::make('choose_existing')
                                    ->label('Media Library')
                                    ->icon('heroicon-o-squares-2x2')
                                    ->schema([
                                        ViewField::make('selected_media_id')
                                            ->hiddenLabel()
                                            ->view('filament.forms.components.media-library-grid')
                                            ->viewData([
                                                'allowDocuments' => $this->allowDocuments,
                                            ]),
                                    ]),
                                Tab::make('upload_new')
                                    ->label('Upload from Device')
                                    ->icon('heroicon-o-arrow-up-tray')
                                    ->schema([
                                        FileUpload::make('new_upload')
                                            ->label($this->allowDocuments ? 'Upload File (PDF, Document, or Image)' : 'Upload Image (Drag & Drop or Browse)')
                                            ->disk('public')
                                            ->directory('media')
                                            ->acceptedFileTypes(
                                                $this->allowDocuments
                                                    ? ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/*']
                                                    : ['image/*']
                                            )
                                            ->helperText('The uploaded file will be saved in your Media Library so you can reuse it anytime.'),
                                        TextInput::make('new_title')
                                            ->label('Title (Optional)'),
                                        TextInput::make('new_alt_text')
                                            ->label('Alt Text / Description (Optional)'),
                                        Select::make('new_folder')
                                            ->label('Folder / Category')
                                            ->options([
                                                'general' => 'General',
                                                'properties' => 'Properties',
                                                'pages' => 'Pages',
                                                'branding' => 'Branding',
                                                'documents' => 'Documents',
                                            ])
                                            ->default($this->defaultFolder),
                                    ]),
                            ]),
                    ])
                    ->action(function (array $data, $component) {
                        if (! empty($data['new_upload'])) {
                            $media = MediaItem::create([
                                'path' => $data['new_upload'],
                                'title' => $data['new_title'] ?? null,
                                'alt_text' => $data['new_alt_text'] ?? null,
                                'folder' => $data['new_folder'] ?? $this->defaultFolder,
                            ]);
                            $component->state($media->url);
                        } elseif (! empty($data['selected_media_id'])) {
                            $media = MediaItem::find($data['selected_media_id']);
                            if ($media) {
                                $component->state($media->url);
                            }
                        }
                    })
            );
    }
}
