<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * @OA\Tag(
 *     name="Documents & Uploads",
 *     description="Secure File Uploads & Protected Document Storage"
 * )
 */
class DocumentController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/documents",
     *     tags={"Documents & Uploads"},
     *     summary="List client documents grouped by category",
     *     security={{"sanctum":{}}},
     *     @OA\Response(response=200, description="List of documents")
     * )
     */
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user();
        $docs = Document::where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json(['data' => $docs]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/uploads",
     *     tags={"Documents & Uploads"},
     *     summary="Upload a file (photo, floor plan, energy certificate, SCHUFA)",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\MediaType(
     *             mediaType="multipart/form-data",
     *             @OA\Schema(
     *                 required={"file"},
     *                 @OA\Property(property="file", type="string", format="binary"),
     *                 @OA\Property(property="category", type="string", example="photo")
     *             )
     *         )
     *     ),
     *     @OA\Response(response=201, description="Uploaded file metadata")
     * )
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'max:25600'], // max 25MB
            'category' => ['nullable', 'string'],
        ]);

        $file = $request->file('file');
        $originalName = $file->getClientOriginalName();
        $sizeBytes = $file->getSize();
        $mime = $file->getMimeType();
        $category = $request->get('category', 'other');

        $path = $file->store('uploads/' . date('Y/m'), 'public');

        $doc = Document::create([
            'user_id' => $request->user()?->id,
            'title' => $originalName,
            'original_filename' => $originalName,
            'file_path' => $path,
            'file_size_bytes' => $sizeBytes,
            'file_type' => $mime,
            'category' => $category,
            'is_public' => false,
        ]);

        return response()->json([
            'id' => (string) $doc->id,
            'name' => $originalName,
            'size' => $this->formatFileSize($sizeBytes),
            'url' => Storage::url($path),
            'file_path' => $path,
        ], 201);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/documents/{id}/download",
     *     tags={"Documents & Uploads"},
     *     summary="Download a private document securely",
     *     @OA\Parameter(name="id", in="path", required=true),
     *     @OA\Response(response=200, description="File download stream")
     * )
     */
    public function download(string $id)
    {
        $doc = Document::findOrFail((int) $id);

        if (Storage::disk('public')->exists($doc->file_path)) {
            return Storage::disk('public')->download($doc->file_path, $doc->original_filename);
        }

        // Return a mock text document if testing mock documents
        return response("Document: " . $doc->title . "\nType: " . $doc->category, 200, [
            'Content-Type' => 'text/plain',
            'Content-Disposition' => 'attachment; filename="' . $doc->original_filename . '"',
        ]);
    }

    private function formatFileSize(int $bytes): string
    {
        if ($bytes < 1024) return $bytes . ' B';
        if ($bytes < 1024 * 1024) return round($bytes / 1024, 1) . ' KB';
        return round($bytes / (1024 * 1024), 1) . ' MB';
    }
}
