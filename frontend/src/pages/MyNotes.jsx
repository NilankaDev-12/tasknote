import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function MyNotes() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [editingId, setEditingId] = useState(null);

  const fetchMyNotes = async () => {
    try {
      const res = await api.get('/notes/getNotes');
      setNotes(res.data.notes);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyNotes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/notes/updateNote/${editingId}`, form);
      } else {
        await api.post('/notes/createNote', form);
      }
      setForm({ title: '', content: '' });
      setEditingId(null);
      fetchMyNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (note) => {
    setForm({ title: note.title, content: note.content });
    setEditingId(note._id);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notes/deleteNote/${id}`);
      setNotes(notes.filter(n => n._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const cancelEdit = () => {
    setForm({ title: '', content: '' });
    setEditingId(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 flex flex-col md:flex-row gap-8">
      <div className="w-full md:w-1/3">
        <div className="bg-white p-5 border rounded-lg shadow-sm sticky top-24">
          <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Note' : 'New Note'}</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Title"
              className="border p-2 rounded-md focus:outline-none focus:border-black"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Write your thoughts..."
              className="border p-2 rounded-md h-32 resize-none focus:outline-none focus:border-black"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="bg-black text-white p-2 rounded-md flex-1 hover:bg-gray-800">
                {editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit} className="bg-gray-200 text-black p-2 rounded-md hover:bg-gray-300">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="w-full md:w-2/3">
        <h2 className="text-2xl font-bold mb-6">My Workspace</h2>
        <div className="grid gap-4">
          {notes.map(note => (
            <div key={note._id} className="bg-white p-5 border rounded-lg shadow-sm">
              <h3 className="font-semibold text-lg mb-2">{note.title}</h3>
              <p className="text-gray-600 text-sm mb-4 whitespace-pre-wrap">{note.content}</p>
              <div className="flex gap-4">
                <button onClick={() => handleEdit(note)} className="text-sm font-medium hover:underline">Edit</button>
                <button onClick={() => handleDelete(note._id)} className="text-sm font-medium text-red-500 hover:underline">Delete</button>
              </div>
            </div>
          ))}
          {notes.length === 0 && <p className="text-gray-500">You haven't written any notes yet.</p>}
        </div>
      </div>
    </div>
  );
}