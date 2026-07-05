<?php

namespace App\Http\Controllers\Notes;

use App\Http\Controllers\Controller;
use App\Models\Note;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function search(Request $request)
    {
        $userId = $request->header('X-User-ID');
        if (!$userId) {
            return response()->json(['message' => 'X-User-ID header required'], 400);
        }

        $query = $request->input('q');

        if (!$query) {
            return response()->json(['error' => 'Query parameter is required'], 400);
        }

        $notes = Note::where('user_id', $userId)
            ->where(function ($q) use ($query) {
                $q->where('title', 'LIKE', "%{$query}%")
                  ->orWhere('body', 'LIKE', "%{$query}%");
            })
            ->with('user:id,name')
            ->paginate(20);

        return response()->json($notes);
    }
}
