<?php

namespace App\Filament\Resources\Users;

use App\Filament\Actions\SendClientEmailAction;
use App\Filament\Resources\Users\Pages\CreateUser;
use App\Filament\Resources\Users\Pages\EditUser;
use App\Filament\Resources\Users\Pages\ListUsers;
use App\Models\User;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class UserResource extends Resource
{
    protected static ?string $model = User::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUsers;

    protected static ?int $navigationSort = 1;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('users') ?? false;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.administration');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.users.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.users.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.users.plural');
    }

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label(fn () => __('admin.fields.full_name'))
                    ->required(),
                TextInput::make('email')
                    ->label(fn () => __('admin.fields.email'))
                    ->email()
                    ->required()
                    ->dehydrateStateUsing(fn ($state) => strtolower(trim((string) $state)))
                    ->unique(ignoreRecord: true),
                TextInput::make('password')
                    ->label(fn () => __('admin.fields.password'))
                    ->password()
                    ->dehydrated(fn ($state) => filled($state))
                    ->required(fn ($operation) => $operation === 'create')
                    ->helperText(fn () => static::t(
                        'Leer lassen, um das bestehende Passwort beizubehalten.',
                        'Leave empty to preserve existing password.',
                        'اتركه فارغاً للاحتفاظ بكلمة المرور الحالية.'
                    )),
                Select::make('role')
                    ->label(fn () => __('admin.fields.role'))
                    ->options(fn () => __('admin.roles'))
                    ->live()
                    ->required()
                    ->default('client'),
                Toggle::make('is_active')
                    ->label(fn () => __('admin.fields.account_active'))
                    ->default(true),
                TextInput::make('phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->tel()
                    ->extraInputAttributes(['dir' => 'ltr']),
                TextInput::make('avatar_initials')
                    ->label(fn () => static::t('Initialen', 'Initials', 'الأحرف الأولى'))
                    ->default('ME'),
                DateTimePicker::make('email_verified_at')
                    ->label(fn () => static::t('E-Mail bestätigt am', 'Email Verified At', 'تاريخ تأكيد البريد'))
                    ->default(fn () => now()),
                CheckboxList::make('permissions')
                    ->label(fn () => __('admin.fields.permissions'))
                    ->options(fn () => __('admin.permissions_list'))
                    ->columns(2)
                    ->columnSpanFull()
                    ->visible(fn (Get $get) => in_array($get('role'), ['admin', 'editor', 'agent'], true) && auth()->user()?->isSuperAdmin()),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('15s')
            ->columns([
                TextColumn::make('name')
                    ->label(fn () => __('admin.fields.name'))
                    ->searchable(),
                TextColumn::make('email')
                    ->label(fn () => __('admin.fields.email'))
                    ->searchable(),
                TextColumn::make('email_verified_at')
                    ->label(fn () => static::t('Bestätigt am', 'Verified At', 'تاريخ التأكيد'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('role')
                    ->label(fn () => __('admin.fields.role'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => $state ? (__("admin.roles.{$state}") !== "admin.roles.{$state}" ? __("admin.roles.{$state}") : $state) : '—')
                    ->color(fn (?string $state): string => match ($state) {
                        'super_admin' => 'danger',
                        'admin' => 'warning',
                        'editor' => 'info',
                        'agent' => 'success',
                        default => 'gray',
                    })
                    ->searchable(),
                IconColumn::make('is_active')
                    ->label(fn () => __('admin.fields.active'))
                    ->boolean(),
                TextColumn::make('phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->extraAttributes(['dir' => 'ltr'])
                    ->searchable(),
                TextColumn::make('avatar_initials')
                    ->label(fn () => static::t('Initialen', 'Initials', 'الأحرف الأولى'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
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
                TextColumn::make('deleted_at')
                    ->label(fn () => __('admin.fields.deleted_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                TrashedFilter::make(),
            ])
            ->recordActions([
                SendClientEmailAction::make('user'),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                    RestoreBulkAction::make(),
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
            'index' => ListUsers::route('/'),
            'create' => CreateUser::route('/create'),
            'edit' => EditUser::route('/{record}/edit'),
        ];
    }

    public static function getRecordRouteBindingEloquentQuery(): Builder
    {
        return parent::getRecordRouteBindingEloquentQuery()
            ->withoutGlobalScopes([
                SoftDeletingScope::class,
            ]);
    }
}
