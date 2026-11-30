<?php

namespace App\Filament\Resources\ServiceFormFields;

use App\Filament\Resources\ServiceFormFields\Pages\CreateServiceFormField;
use App\Filament\Resources\ServiceFormFields\Pages\EditServiceFormField;
use App\Filament\Resources\ServiceFormFields\Pages\ListServiceFormFields;
use App\Models\ServiceFormField;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Support\Str;

class ServiceFormFieldResource extends Resource
{
    protected static ?string $model = ServiceFormField::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;

    protected static string|\UnitEnum|null $navigationGroup = 'Content Management';

    protected static ?string $navigationLabel = 'Service Form Fields';

    protected static ?string $modelLabel = 'Service Question / Field';

    protected static ?string $pluralModelLabel = 'Service Form Fields & Questions';

    protected static ?int $navigationSort = 5;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('service_key')
                    ->label('Service Form')
                    ->options([
                        'valuation' => 'Free Property Valuation (/services/valuation)',
                        'sell_or_rent' => 'Sell or Rent Out Property (/services/sell-or-rent)',
                        'search_request' => 'Property Search Request (/services/search-request)',
                    ])
                    ->required()
                    ->disabled(fn (?ServiceFormField $record) => $record !== null && ! $record->is_custom)
                    ->dehydrated(),
                Select::make('step_number')
                    ->label('Form Step')
                    ->options([
                        2 => 'Step 2 (Main Details / Preferences)',
                        3 => 'Step 3 (Usage / Household / Contact)',
                        4 => 'Step 4 (Documents / Financial / Reason)',
                    ])
                    ->default(2)
                    ->required(),
                TextInput::make('section_title')
                    ->label('Card / Section Title')
                    ->default('Additional Questions')
                    ->placeholder('e.g. Location & basic information or Additional Questions')
                    ->helperText('Custom questions added to the same step are grouped nicely inside a card with this heading.'),
                TextInput::make('label')
                    ->label('Question / Field Label')
                    ->required()
                    ->live(onBlur: true)
                    ->afterStateUpdated(function (?string $state, callable $set, ?ServiceFormField $record) {
                        if ($record === null && filled($state)) {
                            $set('field_key', 'custom_' . Str::slug($state, '_'));
                        }
                    }),
                TextInput::make('field_key')
                    ->label('System Field Key')
                    ->required()
                    ->helperText('Unique identifier for this field (auto-generated for new questions).')
                    ->disabled(fn (?ServiceFormField $record) => $record !== null)
                    ->dehydrated(),
                Select::make('field_type')
                    ->label('Input Type')
                    ->options([
                        'text' => 'Short Text Input',
                        'number' => 'Number Input',
                        'textarea' => 'Multi-line Text Area',
                        'select' => 'Dropdown Select',
                        'yes_no' => 'Yes / No Toggle Buttons',
                        'date' => 'Date Picker',
                    ])
                    ->default('text')
                    ->live()
                    ->required()
                    ->disabled(fn (?ServiceFormField $record) => $record !== null && ! $record->is_custom)
                    ->dehydrated(),
                TextInput::make('placeholder')
                    ->label('Placeholder Hint')
                    ->placeholder('e.g. Enter details...'),
                TextInput::make('helper_text')
                    ->label('Helper Note Below Field (optional)'),
                TagsInput::make('options')
                    ->label('Dropdown Options (Press Enter after each option)')
                    ->visible(fn ($get) => $get('field_type') === 'select')
                    ->placeholder('Add option and press Enter')
                    ->columnSpanFull(),
                TextInput::make('sort_order')
                    ->label('Sort Order')
                    ->numeric()
                    ->default(200),
                Toggle::make('is_required')
                    ->label('Required Field (*)')
                    ->default(false),
                Toggle::make('is_visible')
                    ->label('Visible on Form')
                    ->default(true)
                    ->helperText('Turn off to hide an existing field or pause a custom question.'),
                Hidden::make('is_custom')
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('service_key')
                    ->label('Service')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'valuation' => 'Valuation',
                        'sell_or_rent' => 'Sell / Rent',
                        'search_request' => 'Search Request',
                        default => $state,
                    })
                    ->color(fn (string $state): string => match ($state) {
                        'valuation' => 'warning',
                        'sell_or_rent' => 'danger',
                        'search_request' => 'success',
                        default => 'gray',
                    })
                    ->sortable(),
                TextColumn::make('label')
                    ->label('Field / Question')
                    ->searchable()
                    ->weight('bold')
                    ->limit(36)
                    ->description(fn (ServiceFormField $record): string => 'Step ' . $record->step_number . ' · ' . ($record->section_title ?: 'Form Section')),
                TextColumn::make('field_type')
                    ->label('Type')
                    ->badge()
                    ->color('gray'),
                TextColumn::make('is_custom')
                    ->label('Kind')
                    ->badge()
                    ->formatStateUsing(fn (bool $state): string => $state ? 'Custom Question' : 'Core Field')
                    ->color(fn (bool $state): string => $state ? 'info' : 'gray'),
                IconColumn::make('is_required')
                    ->label('Req.')
                    ->boolean(),
                IconColumn::make('is_visible')
                    ->label('Visible')
                    ->boolean(),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                SelectFilter::make('service_key')
                    ->label('Service')
                    ->options([
                        'valuation' => 'Free Property Valuation',
                        'sell_or_rent' => 'Sell or Rent Out Property',
                        'search_request' => 'Property Search Request',
                    ]),
                SelectFilter::make('is_custom')
                    ->label('Field Kind')
                    ->options([
                        '1' => 'Custom Questions Only',
                        '0' => 'Core Fields Only',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make()
                    ->visible(fn (ServiceFormField $record): bool => (bool) $record->is_custom),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListServiceFormFields::route('/'),
            'create' => CreateServiceFormField::route('/create'),
            'edit' => EditServiceFormField::route('/{record}/edit'),
        ];
    }
}
