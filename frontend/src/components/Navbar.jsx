import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Brain, Search, LogOut, User, Sparkles, ShieldCheck } from 'lucide-react';

const Navbar = ({ onSearch, onOpenAuth }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [query, setQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-white/10 px-6 py-3.5 flex items-center justify-between">
      {/* Brand Logo */}
      <div className="flex items-center space-x-3 cursor-pointer">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight gradient-text">MEMORA AI</h1>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Personal Memory OS</p>
        </div>
      </div>

      {/* Global Semantic Search Input */}
      <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8 relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search personal memories semantically..."
          className="w-full bg-slate-900/80 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-gray-200 placeholder-gray-400 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 transition-all"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
      </form>

      {/* User Actions */}
      <div className="flex items-center space-x-4">
        {isAuthenticated ? (
          <div className="flex items-center space-x-3 bg-white/5 border border-white/10 rounded-full py-1.5 px-3">
            <div className="w-7 h-7 rounded-full bg-indigo-600/50 border border-indigo-400/30 flex items-center justify-center text-xs font-semibold text-white">
              {user.full_name?.charAt(0) || 'U'}
            </div>
            <span className="text-sm font-medium text-gray-200 hidden sm:inline">{user.full_name}</span>
            <button
              onClick={logout}
              title="Sign Out"
              className="text-gray-400 hover:text-red-400 transition-colors p-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center space-x-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-medium shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
