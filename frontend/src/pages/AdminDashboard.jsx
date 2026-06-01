import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const notesRes = await api.get('/notes/getAllNotes');
        setNotes(notesRes.data.notes);
        
        const usersRes = await api.get('/auth/getAllUsers'); 
        setUsers(usersRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAdminData();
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
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Admin Control Panel</h1>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white p-5 border rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4 flex items-center justify-between">
              Registered Users
              <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">{users.length}</span>
            </h2>
            <div className="flex flex-col gap-3">
              {users.length > 0 ? users.map(user => (
                <div key={user._id} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
                  <span className="font-medium">{user.username}</span>
                  <span className="text-gray-500 text-xs">{user.role}</span>
                </div>
              )) : (
                <p className="text-sm text-gray-500">No users found.</p>
              )}
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Content Moderation</h2>
          <div className="flex flex-col gap-4">
            {notes.map(note => (
              <div key={note._id} className="bg-white p-5 border rounded-lg shadow-sm flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <h3 className="font-semibold">{note.title}</h3>
                  <p className="text-gray-600 text-sm truncate max-w-md">{note.content}</p>
                </div>
                <button 
                  onClick={() => adminDelete(note._id)}
                  className="shrink-0 bg-red-50 text-red-600 px-3 py-1.5 rounded-md text-sm font-medium hover:bg-red-100 transition-colors"
                >
                  Delete Post
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}