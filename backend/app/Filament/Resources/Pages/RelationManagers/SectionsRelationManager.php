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
                    ->label('Section Type')
                    ->options([
                        'hero' => 'Hero Banner with Search Box',
                        'featured_properties' => 'Featured Properties Showcase',
                        'property_types' => 'Explore by Property Type',
                        'about_us' => 'About Nashwan & Partner (Story & Mission)',
                        'services' => 'Our Core Brokerage Services',
                        'how_it_works' => 'Our 4-Step Process',
                        'why_choose_us' => 'Why Discerning Clients Choose Us (Dark Section)',
                        'consultation_cta' => 'Consultation Booking Banner',
                        'contact_location' => 'Visit Us in Hockenheim (Contact & Office)',
                        'text_image' => 'General Text & Image Block',
                        'legal_content' => 'Legal Disclosure & Policy Content',
                        'faq_accordion' => 'FAQ Accordion',
                        'custom' => 'Custom Block',
                    ])
                    ->required(),
                TextInput::make('title')
                    ->label('Internal Section Title')
                    ->required()
                    ->helperText('Administrative label for this section.'),
                TextInput::make('sort_order')
                    ->label('Display Order')
                    ->required()
                    ->numeric()
                    ->default(0),
                Toggle::make('is_active')
                    ->label('Active on Website')
                    ->default(true),

                // Content Fields (Directly mapped to JSON content)
                TextInput::make('content.headline')
                    ->label('Main Headline / Section Title')
                    ->helperText('Prominent heading displayed to website visitors.')
                    ->columnSpanFull(),
                TextInput::make('content.badge')
                    ->label('Category Eyebrow / Small Red Badge')
                    ->helperText('Small uppercase tag above the title, e.g. "Services", "Process", "Selected Portfolio".'),
                TextInput::make('content.subheadline')
                    ->label('Subheadline / Lead Text')
                    ->helperText('Subtitle or secondary emphasis line.'),
                Textarea::make('content.body')
                    ->label('Body Paragraph / Description')
                    ->helperText('Primary explanatory paragraph or markdown narrative.')
                    ->rows(4)
                    ->columnSpanFull(),
                TextInput::make('content.primary_cta_text')
                    ->label('Primary CTA Button Text')
                    ->placeholder('Explore Properties / Book a Consultation'),
                TextInput::make('content.primary_cta_link')
                    ->label('Primary CTA Target Link')
                    ->placeholder('/properties or #consultation'),
                TextInput::make('content.secondary_cta_text')
                    ->label('Secondary CTA Button Text')
                    ->placeholder('Optional secondary action'),
                TextInput::make('content.secondary_cta_link')
                    ->label('Secondary CTA Target Link')
                    ->placeholder('/contact or /properties'),
                TextInput::make('content.background_image')
                    ->label('Background / Featured Image Path')
                    ->placeholder('/images/hero-main.png')
                    ->columnSpanFull(),
                TextInput::make('content.address')
                    ->label('Office Address (Contact Sections)')
                    ->placeholder('Hinter Den Bergen 14A, 68766 Hockenheim'),
                TextInput::make('content.phone')
                    ->label('Telephone Number')
                    ->placeholder('+49 176 63262176'),
                TextInput::make('content.email')
                    ->label('Contact Email')
                    ->placeholder('info@nashwan-immobilien.de'),
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('title')
            ->columns([
                TextColumn::make('sort_order')
                    ->label('#')
                    ->numeric()
                    ->sortable()
                    ->width('60px'),
                TextColumn::make('title')
                    ->label('Section Title')
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('section_type')
                    ->label('Type')
                    ->badge()
                    ->color('danger')
                    ->searchable(),
                IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean(),
                TextColumn::make('updated_at')
                    ->label('Last Modified')
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->filters([
                //
            ])
            ->headerActions([
                CreateAction::make()->label('Add New Section'),
                AssociateAction::make(),
            ])
            ->recordActions([
                EditAction::make(),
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
