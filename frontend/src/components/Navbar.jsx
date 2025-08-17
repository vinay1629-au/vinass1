import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ brand = 'RoadWatch Admin' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="bg-blue-600 text-white px-4 py-3">
      <div className="max-w-5xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-semibold">{brand}</Link>
        <div className="flex gap-3 items-center">
          {user?.token ? (
            <>
              <Link to="/tasks" className="hover:underline">Challans</Link>
              <Link to="/profile" className="hover:underline">Driver Profile</Link>
              <button
                onClick={handleLogout}
                className="bg-black/20 hover:bg-black/30 px-3 py-1 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="bg-black/20 hover:bg-black/30 px-3 py-1 rounded">Login</Link>
              <Link to="/register" className="bg-black/20 hover:bg-black/30 px-3 py-1 rounded">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
