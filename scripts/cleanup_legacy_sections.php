<?php
require 'backend/vendor/autoload.php';
$app = require_once 'backend/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$deleted = \App\Models\PageSection::where('page_id', 2)->whereIn('id', [10, 11, 12])->delete();
echo "Cleaned up {$deleted} legacy duplicate sections from About Us page.\n";

$remaining = \App\Models\PageSection::where('page_id', 2)->orderBy('sort_order')->get();
foreach ($remaining as $s) {
    echo "ID: {$s->id} | sort: {$s->sort_order} | type: {$s->section_type} | title: {$s->title}\n";
}
