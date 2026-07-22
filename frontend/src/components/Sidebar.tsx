import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  ClipboardList, 
  CreditCard, 
  User as UserIcon, 
  LogOut, 
  ChefHat 
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const ownerLinks = [
    { to: '/owner', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/owner/customers', label: 'Customers', icon: <Users size={20} /> },
    { to: '/owner/plans', label: 'Tiffin Plans', icon: <ClipboardList size={20} /> },
    { to: '/owner/payments', label: 'Payments', icon: <CreditCard size={20} /> },
    { to: '/owner/profile', label: 'Profile', icon: <UserIcon size={20} /> },
  ];

  const customerLinks = [
    { to: '/customer', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/customer/plan', label: 'Current Plan', icon: <ClipboardList size={20} /> },
    { to: '/customer/payments', label: 'Payment History', icon: <CreditCard size={20} /> },
    { to: '/customer/profile', label: 'My Profile', icon: <UserIcon size={20} /> },
  ];

  const links = user.role === 'owner' ? ownerLinks : customerLinks;

  return (
    <aside 
      className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-slate-800 bg-slate-900 text-slate-100 transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md">
        <div className="flex items-center gap-2 font-bold text-xl text-indigo-400">
          <ChefHat className="animate-pulse" />
          <span>TiffinFlow</span>
        </div>
        <button 
          onClick={toggleSidebar} 
          className="rounded-lg p-1 hover:bg-slate-800 md:hidden"
        >
          &times;
        </button>
      </div>

      <nav className="mt-6 space-y-1 px-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/owner' || link.to === '/customer'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 hover:bg-slate-800 hover:text-white ${
                isActive 
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30' 
                  : 'text-slate-400'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="absolute bottom-0 w-full p-4 border-t border-slate-800 bg-slate-950/20">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="truncate">
            <p className="text-sm font-semibold truncate text-slate-200">{user.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-all duration-200"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
