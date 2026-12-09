<?php

namespace App\Filament\Resources\Pages\RelationManagers;

use App\Filament\Forms\Components\MediaPicker;
use App\Models\PageSection;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class SectionsRelationManager extends RelationManager
{
    protected static string $relationship = 'sections';

    public static function getTitle(Model $ownerRecord, string $pageClass): string
    {
        return __('admin.fields.sections_count');
    }

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Section Settings')
                    ->description('Choose section type and visibility')
                    ->components([
                        Grid::make(2)
                            ->components([
                                Select::make('section_type')
                                    ->label('Section Type')
                                    ->options([
                                        // Homepage Modular Sections
                                        'hero' => 'Homepage: Hero Banner with Search Box',
                                        'featured_properties' => 'Homepage: Featured Properties Showcase',
                                        'property_types' => 'Homepage: Explore by Property Type',
                                        'about_us' => 'Homepage: Über Nashwan Immobilien (Story & Mission)',
                                        'services' => 'Homepage: Our Core Brokerage Services',
                                        'how_it_works' => 'Homepage: Our 4-Step Process',
                                        'why_choose_us' => 'Homepage: Why Discerning Clients Choose Us (Dark Section)',
                                        'consultation_cta' => 'Call-to-Action: Consultation Booking Banner',
                                        'contact_location' => 'Contact: Office Location & Hours (Hockenheim)',

                                        // About Page Modular Sections
                                        'about_hero' => 'About Us: Hero Header & Location Notch',
                                        'about_intro' => 'About Us: Company Introduction & Narrative',
                                        'services_overview' => 'About Us / Services: 4-Pillar Services Grid',
                                        'legal_compliance' => 'About Us / Trust: §34c GewO Brokerage License & Regulatory Details',
                                        'about_cta' => 'About Us: Consultation & Contact Action',

                                        // Specialized Content Blocks
                                        'contact_hero' => 'Contact: Hero Header & Quick Inquiries',
                                        'text_image' => 'General: Text & Image Content Block',
                                        'legal_content' => 'Legal: Impressum (§ 5 TMG / § 34c GewO) Disclosure',
                                        'privacy_content' => 'Privacy: DSGVO GDPR Data Privacy Statement',
                                        'faq_accordion' => 'Accordion: Frequently Asked Questions',
                                        'custom' => 'Custom: Custom Layout / JSON Payload',
                                    ])
                                    ->searchable()
                                    ->required(),
                                TextInput::make('title')
                                    ->label('Internal Section Title')
                                    ->required()
                                    ->helperText('Administrative reference label for this section in the CMS.'),
                                TextInput::make('sort_order')
                                    ->label('Display Order')
                                    ->numeric()
                                    ->default(0)
                                    ->helperText('Defines vertical position. Can also be reordered via drag-and-drop.'),
                                Toggle::make('is_active')
                                    ->label('Active on Website')
                                    ->helperText('Toggle on/off to immediately show or hide this section on the live site.')
                                    ->default(true),
                            ]),
                    ]),

                Tabs::make('Section Content Languages')
                    ->columnSpanFull()
                    ->tabs([
                        Tab::make(__('admin.tabs.german'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->badge(fn (?PageSection $record) => filled($record?->title_de) || filled($record?->content_de['headline'] ?? null) ? '✓' : '!')
                            ->badgeColor(fn (?PageSection $record) => filled($record?->title_de) || filled($record?->content_de['headline'] ?? null) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('title_de')
                                            ->label('Abschnittstitel (Deutsch)'),
                                        TextInput::make('content_de.badge')
                                            ->label('Dachzeile / Badge (DE)'),
                                        TextInput::make('content_de.headline')
                                            ->label('Hauptüberschrift (DE)')
                                            ->columnSpanFull(),
                                        TextInput::make('content_de.subheadline')
                                            ->label('Unterüberschrift / Lead-Text (DE)')
                                            ->columnSpanFull(),
                                        Textarea::make('content_de.body')
                                            ->label('Haupttext / Beschreibung (DE)')
                                            ->rows(4)
                                            ->columnSpanFull(),
                                        TextInput::make('content_de.primary_cta_text')
                                            ->label('Primärer Button-Text (DE)'),
                                        TextInput::make('content_de.secondary_cta_text')
                                            ->label('Sekundärer Button-Text (DE)'),
                                    ]),
                            ]),
                        Tab::make(__('admin.tabs.english'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                TextInput::make('content.badge')
                                    ->label('Eyebrow / Small Red Badge (EN)')
                                    ->helperText('Small uppercase tag displayed above the headline (e.g. "WHO WE ARE", "OUR SERVICES").'),
                                TextInput::make('content.headline')
                                    ->label('Main Headline / Section Title (EN)')
                                    ->helperText('Primary heading displayed to visitors.')
                                    ->columnSpanFull(),
                                TextInput::make('content.subheadline')
                                    ->label('Subheadline / Lead Text (EN)')
                                    ->helperText('Secondary subtitle or lead paragraph emphasis line.')
                                    ->columnSpanFull(),
                                Textarea::make('content.body')
                                    ->label('Body Narrative / Full Description (EN)')
                                    ->helperText('Primary explanatory paragraph or markdown narrative.')
                                    ->rows(5)
                                    ->columnSpanFull(),
                            ]),
                        Tab::make(__('admin.tabs.arabic'))
                            ->icon(Heroicon::OutlinedGlobeAlt)
                            ->badge(fn (?PageSection $record) => filled($record?->title_ar) || filled($record?->content_ar['headline'] ?? null) ? '✓' : '!')
                            ->badgeColor(fn (?PageSection $record) => filled($record?->title_ar) || filled($record?->content_ar['headline'] ?? null) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('title_ar')
                                            ->label('العنوان الداخلي بالعربية (Section Title AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('content_ar.badge')
                                            ->label('الوسم الصغير بالعربية (Badge AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('content_ar.headline')
                                            ->label('العنوان الرئيسي بالعربية (Headline AR)')
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                        TextInput::make('content_ar.subheadline')
                                            ->label('العنوان الفرعي بالعربية (Subheadline AR)')
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                        Textarea::make('content_ar.body')
                                            ->label('النص الرئيسي بالعربية (Body AR)')
                                            ->rows(4)
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                        TextInput::make('content_ar.primary_cta_text')
                                            ->label('نص الزر الرئيسي بالعربية (Primary CTA AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('content_ar.secondary_cta_text')
                                            ->label('نص الزر الثانوي بالعربية (Secondary CTA AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                    ]),
                            ]),
                    ]),

                Section::make('Visual Media & Theme')
                    ->description('Choose imagery and background style')
                    ->components([
                        Grid::make(2)
                            ->components([
                                MediaPicker::make('content.background_image')
                                    ->label('Background Image Asset'),
                                MediaPicker::make('content.image')
                                    ->label('Featured Content Image Asset'),
                                Toggle::make('content.dark_mode')
                                    ->label('Dark Background Theme')
                                    ->helperText('When enabled, renders section with dark slate background (#1C1C1C).')
                                    ->default(false),
                                Select::make('content.image_position')
                                    ->label('Image Alignment')
                                    ->options([
                                        'right' => 'Right Column (Default)',
                                        'left' => 'Left Column',
                                        'center' => 'Centered / Background',
                                    ])
                                    ->default('right'),
                            ]),
                    ]),

                Section::make('Action Buttons & CTAs')
                    ->description('Configure button labels and target URLs')
                    ->collapsed()
                    ->components([
                        Grid::make(2)
                            ->components([
                                TextInput::make('content.primary_cta_text')
                                    ->label('Primary Button Text')
                                    ->placeholder('Book a Free Consultation'),
                                TextInput::make('content.primary_cta_link')
                                    ->label('Primary Button URL')
                                    ->placeholder('/contact or /properties'),
                                TextInput::make('content.secondary_cta_text')
                                    ->label('Secondary Button Text')
                                    ->placeholder('Explore Properties'),
                                TextInput::make('content.secondary_cta_link')
                                    ->label('Secondary Button URL')
                                    ->placeholder('/properties'),
                            ]),
                    ]),

                Section::make('Contact & Office Details')
                    ->description('Used for contact, office, and location sections')
                    ->collapsed()
                    ->components([
                        Grid::make(2)
                            ->components([
                                TextInput::make('content.address')
                                    ->label('Office Address')
                                    ->placeholder('Hinter Den Bergen 14A, 68766 Hockenheim'),
                                TextInput::make('content.phone')
                                    ->label('Phone Number')
                                    ->placeholder('+49 176 63262176'),
                                TextInput::make('content.email')
                                    ->label('Email Address')
                                    ->placeholder('info@nashwan-immobilien.de'),
                                TextInput::make('content.hours')
                                    ->label('Consultation Hours')
                                    ->placeholder('Mon – Fri: 09:00 – 18:00'),
                            ]),
                    ]),

                Section::make('Structured Elements & Cards (Services, Steps, Pillars, FAQs)')
                    ->description('Manage dynamic repeating items within this section')
                    ->collapsed()
                    ->components([
                        Repeater::make('content.services')
                            ->label('Service Cards (for Services & Overview sections)')
                            ->schema([
                                TextInput::make('num')->label('Number (e.g. 01, 02)')->default('01'),
                                TextInput::make('title')->label('Service Title')->required(),
                                Textarea::make('description')->label('Description')->rows(2),
                                TextInput::make('action')->label('Action Label')->default('Explore'),
                                TextInput::make('href')->label('Link URL')->default('/services'),
                            ])
                            ->collapsible()
                            ->defaultItems(0)
                            ->columnSpanFull(),

                        Repeater::make('content.steps')
                            ->label('Process Steps (for How It Works sections)')
                            ->schema([
                                TextInput::make('step')->label('Step (e.g. 01, Step 1)')->default('01'),
                                TextInput::make('title')->label('Step Title')->required(),
                                Textarea::make('description')->label('Description')->rows(2),
                            ])
                            ->collapsible()
                            ->defaultItems(0)
                            ->columnSpanFull(),

                        Repeater::make('content.pillars')
                            ->label('Value Pillars (for Why Choose Us sections)')
                            ->schema([
                                TextInput::make('title')->label('Pillar Title')->required(),
                                Textarea::make('description')->label('Description')->rows(2),
                            ])
                            ->collapsible()
                            ->defaultItems(0)
                            ->columnSpanFull(),

                        Repeater::make('content.details')
                            ->label('Legal Compliance Details (for §34c GewO sections)')
                            ->schema([
                                TextInput::make('label')->label('Regulatory Field Label')->required(),
                                TextInput::make('value')->label('Registered Value / Agency')->required(),
                            ])
                            ->collapsible()
                            ->defaultItems(0)
                            ->columnSpanFull(),

                        Repeater::make('content.faqs')
                            ->label('FAQ Items (for FAQ sections)')
                            ->schema([
                                TextInput::make('question')->label('Question')->required(),
                                Textarea::make('answer')->label('Answer')->rows(2)->required(),
                            ])
                            ->collapsible()
                            ->defaultItems(0)
                            ->columnSpanFull(),
                    ]),
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('title')
            ->reorderable('sort_order')
            ->columns([
                TextColumn::make('sort_order')
                    ->label('#')
                    ->numeric()
                    ->sortable()
                    ->width('50px'),
                TextColumn::make('title')
                    ->label(fn () => __('admin.fields.title'))
                    ->formatStateUsing(fn ($state, PageSection $record): string => match (app()->getLocale()) {
                        'ar' => $record->title_ar ?: ($record->title_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->title_de ?: ''),
                        default => $record->title_de ?: (string) $state,
                    })
                    ->searchable()
                    ->weight('bold')
                    ->description(fn (PageSection $record): string => $record->content_de['headline'] ?? ($record->content['headline'] ?? '')),
                TextColumn::make('section_type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->color('danger')
                    ->searchable(),
                ToggleColumn::make('is_active')
                    ->label(fn () => __('admin.fields.active')),
                TextColumn::make('updated_at')
                    ->label(fn () => __('admin.fields.updated_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->headerActions([
                CreateAction::make()
                    ->label(fn () => static::t('Neuen Bereich hinzufügen', 'Add New Section', 'إضافة قسم جديد'))
                    ->icon('heroicon-o-plus-circle'),
            ])
            ->recordActions([
                Action::make('preview')
                    ->label(fn () => __('admin.actions.view_live'))
                    ->icon('heroicon-o-arrow-top-right-on-square')
                    ->color('gray')
                    ->tooltip(fn () => static::t('Seite live auf der Website ansehen', 'Preview this page on frontend', 'معاينة الصفحة مباشرة'))
                    ->url(fn (PageSection $record): string => \App\Filament\Resources\Pages\PageResource::frontendUrl($record->page ?? new \App\Models\Page(['slug' => 'home']), true), shouldOpenInNewTab: true),

                Action::make('duplicate')
                    ->label(fn () => static::t('Duplizieren', 'Duplicate', 'نسخ'))
                    ->icon('heroicon-o-document-duplicate')
                    ->color('info')
                    ->requiresConfirmation()
                    ->modalHeading(fn () => static::t('Bereich duplizieren', 'Duplicate Section', 'نسخ القسم'))
                    ->modalDescription(fn () => static::t(
                        'Möchten Sie diesen Bereich wirklich duplizieren?',
                        'Are you sure you want to duplicate this section? A copy will be added to this page.',
                        'هل أنت متأكد من نسخ هذا القسم؟'
                    ))
                    ->action(function (PageSection $record): void {
                        $replica = $record->replicate();
                        $replica->title = $record->title . ' (Copy)';
                        $replica->sort_order = $record->sort_order + 1;
                        $replica->save();

                        Notification::make()
                            ->title(static::t('Bereich dupliziert', 'Section Duplicated', 'تم نسخ القسم'))
                            ->success()
                            ->send();
                    }),

                EditAction::make(),

                DeleteAction::make()
                    ->requiresConfirmation(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make()
                        ->requiresConfirmation(),
                ]),
            ]);
    }
}
