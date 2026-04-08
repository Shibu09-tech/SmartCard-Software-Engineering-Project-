import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { CreditCard, Compass, LogOut, User } from 'lucide-react';

const Layout = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-purple-50/50 font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-white/80 backdrop-blur-xl border-r border-slate-200/50 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col transition-all">
        <div className="p-6 pt-8 pb-6 flex items-center justify-start gap-4 border-b border-slate-200/50 overflow-hidden">
          <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
            <img 
              src="/logo.png" 
              alt="SmartCard Logo" 
              className="h-full w-full object-contain scale-150" 
              onError={(e) => { 
                e.target.onerror = null; 
                e.target.outerHTML = '<div class="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center shadow-md"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg></div>'; 
              }} 
            />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">SmartCard</h1>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <CreditCard className="w-5 h-5" />
            My Cards
          </NavLink>
          <NavLink
            to="/recommendation"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Compass className="w-5 h-5" />
            Get Recommendation
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
              <User className="w-5 h-5 text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 line-clamp-1">{user.name}</p>
              <p className="text-xs text-slate-500 line-clamp-1">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-6xl mx-auto h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
