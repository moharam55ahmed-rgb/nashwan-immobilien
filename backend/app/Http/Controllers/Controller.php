<?php

namespace App\Http\Controllers;

use OpenApi\Attributes as OA;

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
 *     url="http://localhost:8000/api/v1",
 *     description="Local Development API Server"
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
#[OA\Info(
    version: "1.0.0",
    description: "Production REST API for Nashwan Immobilien real estate platform, powering Next.js client website, multi-step valuation/requests forms, and Client Portal.",
    title: "Nashwan Immobilien REST API",
    contact: new OA\Contact(name: "Nashwan & Partner Immobilien", email: "info@nashwan-immobilien.de", url: "https://nashwan-immobilien.de")
)]
#[OA\Server(url: "http://localhost:8000/api/v1", description: "Local Development API Server")]
#[OA\SecurityScheme(
    securityScheme: "sanctum",
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT"
)]
abstract class Controller
{
    //
}
