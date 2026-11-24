<?php

namespace App\Http\Controllers\Api\V1;

/**
 * @OA\Info(
 *     version="1.0.0",
 *     title="Nashwan Immobilien REST API",
 *     description="Production REST API for Nashwan Immobilien real estate platform, powering Next.js client website, multi-step valuation/requests forms, and Client Portal.",
 *     @OA\Contact(
 *         name="Nashwan & Partner Immobilien",
 *         email="info@nashwan-immobilien.de",
 *         url="https://nashwan-immobilien.de"
 *     )
 * )
 *
 * @OA\Server(
 *     url=L5_SWAGGER_CONST_HOST,
 *     description="Nashwan Immobilien API Server"
 * )
 *
 * @OA\SecurityScheme(
 *     securityScheme="sanctum",
 *     type="http",
 *     scheme="bearer",
 *     bearerFormat="JWT",
 *     description="Enter Sanctum bearer token in format: Bearer <token>"
 * )
 */
class OpenApiInfo
{
}
