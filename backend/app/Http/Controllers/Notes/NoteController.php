<?php

namespace App\Http\Controllers\Notes;

use App\Http\Controllers\Controller;
use App\Models\Note;
use App\Models\User;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->header('X-User-ID');
        if (!$userId) {
            return response()->json(['message' => 'X-User-ID header required'], 400);
        }

        $notes = Note::where('user_id', $userId)
            ->with('user:id,name')
            ->orderBy('is_pinned', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($notes);
    }

    public function store(Request $request)
    {
        $userId = $request->header('X-User-ID');
        if (!$userId) {
            return response()->json(['message' => 'X-User-ID header required'], 400);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'nullable|string',
            'is_pinned' => 'nullable|boolean',
            'is_shared' => 'nullable|boolean',
            'color' => 'nullable|string|max:7',
        ]);

        $note = Note::create([
            'user_id' => $userId,
            ...$validated,
        ]);

        return response()->json($note, 201);
    }

    public function show(Note $note)
    {
        $note->load('user:id,name');

        return response()->json($note);
    }

    public function update(Request $request, Note $note)
    {
        $note->load('user:id,name');

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'body' => 'sometimes|required|string',
            'is_pinned' => 'sometimes|nullable|boolean',
            'is_shared' => 'sometimes|nullable|boolean',
            'color' => 'sometimes|nullable|string|max:7',
        ]);

        $note->update($validated);

        $note->load('user:id,name');

        return response()->json($note);
    }

    public function destroy(Note $note)
    {
        $note->delete();

        return response()->json(null, 204);
    }

    public function move(Request $request, Note $note)
    {
        $note->update([
            'is_pinned' => $request->boolean('is_pinned'),
        ]);

        return response()->json($note);
    }
}
