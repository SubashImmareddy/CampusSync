import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import logo from './assets/logo.png';

export default function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');
  
  const [notifications, setNotifications] = useState([]);
  const [showInbox, setShowInbox] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [textSize, setTextSize] = useState('100%');

  useEffect(() => {
    if (localStorage.theme === 'light') { document.documentElement.classList.remove('dark'); setIsDarkMode(false); } 
    else { document.documentElement.classList.add('dark'); setIsDarkMode(true); }
    const savedSize = localStorage.getItem('textSize') || '100%';
    document.documentElement.style.fontSize = savedSize; setTextSize(savedSize);
  }, []);

  const setMode = (mode) => {
    if (mode === 'dark') { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); setIsDarkMode(true); } 
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); setIsDarkMode(false); }
  };

  const setFontScale = (size) => { document.documentElement.style.fontSize = size; localStorage.setItem('textSize', size); setTextSize(size); };

  useEffect(() => { if (token && role !== 'admin') fetchNotifications(); }, [token, role]);
  const fetchNotifications = async () => { try { setNotifications((await axios.get('https://campussync-api-pwdr.onrender.com/api/notifications', { headers: { Authorization: `Bearer ${token}` } })).data); } catch (err) {} };
  const markAsRead = async (id) => { try { await axios.put(`https://campussync-api-pwdr.onrender.com/api/notifications/${id}/read`, {}, { headers: { Authorization: `Bearer ${token}` } }); fetchNotifications(); } catch (err) {} };
  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); localStorage.removeItem('forceReset'); navigate('/login'); };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <>
      <header className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 px-4 md:px-6 py-4 flex justify-between items-center relative z-50 transition-colors duration-200 w-full">
        
        <div className="flex items-center space-x-3 max-w-[50%] md:max-w-none">
          <img src={logo} alt="CampusSync Logo" className="h-10 w-10 md:h-12 md:w-12 object-contain flex-shrink-0" />
          <div className="overflow-hidden">
            <span className="font-bold text-gray-900 dark:text-white tracking-wide text-sm md:text-lg block truncate">CampusSync</span>
            <span className="hidden sm:block text-[10px] text-gray-500 dark:text-zinc-400 -mt-1 uppercase tracking-wider font-semibold truncate">Centralized Academic Scheduling</span>
          </div>
        </div>

        <div className="flex items-center space-x-3 md:space-x-5 flex-shrink-0">
          {role && <span className="hidden sm:inline-block text-[10px] md:text-xs uppercase font-bold tracking-wider px-2 md:px-3 py-1 bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 rounded border border-gray-200 dark:border-zinc-700">{role}</span>}
          
          {/* FIX: Notification Bell is now available for BOTH Faculty and Students */}
          {(role === 'faculty' || role === 'student') && (
            <div className="relative">
              <button onClick={() => setShowInbox(!showInbox)} className="relative flex items-center text-gray-500 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white transition">
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                {unreadCount > 0 && <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
              </button>
              
              {showInbox && (
                <div className="absolute right-0 mt-2 w-72 md:w-80 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 shadow-xl rounded-lg p-4 max-h-96 overflow-y-auto z-[100]">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">Inbox</h4>
                  {notifications.length === 0 ? <p className="text-gray-500 dark:text-zinc-400 text-sm">No new messages.</p> : notifications.map(n => (
                    <div key={n.id} onClick={() => markAsRead(n.id)} className={`p-3 mb-2 rounded cursor-pointer text-sm ${n.is_read ? 'bg-gray-50 dark:bg-zinc-950 text-gray-500 dark:text-zinc-400' : 'bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border border-blue-200 dark:border-blue-900/50 shadow-sm'}`}>{n.message}{!n.is_read && <span className="text-[10px] text-blue-600 dark:text-blue-400 block mt-1 font-semibold">Mark as read</span>}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="h-4 w-px bg-gray-300 dark:bg-zinc-700 hidden sm:block"></div>

          <button onClick={() => setShowSettings(true)} className="flex items-center gap-1 md:gap-1.5 text-[10px] md:text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition">
            <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            <span className="hidden sm:inline">Settings</span>
          </button>

          <button onClick={handleLogout} className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-[10px] md:text-xs font-bold transition">LOGOUT</button>
        </div>
      </header>

      {/* --- SETTINGS MODAL OVERLAY --- */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 w-full max-w-md rounded-xl shadow-2xl p-5 md:p-6 relative">
            <button onClick={() => setShowSettings(false)} className="absolute top-4 right-4 md:top-5 md:right-5 text-gray-400 hover:text-gray-900 dark:text-zinc-500 dark:hover:text-white transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-6">System Settings</h2>
            
            <div className="space-y-6">
              <div className="border-b border-gray-200 dark:border-zinc-800 pb-5">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-4">Appearance</h3>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">Theme Preference</p>
                    <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">Switch between Light and Dark mode</p>
                  </div>
                  <div className="flex bg-gray-100 dark:bg-zinc-800 p-1 rounded-lg border border-gray-200 dark:border-zinc-700 w-fit">
                    <button onClick={() => setMode('light')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${!isDarkMode ? 'bg-white text-blue-600 shadow-sm border border-gray-200' : 'text-gray-500 dark:text-zinc-400'}`}>Light</button>
                    <button onClick={() => setMode('dark')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${isDarkMode ? 'bg-zinc-600 text-white shadow-sm border border-zinc-500' : 'text-gray-500 dark:text-zinc-400'}`}>Dark</button>
                  </div>
                </div>
              </div>

              <div className="border-b border-gray-200 dark:border-zinc-800 pb-5">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-4">Accessibility</h3>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">Application Font Size</p>
                    <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">Scales all text and spacing</p>
                  </div>
                  <div className="flex bg-gray-100 dark:bg-zinc-800 p-1 rounded-lg border border-gray-200 dark:border-zinc-700 w-fit">
                    <button onClick={() => setFontScale('90%')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${textSize === '90%' ? 'bg-white text-blue-600 shadow-sm border border-gray-200 dark:bg-zinc-600 dark:text-white dark:border-zinc-500' : 'text-gray-500 dark:text-zinc-400'}`}>A-</button>
                    <button onClick={() => setFontScale('100%')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${textSize === '100%' ? 'bg-white text-blue-600 shadow-sm border border-gray-200 dark:bg-zinc-600 dark:text-white dark:border-zinc-500' : 'text-gray-500 dark:text-zinc-400'}`}>A</button>
                    <button onClick={() => setFontScale('110%')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${textSize === '110%' ? 'bg-white text-blue-600 shadow-sm border border-gray-200 dark:bg-zinc-600 dark:text-white dark:border-zinc-500' : 'text-gray-500 dark:text-zinc-400'}`}>A+</button>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-3">Account Details</h3>
                <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded-lg border border-gray-200 dark:border-zinc-800">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Active Role: <span className="uppercase text-blue-600 dark:text-blue-400">{role}</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}