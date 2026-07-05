'use client';

import { useEffect, useState } from 'react';
import { useAuth } from './auth-context';

const API = 'http://127.0.0.1:8000/api';

const HEADERS = {
  'Accept': 'application/json',
};

interface Note {
  id: number;
  title: string;
  body: string | null;
  is_pinned: boolean;
  is_shared: boolean;
  color: string;
  tags?: number[];
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    name: string;
  };
}

interface Tag {
  id: number;
  name: string;
  color: string;
}

export default function Home() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [filterTag, setFilterTag] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setPageLoading(false);
      window.location.href = '/login';
      return;
    }

    const fetchData = async () => {
      try {
        const [notesResponse, tagsResponse] = await Promise.all([
          fetch(`${API}/notes`, {
            headers: { ...HEADERS, 'X-User-ID': String(user.id) },
          }),
          fetch(`${API}/tags`),
        ]);

        if (notesResponse.ok) {
          const data = await notesResponse.json();
          setNotes(data.data || data);
        }

        if (tagsResponse.ok) {
          const tagsData = await tagsResponse.json();
          setTags(tagsData.data || tagsData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setPageLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading]);

  const filteredNotes = filterTag
    ? notes.filter((note) => note.tags?.includes(filterTag))
    : notes;

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-md p-4">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">Notes</h2>
        </div>

        <nav className="space-y-2">
          <a
            href="/"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            All Notes
          </a>
          <a
            href="/notes/create"
            className="block rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
          >
            + New Note
          </a>
        </nav>

        <div className="mt-8">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Tags</h3>
          <div className="space-y-1">
            {tags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => setFilterTag(filterTag === tag.id ? null : tag.id)}
                className={`w-full flex items-center space-x-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  filterTag === tag.id ? 'bg-gray-200 text-gray-800' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: tag.color }} />
                <span>{tag.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Pinned</h3>
          <div className="space-y-1">
            {notes.filter((note) => note.is_pinned).map((note) => (
              <a
                key={note.id}
                href={`/notes/${note.id}`}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {note.title}
              </a>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">{user?.name}'s Notes</h1>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors shadow-sm"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note, index) => (
            <a
              key={note.id}
              href={`/notes/${note.id}`}
              className="rounded-lg bg-white p-6 shadow-md hover:shadow-lg transition-all duration-300 animate-fadeIn"
              style={{
                borderLeft: `4px solid ${note.color}`,
                animationDelay: `${index * 50}ms`,
              }}
            >
              <h3 className="mb-2 text-lg font-semibold text-gray-800">{note.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-3">{note.body || 'No content'}</p>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  {(note.tags || []).map((tagId: number) => {
                    const tag = tags.find((t) => t.id === tagId);
                    return tag ? (
                      <span
                        key={tagId}
                        className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium"
                        style={{ backgroundColor: tag.color + '20', color: tag.color }}
                      >
                        {tag.name}
                      </span>
                    ) : null;
                  })}
                </div>
                <span className="text-xs text-gray-500">{new Date(note.created_at).toLocaleDateString()}</span>
              </div>
            </a>
          ))}
        </div>

        {filteredNotes.length === 0 && (
          <div className="mt-8 text-center">
            <p className="text-gray-500 text-lg">
              {filterTag ? 'No notes with this tag' : 'No notes yet. Create your first note!'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
