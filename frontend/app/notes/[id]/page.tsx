'use client';

import { use, useEffect, useState } from 'react';
import { useAuth } from '../../auth-context';

const API = 'http://127.0.0.1:8000/api';

const HEADERS = {
  'Accept': 'application/json',
};

const POST_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

interface Note {
  id: number;
  title: string;
  body: string | null;
  is_pinned: boolean;
  is_shared: boolean;
  color: string;
  created_at: string;
  updated_at: string;
}

interface Comment {
  id: number;
  body: string;
  created_at: string;
  updated_at: string;
  user: { id: number; name: string };
}

export default function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, isLoading: authLoading } = useAuth();
  const [note, setNote] = useState<Note | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [color, setColor] = useState('#ffffff');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [commentBody, setCommentBody] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = '/login';
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const [noteResponse, commentsResponse] = await Promise.all([
          fetch(`${API}/notes/${id}`, { headers: HEADERS }),
          fetch(`${API}/comments/${id}`, { headers: HEADERS }),
        ]);

        if (noteResponse.ok) {
          const data = await noteResponse.json();
          setNote(data);
          setTitle(data.title);
          setBody(data.body || '');
          setIsPinned(data.is_pinned);
          setIsShared(data.is_shared);
          setColor(data.color);
        }

        if (commentsResponse.ok) {
          const commentsData = await commentsResponse.json();
          setComments(commentsData.data || commentsData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load note');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, user]);

  const handleSave = async () => {
    if (!user) return;

    try {
      const response = await fetch(`${API}/notes/${note?.id}`, {
        method: 'PATCH',
        headers: { ...POST_HEADERS, 'X-User-ID': String(user.id) },
        body: JSON.stringify({ title, body, is_pinned: isPinned, is_shared: isShared, color }),
      });

      if (response.ok) {
        const data = await response.json();
        setNote(data);
        setIsEditing(false);
        setSuccess('Note updated successfully');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to update note');
      }
    } catch (error) {
      console.error('Error updating note:', error);
      setError('Failed to update note');
    }
  };

  const handleDelete = async () => {
    if (!user || !note) return;
    if (!confirm('Are you sure you want to delete this note? This action cannot be undone.')) return;

    try {
      const response = await fetch(`${API}/notes/${note.id}`, {
        method: 'DELETE',
        headers: { ...HEADERS, 'X-User-ID': String(user.id) },
      });

      if (response.ok) {
        window.location.href = '/';
      } else {
        setError('Failed to delete note');
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      setError('Failed to delete note');
    }
  };

  const handleAddComment = async () => {
    if (!user || !commentBody.trim()) return;

    try {
      const response = await fetch(`${API}/comments/${id}`, {
        method: 'POST',
        headers: { ...POST_HEADERS, 'X-User-ID': String(user.id) },
        body: JSON.stringify({ body: commentBody }),
      });

      if (response.ok) {
        const comment = await response.json();
        setComments([...comments, comment]);
        setCommentBody('');
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to add comment');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      setError('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!user) return;
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const response = await fetch(`${API}/comments/${commentId}`, {
        method: 'DELETE',
        headers: { ...HEADERS, 'X-User-ID': String(user.id) },
      });

      if (response.ok) {
        setComments(comments.filter((comment) => comment.id !== commentId));
      } else {
        setError('Failed to delete comment');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      setError('Failed to delete comment');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!note) {
    return <div className="flex items-center justify-center min-h-screen">Note not found</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-md p-4">
        <div className="mb-6"><h2 className="text-xl font-bold text-gray-800">Notes</h2></div>
        <nav className="space-y-2">
          <a href="/" className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">All Notes</a>
          <a href="/notes/create" className="block rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm">+ New Note</a>
        </nav>
        <div className="mt-8">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Pinned</h3>
          <div className="space-y-1">
            {note.is_pinned && (
              <a href={`/notes/${note.id}`} className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">{note.title}</a>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-lg bg-white p-6 shadow-md">
            <div className="mb-6 flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-800">Edit Note</h1>
              <button onClick={handleDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors shadow-sm">Delete</button>
            </div>

            {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}
            {success && <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600">{success}</div>}

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-2 text-lg font-semibold text-black focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-colors" />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">Content</label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12}
                className="w-full rounded-lg border border-gray-300 p-2 text-sm text-black focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-colors" />
            </div>

            <div className="mb-4 flex items-center space-x-4">
              <label className="flex items-center">
                <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)}
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-gray-700">Pinned</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" checked={isShared} onChange={(e) => setIsShared(e.target.checked)}
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-gray-700">Shared</span>
              </label>
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-700">Color:</label>
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border border-gray-300" />
              </div>
            </div>

            <div className="mb-6 flex justify-end space-x-2">
              <button onClick={() => setIsEditing(!isEditing)}
                className="rounded-lg bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 transition-colors shadow-sm">
                {isEditing ? 'Cancel' : 'Edit'}
              </button>
              <button onClick={handleSave} disabled={!isEditing}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50">Save</button>
            </div>

            <div className="border-t pt-6">
              <h2 className="mb-4 text-xl font-bold text-gray-800">Comments</h2>
              <div className="mb-4">
                <textarea value={commentBody} onChange={(e) => setCommentBody(e.target.value)} rows={3}
                  placeholder="Add a comment..."
                  className="w-full rounded-lg border border-gray-300 p-2 text-sm text-black focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-colors" />
                <button onClick={handleAddComment} disabled={!commentBody.trim()}
                  className="mt-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">Add Comment</button>
              </div>
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="rounded-lg border p-4 bg-gray-50">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-800">{comment.user?.name || 'Anonymous'}</span>
                      <button onClick={() => handleDeleteComment(comment.id)} className="text-sm text-red-600 hover:text-red-800 transition-colors">Delete</button>
                    </div>
                    <p className="text-sm text-gray-700">{comment.body}</p>
                    <span className="mt-2 text-xs text-gray-500">{new Date(comment.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
