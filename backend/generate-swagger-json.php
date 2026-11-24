<?php

require __DIR__ . '/vendor/autoload.php';

use Symfony\Component\Yaml\Yaml;

$yamlFile = dirname(__DIR__) . '/docs/openapi.yaml';

if (! file_exists($yamlFile)) {
    echo "docs/openapi.yaml not found!\n";
    exit(1);
}

$data = Yaml::parseFile($yamlFile);
$jsonPath = __DIR__ . '/storage/api-docs/api-docs.json';

if (! is_dir(dirname($jsonPath))) {
    mkdir(dirname($jsonPath), 0755, true);
}

file_put_contents($jsonPath, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
echo "Successfully generated " . $jsonPath . " (" . strlen(json_encode($data)) . " bytes)\n";
