<?php

namespace App\Http\Controllers\Notes;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Note;
use App\Models\User;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(Note $note)
    {
        $comments = $note->comments()
            ->with('user:id,name')
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($comments);
    }

    public function store(Request $request, Note $note)
    {
        $userId = $request->header('X-User-ID');
        if (!$userId) {
            return response()->json(['message' => 'X-User-ID header required'], 400);
        }

        $validated = $request->validate([
            'body' => 'required|string|max:1000',
        ]);

        $comment = Comment::create([
            'user_id' => $userId,
            'note_id' => $note->id,
            ...$validated,
        ]);

        $comment->load('user:id,name');

        return response()->json($comment, 201);
    }

    public function update(Request $request, Comment $comment)
    {
        $comment->load('user:id,name');

        $validated = $request->validate([
            'body' => 'required|string|max:1000',
        ]);

        $comment->update($validated);

        $comment->load('user:id,name');

        return response()->json($comment);
    }

    public function destroy(Comment $comment)
    {
        $comment->delete();

        return response()->json(null, 204);
    }
}
