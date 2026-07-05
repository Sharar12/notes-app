'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../auth-context';

const API = 'http://127.0.0.1:8000/api';

const HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

export default function CreateNotePage() {
  const { user, isLoading: authLoading } = useAuth();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [color, setColor] = useState('#ffffff');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = '/login';
    }
  }, [user, authLoading]);

  if (authLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(`${API}/notes`, {
        method: 'POST',
        headers: { ...HEADERS, 'X-User-ID': String(user.id) },
        body: JSON.stringify({ title, body, is_pinned: isPinned, is_shared: isShared, color }),
      });

      if (response.ok) {
        const data = await response.json();
        window.location.href = `/notes/${data.id}`;
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to create note');
      }
    } catch (error) {
      console.error('Error creating note:', error);
      setError('Failed to create note');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-md p-4">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">Notes</h2>
        </div>
        <nav className="space-y-2">
          <a href="/" className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">All Notes</a>
          <a href="/notes/create" className="block rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm">+ New Note</a>
        </nav>
      </aside>

      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-lg bg-white p-6 shadow-md">
            <h1 className="mb-6 text-2xl font-bold text-gray-800">New Note</h1>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
                  className="w-full rounded-lg border border-gray-300 p-2 text-lg font-semibold text-black focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-colors" />
              </div>

              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-gray-700">Content</label>
                <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12} required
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

              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => window.location.href = '/'}
                  className="rounded-lg bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 transition-colors shadow-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50">
                  {isSubmitting ? 'Creating...' : 'Create Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
