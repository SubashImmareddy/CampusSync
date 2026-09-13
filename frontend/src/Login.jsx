import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import logo from './assets/logo.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // 1. If they already have a token, send them straight to the dashboard
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    }

    // 2. Set the theme
    if (localStorage.theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await axios.post('https://campussync-api-pwdr.onrender.com/api/auth/login', { email, password });
      
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('forceReset', res.data.forceReset);
      
      // --- NEW STUDENT LOCK LOGIC ---
      // Captures the assigned year and semester straight from the database
      const studentYear = res.data.year || res.data.user?.year;
      const studentSem = res.data.semester || res.data.user?.semester;
      if (studentYear) localStorage.setItem('year', studentYear);
      if (studentSem) localStorage.setItem('semester', studentSem);
      // ------------------------------
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4 transition-colors duration-200">
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-8 rounded-3xl shadow-xl w-full max-w-md relative overflow-hidden">
        
        <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>

        {/* --- BRANDING HEADER --- */}
        <div className="flex flex-col items-center mb-8 mt-2">
          <img src={logo} alt="CampusSync Logo" className="h-16 w-16 object-contain mb-2" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-wide">CampusSync</h2>
          <p className="text-gray-500 dark:text-zinc-400 text-[10px] uppercase tracking-widest font-bold mt-1">
            Centralized Academic Scheduling
          </p>
        </div>

        {showHelp ? (
          <div className="animate-fade-in">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 text-center">Need Account Access?</h3>
            <p className="text-sm text-gray-600 dark:text-zinc-400 text-center mb-6 leading-relaxed">
              For campus security, passwords and User IDs can only be reset by the IT Administrator. Please contact the support desk with your student/faculty ID number to request access.
            </p>
            
            <div className="bg-blue-50 dark:bg-zinc-950 border border-blue-100 dark:border-zinc-800 p-4 rounded-xl mb-6 text-center">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-500 mb-1">IT Support Desk</span>
              <a href="mailto:admin@college.edu" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">admin@college.edu</a>
              <p className="text-xs text-gray-500 dark:text-zinc-500 mt-2">Available Mon-Fri, 9AM - 5PM</p>
            </div>

            <button 
              onClick={() => setShowHelp(false)}
              className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-700 dark:text-white font-bold py-3.5 rounded-xl transition shadow-sm"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            {error && (
              <div className="bg-red-50 dark:bg-rose-950/50 border border-red-200 dark:border-rose-900/50 text-red-600 dark:text-rose-400 p-3 rounded-xl mb-6 text-center text-sm font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              {/* --- INDUSTRY STANDARD PLACEHOLDERS --- */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition" 
                  placeholder="Enter your email"
                  required 
                />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400">Password</label>
                  <button 
                    type="button" 
                    onClick={() => setShowHelp(true)}
                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Forgot details?
                  </button>
                </div>
                <input 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition" 
                  placeholder="Enter your password"
                  required 
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition shadow-sm mt-2 disabled:opacity-50"
              >
                {isLoading ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* --- PROPER TAILWIND FOOTER --- */}
      <footer className="mt-8 text-center text-sm font-medium text-gray-500 dark:text-zinc-500">
        © 2026 Subash Reddy. All rights reserved.
      </footer>

    </div>
  );
}