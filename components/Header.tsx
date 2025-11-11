
import React, { useState, useRef, useEffect } from 'react';
import { UserIcon, TrashIcon, ChartBarIcon, SunIcon, MoonIcon, LoginIcon } from './Icons';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';

interface HeaderProps {
  onLoginClick: () => void;
  onStatsClick: () => void;
  onTrashClick: () => void;
  onTitleClick: () => void;
  toggleTheme: () => void;
  theme: 'light' | 'dark';
  session: Session | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLoginClick, onStatsClick, onTrashClick, onTitleClick, toggleTheme, theme, session, onLogout }) => {
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setDropdownOpen(false);
    onLogout();
  }

  return (
    <header className="flex items-center justify-between p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <button onClick={onTrashClick} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Open Trash">
          <TrashIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
      </div>
      <h1 onClick={onTitleClick} className="text-xl font-bold text-gray-800 dark:text-gray-100 cursor-pointer">
        Mood Palette
      </h1>
      <div className="flex items-center gap-3">
        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Toggle theme">
          {theme === 'light' ? <MoonIcon className="w-6 h-6 text-gray-600" /> : <SunIcon className="w-6 h-6 text-yellow-400" />}
        </button>
        <button onClick={onStatsClick} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Open Statistics">
          <ChartBarIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
        {session ? (
          <div className="relative" ref={dropdownRef}>
            <button onClick={() => setDropdownOpen(!isDropdownOpen)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <UserIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-20 ring-1 ring-black ring-opacity-5 animate-scaleIn origin-top-right">
                <div className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">
                  <p className="font-semibold">로그인 계정</p>
                  <p className="truncate">{session.user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  로그아웃
                </button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={onLoginClick} className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 transition-colors">
            <LoginIcon className="w-4 h-4" />
            <span>로그인</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;