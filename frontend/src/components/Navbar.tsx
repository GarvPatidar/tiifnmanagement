import React from 'react';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  toggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ toggleSidebar }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 text-slate-100">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-2 hover:bg-slate-800 md:hidden text-slate-400 hover:text-slate-200"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold tracking-tight md:text-xl text-slate-200">
          Management Console
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:block text-right">
          <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">
            Logged In As
          </p>
          <p className="text-sm font-medium text-slate-300">
            {user?.email}
          </p>
        </div>
        <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-indigo-400 font-bold uppercase shadow-inner">
          {user?.name ? user.name.slice(0, 2) : 'TF'}
        </div>
      </div>
    </header>
  );
};
export default Navbar;
