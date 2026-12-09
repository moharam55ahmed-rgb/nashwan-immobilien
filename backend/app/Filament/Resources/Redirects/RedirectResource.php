<?php

namespace App\Filament\Resources\Redirects;

use App\Filament\Resources\Redirects\Pages\CreateRedirect;
use App\Filament\Resources\Redirects\Pages\EditRedirect;
use App\Filament\Resources\Redirects\Pages\ListRedirects;
use App\Models\Redirect;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class RedirectResource extends Resource
{
    protected static ?string $model = Redirect::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedArrowsRightLeft;

    protected static ?int $navigationSort = 4;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('settings') ?? false;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.content_management');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.redirects.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.redirects.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.redirects.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('from_path')
                    ->label(fn () => __('admin.fields.source_url'))
                    ->required(),
                TextInput::make('to_path')
                    ->label(fn () => __('admin.fields.target_url'))
                    ->required(),
                TextInput::make('status_code')
                    ->label(fn () => __('admin.fields.http_code'))
                    ->required()
                    ->numeric()
                    ->default(301),
                Toggle::make('is_active')
                    ->label(fn () => __('admin.fields.active'))
                    ->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('from_path')
                    ->label(fn () => __('admin.fields.source_url'))
                    ->searchable(),
                TextColumn::make('to_path')
                    ->label(fn () => __('admin.fields.target_url'))
                    ->searchable(),
                TextColumn::make('status_code')
                    ->label(fn () => __('admin.fields.http_code'))
                    ->numeric()
                    ->sortable(),
                IconColumn::make('is_active')
                    ->label(fn () => __('admin.fields.active'))
                    ->boolean(),
                TextColumn::make('created_at')
                    ->label(fn () => __('admin.fields.created_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label(fn () => __('admin.fields.updated_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListRedirects::route('/'),
            'create' => CreateRedirect::route('/create'),
            'edit' => EditRedirect::route('/{record}/edit'),
        ];
    }
}
