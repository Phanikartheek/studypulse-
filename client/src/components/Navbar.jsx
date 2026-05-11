import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiCalendar, FiBarChart2, FiHome, FiPlusCircle } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-dark px-6 py-3 flex items-center justify-between border-b">
      <Link to="/" className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">SP</div>
        <span className="text-xl font-bold text-gradient tracking-tight">StudyPulse</span>
      </Link>

      <div className="hidden md:flex space-x-6">
        <NavLink to="/" icon={<FiHome />} label="Dashboard" />
        <NavLink to="/add-schedule" icon={<FiPlusCircle />} label="Plan Day" />
        <NavLink to="/history" icon={<FiCalendar />} label="History" />
        <NavLink to="/analytics" icon={<FiBarChart2 />} label="Stats" />
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex flex-col items-end text-sm hidden sm:block">
          <span className="font-medium text-slate-200">{user.name}</span>
          <span className="text-xs text-indigo-400 font-semibold">🔥 {user.streak} Day Streak</span>
        </div>
        <button 
          onClick={handleLogout}
          className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 hover:text-red-400 transition-all text-slate-400"
          title="Logout"
        >
          <FiLogOut />
        </button>
      </div>
    </nav>
  );
};

const NavLink = ({ to, icon, label }) => (
  <Link 
    to={to} 
    className="flex items-center space-x-2 text-slate-400 hover:text-indigo-400 transition-colors font-medium"
  >
    {icon}
    <span>{label}</span>
  </Link>
);

export default Navbar;
