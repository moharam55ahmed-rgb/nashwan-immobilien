<?php

namespace Database\Seeders;

use App\Models\LocalContact;
use App\Models\Page;
use App\Models\Property;
use App\Models\ServiceFormField;
use Illuminate\Database\Seeder;

class ArabicContentSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Arabic translations for Local Contacts
        $contactMap = [
            'Hockenheim' => [
                'area_name_ar' => 'هوكنهايم',
                'agent_name_ar' => 'نشوان درمان',
                'agent_role_ar' => 'المالك، نشوان وشركاه للعقارات',
                'address_ar' => 'هينتر دين بيرغن 14A، 68766 هوكنهايم',
                'description_ar' => 'المقر الرئيسي والوساطة العقارية الأساسية',
            ],
            'Schwetzingen' => [
                'area_name_ar' => 'شفيتسينغن',
                'agent_name_ar' => 'نشوان درمان',
                'agent_role_ar' => 'المالك، نشوان وشركاه للعقارات',
                'address_ar' => 'شفيتسينغن والمنطقة المحيطة',
                'description_ar' => 'العقارات السكنية والتاريخية',
            ],
            'Walldorf / Wiesloch' => [
                'area_name_ar' => 'فالدورف / فيسلوخ',
                'agent_name_ar' => 'نشوان درمان',
                'agent_role_ar' => 'المالك، نشوان وشركاه للعقارات',
                'address_ar' => 'فالدورف وفيسلوخ',
                'description_ar' => 'العقارات التجارية ومنازل العائلات',
            ],
            'Ketsch' => [
                'area_name_ar' => 'كيتش',
                'agent_name_ar' => 'نشوان درمان',
                'agent_role_ar' => 'المالك، نشوان وشركاه للعقارات',
                'address_ar' => 'كيتش، راين-نيكار-كرايس',
                'description_ar' => 'الأراضي ومنازل العائلة الواحدة',
            ],
            'Mannheim & Heidelberg' => [
                'area_name_ar' => 'مانهايم وهايدلبرغ',
                'agent_name_ar' => 'نشوان درمان',
                'agent_role_ar' => 'المالك، نشوان وشركاه للعقارات',
                'address_ar' => 'منطقة المتروبوليتان الكبرى',
                'description_ar' => 'الشقق والاستثمارات الحضرية',
            ],
            'Other location' => [
                'area_name_ar' => 'منطقة أخرى',
                'agent_name_ar' => 'نشوان درمان',
                'agent_role_ar' => 'المالك، نشوان وشركاه للعقارات',
                'address_ar' => 'راين-نيكار-كرايس وما حولها',
                'description_ar' => 'تغطية عامة من فريق المكتب',
            ],
        ];

        foreach ($contactMap as $enName => $arData) {
            $contact = LocalContact::where('area_name', $enName)->first();
            if ($contact && empty($contact->area_name_ar)) {
                $contact->update($arData);
            }
        }

        // 2. Seed Arabic translations for Properties
        $categoryAr = [
            'House' => 'منزل',
            'Apartment' => 'شقة',
            'Villa' => 'فيلا',
            'Commercial' => 'تجاري',
            'Land' => 'أرض',
            'Townhouse' => 'تاون هاوس',
        ];
        $cityAr = [
            'Hockenheim' => 'هوكنهايم',
            'Schwetzingen' => 'شفيتسينغن',
            'Walldorf' => 'فالدورف',
            'Wiesloch' => 'فيسلوخ',
            'Ketsch' => 'كيتش',
            'Mannheim' => 'مانهايم',
            'Heidelberg' => 'هايدلبرغ',
        ];
        $conditionAr = [
            'First occupancy (Erstbezug)' => 'أول سكن (جديد تماماً)',
            'New (Neuwertig)' => 'جديد',
            'Like new (Sehr gepflegt)' => 'شبه جديد (بحالة ممتازة)',
            'Well maintained (Gepflegt)' => 'بحالة جيدة ومُعتنى به',
            'Partially renovated (Teilrenoviert)' => 'مُجدّد جزئياً',
            'Needs renovation (Renovierungsbedürftig)' => 'يحتاج إلى تجديد',
        ];
        $titleArMap = [
            'detached-house-sample' => 'منزل منفصل فاخر مع حديقة خاصة',
            'city-apartment-sample' => 'شقة حديثة في وسط المدينة',
            'townhouse-sample' => 'تاون هاوس عائلي عصري',
        ];

        foreach (Property::all() as $prop) {
            if (empty($prop->title_ar)) {
                $cat = $categoryAr[$prop->property_category] ?? 'عقار';
                $city = $cityAr[$prop->city] ?? ($prop->city ?: 'هوكنهايم');
                $prop->update([
                    'title_ar' => $titleArMap[$prop->slug] ?? "{$cat} مميز في {$city} — {$prop->title}",
                    'property_category_ar' => $cat,
                    'city_ar' => $city,
                    'region_ar' => 'راين-نيكار-كرايس',
                    'address_ar' => $prop->address ? "{$prop->address}، {$city}" : $city,
                    'condition_ar' => $conditionAr[$prop->condition] ?? $prop->condition,
                    'heating_type_ar' => $prop->heating_type === 'Heat pump' ? 'مضخة حرارية' : ($prop->heating_type ?: 'تدفئة مركزية'),
                    'formatted_price_ar' => $prop->formatted_price,
                    'description_ar' => $prop->description_ar ?: "عقار مميز بمساحة معيشة {$prop->living_area} م² وعدد {$prop->rooms} غرف في {$city}، يتميز بموقع هادئ ومواصفات عالية الجودة بإشراف نشوان وشركاه للعقارات.",
                ]);
            }
        }

        // 3. Seed Arabic translations for Pages
        $pageTitlesAr = [
            'home' => 'الرئيسية — نشوان وشركاه للعقارات',
            'about' => 'من نحن — نشوان وشركاه للعقارات',
            'contact' => 'تواصل معنا — نشوان وشركاه للعقارات',
            'privacy' => 'سياسة الخصوصية',
            'imprint' => 'البيانات القانونية (Impressum)',
            'impressum' => 'البيانات القانونية (Impressum)',
        ];

        foreach (Page::all() as $page) {
            if (empty($page->title_ar) && isset($pageTitlesAr[$page->slug])) {
                $page->update([
                    'title_ar' => $pageTitlesAr[$page->slug],
                    'meta_title_ar' => $pageTitlesAr[$page->slug],
                ]);
            }
        }

        // 4. Seed Arabic translations for Service Form Fields
        $arConditions = [
            'أول سكن (جديد تماماً)',
            'جديد',
            'شبه جديد (بحالة ممتازة)',
            'بحالة جيدة ومُعتنى به',
            'مُجدّد جزئياً',
            'يحتاج إلى تجديد',
        ];
        $arPropTypes = [
            'منزل لعائلة واحدة',
            'منزل لعائلتين',
            'مبنى متعدد العائلات',
            'شقة تمليك',
            'منزل متلاصق (تاون هاوس)',
            'منزل شبه منفصل',
            'بنغالو',
            'عقار تجاري',
            'أرض / قطعة بناء',
            'أخرى',
        ];

        $fieldArMap = [
            'address' => ['الموقع والمعلومات الأساسية', 'عنوان العقار', 'الشارع، رقم المبنى، الرمز البريدي، المدينة', null, null],
            'year_built' => ['الموقع والمعلومات الأساسية', 'سنة البناء', 'مثال: 1995', null, null],
            'living_area' => ['الموقع والمعلومات الأساسية', 'مساحة المعيشة (م²)', 'المساحة بالمتر المربع', null, null],
            'plot_area' => ['الموقع والمعلومات الأساسية', 'مساحة الأرض (م²)', 'المساحة بالمتر المربع', null, null],
            'rooms' => ['الغرف ومواصفات المبنى', 'عدد الغرف', 'مثال: 5', null, null],
            'bathrooms' => ['الغرف ومواصفات المبنى', 'عدد الحمامات', 'مثال: 2', null, null],
            'floors' => ['الغرف ومواصفات المبنى', 'عدد الطوابق', 'مثال: 2', null, null],
            'has_basement' => ['الغرف ومواصفات المبنى', 'قبو / بدروم', null, null, null],
            'has_garage' => ['الغرف ومواصفات المبنى', 'جراج / موقف سيارات', null, null, null],
            'has_balcony' => ['الغرف ومواصفات المبنى', 'شرفة / بلكونة', null, null, null],
            'condition' => ['الحالة والتجديدات', 'الحالة العامة للعقار', 'اختر حالة العقار', null, $arConditions],
            'roof_status' => ['الحالة والتجديدات', 'حالة السقف', 'آخر تجديد / الحالة الحالية', null, null],
            'windows_status' => ['الحالة والتجديدات', 'حالة النوافذ', 'آخر تجديد / الحالة الحالية', null, null],
            'heating_status' => ['الحالة والتجديدات', 'حالة التدفئة', 'آخر تجديد / الحالة الحالية', null, null],
            'energy_certificate_info' => ['الحالة والتجديدات', 'معلومات شهادة الطاقة', 'مثال: نوع الشهادة وفئة الطاقة', 'يمكنك رفع شهادة الطاقة نفسها في الخطوة الرابعة.', null],
            'usage' => ['الاستخدام الحالي', 'الاستخدام الحالي للعقار', null, null, null],
            'considering_selling' => ['خطط البيع', 'هل تفكر في بيع العقار؟', null, null, null],
            'full_name' => ['بيانات التواصل', 'الاسم الكامل', 'أدخل اسمك الكامل', null, null],
            'email' => ['بيانات التواصل', 'البريد الإلكتروني', 'name@example.com', null, null],
            'phone' => ['بيانات التواصل', 'رقم الهاتف', '+49 ...', null, null],
            'property_type' => ['تفاصيل العقار', 'نوع العقار', 'اختر نوع العقار', null, $arPropTypes],
            'additional_info' => ['معلومات إضافية', 'معلومات إضافية', 'أخبرنا بأي تفاصيل إضافية مثل التجديدات أو المميزات الخاصة أو الجدول الزمني المفضل.', 'اختياري', null],
            'max_budget' => ['الميزانية والمساحة', 'الحد الأقصى للميزانية (€)', 'مثال: 1,200 أو 450,000', null, null],
            'min_rooms' => ['الميزانية والمساحة', 'الحد الأدنى لعدد الغرف', 'مثال: 3', null, null],
            'min_living_area' => ['الميزانية والمساحة', 'الحد الأدنى لمساحة المعيشة (م²)', 'المساحة بالمتر المربع', null, null],
            'adults_count' => ['الأسرة والمتطلبات', 'عدد البالغين', 'مثال: 2', null, null],
            'children_count' => ['الأسرة والمتطلبات', 'عدد الأطفال', 'مثال: 1', null, null],
            'desired_move_in_date' => ['الأسرة والمتطلبات', 'تاريخ الانتقال المفضل', 'DD.MM.YYYY', null, null],
            'has_pets' => ['الأسرة والمتطلبات', 'هل يُسمح بالحيوانات الأليفة؟', null, null, null],
            'has_parking' => ['الأسرة والمتطلبات', 'موقف سيارات / جراج مطلوب؟', null, null, null],
            'has_terrace' => ['الأسرة والمتطلبات', 'تراس مطلوب؟', null, null, null],
            'has_elevator' => ['الأسرة والمتطلبات', 'مصعد مطلوب؟', null, null, null],
            'net_income' => ['التفاصيل المالية', 'صافي دخل الأسرة الشهري / رأس المال (€)', 'المبلغ باليورو شهرياً', null, null],
        ];

        foreach (ServiceFormField::all() as $field) {
            if (empty($field->label_ar) && isset($fieldArMap[$field->field_key])) {
                $m = $fieldArMap[$field->field_key];
                $field->update([
                    'section_title_ar' => $m[0],
                    'label_ar' => $m[1],
                    'placeholder_ar' => $m[2],
                    'helper_text_ar' => $m[3],
                    'options_ar' => $m[4],
                ]);
            }
        }
    }
}
