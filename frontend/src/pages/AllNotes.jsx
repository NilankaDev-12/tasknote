import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function AllNotes() {
  const [notes, setNotes] = useState([]);
  const { user } = useContext(AuthContext);

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes/getAllNotes');
      setNotes(res.data.notes);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const adminDelete = async (id) => {
    try {
      await api.delete(`/notes/adminDeleteNote/${id}`);
      setNotes(notes.filter(n => n._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Global Feed</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {notes.map(note => (
          <div key={note._id} className="bg-white p-5 border rounded-lg shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-lg mb-2">{note.title}</h3>
              <p className="text-gray-600 text-sm whitespace-pre-wrap">{note.content}</p>
            </div>
            {user?.role === 'admin' && (
              <div className="mt-4 flex justify-end">
                <button 
                  onClick={() => adminDelete(note._id)}
                  className="text-red-500 text-sm hover:underline"
                >
                  Admin Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {notes.length === 0 && <p className="text-gray-500">No notes available.</p>}
    </div>
  );
}