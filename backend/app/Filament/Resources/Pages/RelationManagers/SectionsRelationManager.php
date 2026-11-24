<?php

namespace App\Filament\Resources\Pages\RelationManagers;

use Filament\Actions\AssociateAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\DissociateAction;
use Filament\Actions\DissociateBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class SectionsRelationManager extends RelationManager
{
    protected static string $relationship = 'sections';

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('section_type')
                    ->options([
                        'hero' => 'Hero with Search Box',
                        'featured_properties' => 'Featured Properties Showcase',
                        'property_types' => 'Explore by Property Type',
                        'about_us' => 'About Nashwan & Partner',
                        'services' => 'Our Real Estate Services',
                        'how_it_works' => 'How It Works (4 Steps)',
                        'why_choose_us' => 'Why Choose Us (Dark Panel)',
                        'consultation_cta' => 'Consultation CTA Banner',
                        'contact_location' => 'Visit Us in Hockenheim (Contact)',
                        'text_image' => 'Text & Image Section',
                        'faq_accordion' => 'FAQ Accordion',
                        'gallery' => 'Image Gallery',
                        'custom' => 'Custom Section',
                    ])
                    ->required(),
                TextInput::make('title')
                    ->label('Internal Section Title / Headline'),
                Textarea::make('content')
                    ->label('Section Content (JSON Payload)')
                    ->helperText('Structured JSON fields mapping to frontend component props.')
                    ->rows(6)
                    ->columnSpanFull(),
                Textarea::make('settings')
                    ->label('Section Settings (JSON)')
                    ->helperText('Theme, spacing, and presentation overrides.')
                    ->rows(3)
                    ->columnSpanFull(),
                TextInput::make('sort_order')
                    ->required()
                    ->numeric()
                    ->default(0),
                Toggle::make('is_active')
                    ->label('Active on Website')
                    ->default(true),
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('title')
            ->columns([
                TextColumn::make('section_type')
                    ->searchable(),
                TextColumn::make('title')
                    ->searchable(),
                TextColumn::make('sort_order')
                    ->numeric()
                    ->sortable(),
                IconColumn::make('is_active')
                    ->boolean(),
                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->headerActions([
                CreateAction::make(),
                AssociateAction::make(),
            ])
            ->recordActions([
                EditAction::make(),
                DissociateAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DissociateBulkAction::make(),
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
