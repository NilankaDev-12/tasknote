import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-10">
      <div className="font-semibold text-lg tracking-tight">NoteApp</div>
      <div className="flex gap-6 items-center text-sm">
        <Link to="/" className="hover:text-gray-600 transition-colors">All Notes</Link>
        <Link to="/my-notes" className="hover:text-gray-600 transition-colors">My Notes</Link>
        {user.role === 'admin' && (
          <Link to="/admin" className="font-medium text-blue-600 hover:text-blue-800 transition-colors">Admin Dashboard</Link>
        )}
        <button onClick={handleLogout} className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors">
          Logout
        </button>
      </div>
    </nav>
  );
}