<?php

namespace App\Filament\Resources\MediaItems\Pages;

use App\Filament\Resources\MediaItems\MediaItemResource;
use App\Models\MediaItem;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListMediaItems extends ListRecords
{
    protected static string $resource = MediaItemResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make()
                ->label('Upload New Media')
                ->icon('heroicon-o-arrow-up-tray'),
        ];
    }

    public function getTabs(): array
    {
        return [
            'all' => Tab::make('all')
                ->label('All Media Files')
                ->badge(MediaItem::count()),
            'images' => Tab::make('images')
                ->label('Images')
                ->badge(MediaItem::where('mime_type', 'like', 'image/%')->count())
                ->modifyQueryUsing(fn (Builder $query) => $query->where('mime_type', 'like', 'image/%')),
            'documents' => Tab::make('documents')
                ->label('Documents')
                ->badge(MediaItem::where(function ($q) {
                    $q->where('mime_type', 'like', 'application/%')
                      ->orWhere('mime_type', 'like', '%pdf%')
                      ->orWhere('mime_type', 'like', '%document%');
                })->count())
                ->modifyQueryUsing(fn (Builder $query) => $query->where(function ($q) {
                    $q->where('mime_type', 'like', 'application/%')
                      ->orWhere('mime_type', 'like', '%pdf%')
                      ->orWhere('mime_type', 'like', '%document%');
                })),
            'videos' => Tab::make('videos')
                ->label('Videos')
                ->badge(MediaItem::where('mime_type', 'like', 'video/%')->count())
                ->modifyQueryUsing(fn (Builder $query) => $query->where('mime_type', 'like', 'video/%')),
        ];
    }
}
