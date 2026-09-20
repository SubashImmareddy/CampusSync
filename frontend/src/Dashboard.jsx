import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  if (!token) return null;

  const role = localStorage.getItem('role') || 'student';
  const isForceReset = localStorage.getItem('forceReset') === 'true';

  if (isForceReset) {
    return <ForceResetScreen />;
  }

  return (
    <div className="h-screen bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 flex flex-col transition-colors duration-200 overflow-hidden">
      
      <div className="relative z-50">
        <Navbar />
      </div>
      
      <div className="flex-1 flex overflow-hidden relative w-full z-0">
        {role === 'admin' && <AdminDashboard />}
        {role === 'faculty' && <FacultyDashboard />}
        {role === 'student' && <StudentDashboard />}
      </div>

      <footer className="py-2 text-center text-[10px] md:text-xs font-medium text-gray-500 dark:text-zinc-500 border-t border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 z-40">
        © 2026 Subash Reddy. All rights reserved.
      </footer>
      
    </div>
  );
}

// ==========================================
// 1. ADMIN DASHBOARD
// ==========================================
function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768); 
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => { fetchRooms(); fetchBookings(); fetchUsers(); }, []);
  const fetchRooms = async () => { try { setRooms((await axios.get('https://campussync-api-pwdr.onrender.com/api/rooms')).data); } catch (err) {} };
  const fetchBookings = async () => { try { setBookings((await axios.get('https://campussync-api-pwdr.onrender.com/api/bookings', { headers: { Authorization: `Bearer ${token}` } })).data); } catch (err) {} };
  const fetchUsers = async () => { try { setUsers((await axios.get('https://campussync-api-pwdr.onrender.com/api/users', { headers: { Authorization: `Bearer ${token}` } })).data); } catch (err) {} };

  return (
    <div className="flex w-full h-full relative">
      
      {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-gray-900/60 dark:bg-black/80 z-20" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      <aside className={`${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 md:translate-x-0 md:w-20'} absolute md:relative z-30 h-full bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 flex flex-col transition-all duration-300 shadow-2xl md:shadow-none`}>
        <div className={`p-4 flex items-center border-b border-gray-100 dark:border-zinc-800/50 ${isSidebarOpen ? 'justify-start px-5' : 'justify-center px-4'}`}>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-gray-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </button>
          {isSidebarOpen && <span className="ml-3 text-xs font-bold text-gray-500 dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap">Admin Menu</span>}
        </div>
        <div className="p-3 md:p-4 flex flex-col space-y-2 overflow-y-auto">
          <SidebarBtn isSidebarOpen={isSidebarOpen} active={activeTab === 'overview'} onClick={() => {setActiveTab('overview'); if(window.innerWidth < 768) setIsSidebarOpen(false);}} label="Live Overview" icon={<svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>} />
          <SidebarBtn isSidebarOpen={isSidebarOpen} active={activeTab === 'semester'} onClick={() => {setActiveTab('semester'); if(window.innerWidth < 768) setIsSidebarOpen(false);}} label="Semester Timetable" icon={<svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>} />
          <SidebarBtn isSidebarOpen={isSidebarOpen} active={activeTab === 'booking'} onClick={() => {setActiveTab('booking'); if(window.innerWidth < 768) setIsSidebarOpen(false);}} label="Manual Overrides" icon={<svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>} />
          <SidebarBtn isSidebarOpen={isSidebarOpen} active={activeTab === 'users'} onClick={() => {setActiveTab('users'); if(window.innerWidth < 768) setIsSidebarOpen(false);}} label="Campus Users" icon={<svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>} />
          <SidebarBtn isSidebarOpen={isSidebarOpen} active={activeTab === 'bulk'} onClick={() => {setActiveTab('bulk'); if(window.innerWidth < 768) setIsSidebarOpen(false);}} label="Bulk Operations" icon={<svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"></path></svg>} />
        </div>
      </aside>

      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden p-4 md:p-8 bg-gray-50 dark:bg-zinc-950 transition-colors duration-200 relative w-full">
        {!isSidebarOpen && (
          <button onClick={() => setIsSidebarOpen(true)} className="md:hidden absolute top-4 left-4 z-10 p-2 bg-white dark:bg-zinc-800 rounded-lg shadow-md border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-zinc-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </button>
        )}
        
        <div className="pt-10 md:pt-0">
          {activeTab === 'overview' && <AdminOverview rooms={rooms} bookings={bookings} />}
          {activeTab === 'semester' && <AdminSemester rooms={rooms} token={token} />}
          {activeTab === 'booking' && <AdminBooking rooms={rooms} bookings={bookings} token={token} refreshBookings={fetchBookings} />}
          {activeTab === 'users' && <AdminUsers users={users} refreshUsers={fetchUsers} token={token} />}
          {activeTab === 'bulk' && <AdminBulkOps refreshUsers={fetchUsers} token={token} />}
        </div>
      </main>
    </div>
  );
}

function SidebarBtn({ active, onClick, icon, label, isSidebarOpen }) {
  return (
    <button title={label} onClick={onClick} className={`flex items-center ${isSidebarOpen ? 'space-x-3 px-4' : 'justify-center px-0 md:px-0'} py-3 rounded-xl transition font-semibold text-sm w-full text-left ${active ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 shadow-sm' : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-zinc-200 border border-transparent'}`}>
      <span className={`${active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-zinc-500'}`}>{icon}</span>
      <span className={`${isSidebarOpen ? 'block' : 'hidden'} md:${isSidebarOpen ? 'block' : 'hidden'} whitespace-nowrap overflow-hidden`}>{label}</span>
    </button>
  );
}

// ==========================================
// 1. REDESIGNED ADMIN OVERVIEW
// ==========================================
function AdminOverview({ rooms, bookings }) {
  const [timetable, setTimetable] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState('1');

  useEffect(() => { axios.get('https://campussync-api-pwdr.onrender.com/api/semester/timetable').then(res => setTimetable(res.data)).catch(console.error); }, []);
  
  const now = new Date(); const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }); 
  const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const floorRooms = rooms.filter(r => r.name.startsWith(selectedFloor));
  const lectureHalls = floorRooms.filter(r => r.type.includes('Lecture'));
  const computerLabs = floorRooms.filter(r => r.type.includes('Lab'));

  const renderRoomCard = (room) => {
    const activeBooking = bookings.find(b => b.room_name === room.name && b.status === 'approved' && new Date(b.start_time) <= now && new Date(b.end_time) >= now);
    const activeTimetable = timetable.find(t => t.room_name === room.name && t.day_of_week === currentDay && t.start_time <= currentTimeStr && t.end_time >= currentTimeStr);
    const isOccupied = activeBooking || activeTimetable;
    const statusText = activeBooking ? 'Override Active' : (activeTimetable ? 'Class in Session' : 'Available');

    return (
      <div key={room.id} className={`p-3 md:p-4 rounded-xl border flex flex-col justify-center items-center h-24 shadow-sm transition ${isOccupied ? 'bg-red-50 dark:bg-rose-950/40 border-red-200 dark:border-rose-500/30' : 'bg-white dark:bg-emerald-950/20 border-gray-200 dark:border-emerald-500/30'}`}>
        <span className="font-bold text-sm text-center text-gray-900 dark:text-white">{room.name.split(' - ')[0]}</span>
        <span className="text-[10px] text-gray-500 dark:text-zinc-400 mt-1">{room.type}</span>
        {isOccupied ? <span className="text-[9px] font-bold text-red-600 dark:text-rose-400 mt-2 bg-red-100 dark:bg-rose-900/50 px-2 py-1 rounded text-center leading-tight">{statusText}</span> : <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-2">Available</span>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-200 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">Live Campus Engine (Synced)</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">Real-time occupancy tracking</p>
        </div>
        <select value={selectedFloor} onChange={(e) => setSelectedFloor(e.target.value)} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-2 outline-none focus:border-blue-500 text-sm font-bold text-gray-700 dark:text-zinc-300 w-full sm:w-auto shadow-sm">
          <option value="1">Ground Floor (100s)</option>
          <option value="2">Second Floor (200s)</option>
          <option value="3">Third Floor (300s)</option>
          <option value="4">Fourth Floor (400s)</option>
        </select>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-3">Theory & Lecture Halls</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {lectureHalls.map(renderRoomCard)}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-3">Computer Labs & Practical</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {computerLabs.map(renderRoomCard)}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- TAB 2: SEMESTER TIMETABLE ---
function AdminSemester({ rooms, token }) {
  const [dialog, setDialog] = useState(null); 
  const [subjects, setSubjects] = useState([]); const [timetable, setTimetable] = useState([]); const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [year, setYear] = useState('1'); const [sem, setSem] = useState('1'); const [numTheory, setNumTheory] = useState(''); const [numLabs, setNumLabs] = useState('');
  const [theoryNames, setTheoryNames] = useState([]); const [labNames, setLabNames] = useState([]);
  const [viewYear, setViewYear] = useState('1'); const [viewSem, setViewSem] = useState('1');
  const [allocSubjectId, setAllocSubjectId] = useState(''); const [allocDay, setAllocDay] = useState('Monday'); const [allocStart, setAllocStart] = useState('09:00'); const [allocEnd, setAllocEnd] = useState('10:00'); const [allocRoomId, setAllocRoomId] = useState('');

  useEffect(() => { fetchSubjects(); fetchTimetable(); }, []);
  const fetchSubjects = async () => { try { setSubjects((await axios.get('https://campussync-api-pwdr.onrender.com/api/semester/subjects')).data); } catch (err) {} };
  const fetchTimetable = async () => { try { setTimetable((await axios.get('https://campussync-api-pwdr.onrender.com/api/semester/timetable')).data); } catch (err) {} };

  const handleSaveSubjects = async (e) => {
    e.preventDefault(); setFeedback({ type: '', text: '' });
    const validTheory = theoryNames.filter(name => name && name.trim()); const validLabs = labNames.filter(name => name && name.trim());
    if (validTheory.length === 0 && validLabs.length === 0) return setFeedback({ type: 'error', text: 'Please fill in at least one subject.' });
    try { await axios.post('https://campussync-api-pwdr.onrender.com/api/semester/subjects', { year: parseInt(year), semester: parseInt(sem), theory: validTheory, labs: validLabs }, { headers: { Authorization: `Bearer ${token}` } }); setFeedback({ type: 'success', text: 'Saved successfully!' }); setNumTheory(''); setNumLabs(''); setTheoryNames([]); setLabNames([]); fetchSubjects(); } catch (err) { setFeedback({ type: 'error', text: 'Database error' }); }
  };
  
  const promptDeleteSubject = (id) => setDialog({ type: 'confirm', title: 'Delete Subject', message: 'Remove this subject and its timetable allocations permanently?', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/semester/subjects/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchSubjects(); fetchTimetable(); } catch (err) {} setDialog(null); } });
  const promptClearTerm = () => setDialog({ type: 'confirm', title: 'Clear Entire Term', message: `Are you sure you want to clear ALL subjects for Year ${viewYear}, Semester ${viewSem}?`, confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/semester/subjects-clear/${viewYear}/${viewSem}`, { headers: { Authorization: `Bearer ${token}` } }); fetchSubjects(); fetchTimetable(); } catch (err) {} setDialog(null); } });
  
  const handleAllocate = async (e) => {
    e.preventDefault(); if (!allocSubjectId || !allocRoomId) return setFeedback({ type: 'error', text: 'Select subject and room.' });
    try { await axios.post('https://campussync-api-pwdr.onrender.com/api/semester/timetable', { subjectId: allocSubjectId, roomId: allocRoomId, dayOfWeek: allocDay, startTime: allocStart, endTime: allocEnd }, { headers: { Authorization: `Bearer ${token}` } }); setFeedback({ type: 'success', text: 'Allocated successfully!' }); fetchTimetable(); } catch (err) { setFeedback({ type: 'error', text: err.response?.data?.error || 'Error allocating room' }); }
  };
  const promptDeleteAllocation = (id) => setDialog({ type: 'confirm', title: 'Remove Class', message: 'Remove this class from the master timetable?', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/semester/timetable/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchTimetable(); } catch (err) {} setDialog(null); } });
  
  const filteredSubjects = subjects.filter(s => String(s.year) === String(viewYear) && String(s.semester) === String(viewSem));

  return (
    <div className="space-y-6 md:space-y-8">
      {dialog && <UIDialog config={dialog} onClose={() => setDialog(null)} />}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">Master Semester Planner</h2>
      {feedback.text && <div className={`p-4 border font-bold rounded-xl text-sm ${feedback.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400' : 'bg-red-50 dark:bg-rose-950/40 border-red-200 dark:border-rose-500/30 text-red-700 dark:text-rose-400'}`}>{feedback.text}</div>}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
        <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm h-fit">
          <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-4">1. Register Course Subjects</h3>
          <form onSubmit={handleSaveSubjects} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] md:text-xs uppercase text-gray-500 dark:text-zinc-400 mb-1">Target Year</label>
                <select value={year} onChange={e => { setYear(e.target.value); setSem(String(e.target.value * 2 - 1)); }} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm"><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option></select>
              </div>
              <div>
                <label className="block text-[10px] md:text-xs uppercase text-gray-500 dark:text-zinc-400 mb-1">Target Semester</label>
                <select value={sem} onChange={e => setSem(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm"><option value={year * 2 - 1}>Sem {year * 2 - 1}</option><option value={year * 2}>Sem {year * 2}</option></select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="number" min="0" placeholder="Theory Count (e.g., 5)" value={numTheory} onChange={(e) => { const count = Math.max(0, parseInt(e.target.value) || 0); setNumTheory(e.target.value); setTheoryNames(Array.from({ length: count }, (_, i) => theoryNames[i] || '')); }} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" />
              <input type="number" min="0" placeholder="Lab Count (e.g., 2)" value={numLabs} onChange={(e) => { const count = Math.max(0, parseInt(e.target.value) || 0); setNumLabs(e.target.value); setLabNames(Array.from({ length: count }, (_, i) => labNames[i] || '')); }} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" />
            </div>
            {theoryNames.length > 0 && theoryNames.map((val, i) => <input key={`t-${i}`} type="text" placeholder={`Theory ${i + 1}`} value={val} onChange={(e) => { const updated = [...theoryNames]; updated[i] = e.target.value; setTheoryNames(updated); }} className="w-full bg-white dark:bg-zinc-950 border border-blue-200 dark:border-blue-900/50 rounded-xl px-4 py-2 text-sm text-blue-700 dark:text-blue-300" required />)}
            {labNames.length > 0 && labNames.map((val, i) => <input key={`l-${i}`} type="text" placeholder={`Lab ${i + 1}`} value={val} onChange={(e) => { const updated = [...labNames]; updated[i] = e.target.value; setLabNames(updated); }} className="w-full bg-white dark:bg-zinc-950 border border-indigo-200 dark:border-indigo-900/50 rounded-xl px-4 py-2 text-sm text-indigo-700 dark:text-indigo-300" required />)}
            {(theoryNames.length > 0 || labNames.length > 0) && <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-4 transition shadow-sm text-sm md:text-base">Save Subjects</button>}
          </form>
        </section>

        <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm h-fit">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4">
            <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">2. Registered Subject Registry</h3>
            {filteredSubjects.length > 0 && <button onClick={promptClearTerm} className="bg-red-50 hover:bg-red-100 dark:bg-rose-900/40 text-red-600 dark:text-rose-300 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 dark:border-rose-700/50 transition w-full sm:w-auto">Clear Term</button>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-[10px] md:text-xs uppercase text-gray-500 dark:text-zinc-400 mb-1">Inspect Year</label>
              <select value={viewYear} onChange={e => { setViewYear(e.target.value); setViewSem(String(e.target.value * 2 - 1)); }} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm"><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option></select>
            </div>
            <div>
              <label className="block text-[10px] md:text-xs uppercase text-gray-500 dark:text-zinc-400 mb-1">Inspect Semester</label>
              <select value={viewSem} onChange={e => setViewSem(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white text-sm"><option value={viewYear * 2 - 1}>Sem {viewYear * 2 - 1}</option><option value={viewYear * 2}>Sem {viewYear * 2}</option></select>
            </div>
          </div>
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {filteredSubjects.length === 0 ? <p className="text-gray-500 dark:text-zinc-500 text-sm py-4 text-center">No subjects saved yet.</p> : filteredSubjects.map(s => (
              <div key={s.id} className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 p-3 rounded-xl flex justify-between items-center">
                <div><span className="font-semibold text-gray-900 dark:text-white text-sm">{s.name}</span><span className={`text-[10px] ml-2 px-2 py-0.5 rounded font-bold ${s.type === 'Lab' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'}`}>{s.type}</span></div>
                <button onClick={() => promptDeleteSubject(s.id)} className="text-[10px] md:text-xs text-red-600 dark:text-rose-400 bg-red-100 dark:bg-rose-950/30 hover:bg-red-200 px-2.5 py-1 rounded-lg border border-red-200 dark:border-rose-800/40 transition">Delete</button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-4">3. Map Timetable Allocation (Mon-Sat)</h3>
        <form onSubmit={handleAllocate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select value={allocSubjectId} onChange={e => setAllocSubjectId(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required><option value="">-- Choose Subject --</option>{subjects.map(s => <option key={s.id} value={s.id}>Y{s.year} S{s.semester} | {s.name} ({s.type})</option>)}</select>
            <select value={allocRoomId} onChange={e => setAllocRoomId(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required><option value="">-- Choose Room --</option>{rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select value={allocDay} onChange={e => setAllocDay(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm"><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option><option>Saturday</option></select>
            <input type="time" value={allocStart} onChange={e => setAllocStart(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required />
            <input type="time" value={allocEnd} onChange={e => setAllocEnd(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition shadow-sm text-sm md:text-base">Assign to Master Timetable</button>
        </form>
      </section>

      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm w-full overflow-x-auto">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-6">Campus Master Timetable</h3>
        <table className="w-full text-left text-xs md:text-sm min-w-[600px]">
          <thead className="bg-gray-100 dark:bg-zinc-950 text-gray-600 dark:text-zinc-400"><tr><th className="p-3 md:p-4 rounded-tl-xl border-b border-gray-200 dark:border-zinc-800">Target</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Subject</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Day</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Time</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Room</th><th className="p-3 md:p-4 rounded-tr-xl border-b border-gray-200 dark:border-zinc-800">Action</th></tr></thead>
          <tbody>
            {timetable.map(t => (
              <tr key={t.id} className="border-b border-gray-100 dark:border-zinc-800/50 hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition">
                <td className="p-3 md:p-4 text-emerald-600 dark:text-emerald-400 font-bold">Y{t.year} S{t.semester}</td>
                <td className="p-3 md:p-4 font-semibold text-gray-900 dark:text-white">{t.subject_name} <span className="text-[9px] md:text-[10px] bg-gray-200 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 px-2 py-0.5 rounded ml-2">{t.type}</span></td>
                <td className="p-3 md:p-4 text-blue-600 dark:text-indigo-300 font-bold">{t.day_of_week}</td>
                <td className="p-3 md:p-4 text-gray-600 dark:text-zinc-300 whitespace-nowrap">{t.start_time} - {t.end_time}</td>
                <td className="p-3 md:p-4 text-indigo-600 dark:text-blue-300 font-bold whitespace-nowrap">{t.room_name}</td>
                <td className="p-3 md:p-4"><button onClick={() => promptDeleteAllocation(t.id)} className="text-[10px] md:text-xs text-red-600 dark:text-rose-400 bg-red-50 dark:bg-rose-950/40 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 dark:border-rose-800/40 transition">Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

// --- TAB 3: Manual Bookings ---
function AdminBooking({ rooms, bookings, token, refreshBookings }) {
  const [dialog, setDialog] = useState(null); 
  const [reallocatingId, setReallocatingId] = useState(null); 
  const [newRoomId, setNewRoomId] = useState('');
  const [clearFilter, setClearFilter] = useState('all');
  const [actionFeedback, setActionFeedback] = useState({ type: '', text: '' });
  
  const [masterTimetable, setMasterTimetable] = useState([]);
  useEffect(() => {
    axios.get('https://campussync-api-pwdr.onrender.com/api/semester/timetable')
      .then(res => setMasterTimetable(res.data)).catch(()=>{});
  }, []);

  const executeAction = async (id, action, notes = '') => {
    let payload = { action }; if (action === 'reallocate') payload.newRoomId = newRoomId; else payload.notes = notes;
    try { 
      await axios.put(`https://campussync-api-pwdr.onrender.com/api/bookings/${id}`, payload, { headers: { Authorization: `Bearer ${token}` } }); 
      setReallocatingId(null); 
      setActionFeedback({ type: 'success', text: action === 'reallocate' ? 'Room successfully reallocated!' : 'Request rejected.' });
      refreshBookings(); 
      setTimeout(() => setActionFeedback({ type: '', text: '' }), 4000);
    } catch (err) {
      setActionFeedback({ type: 'error', text: 'Action failed. Please try again.' });
      setTimeout(() => setActionFeedback({ type: '', text: '' }), 4000);
    }
  };

  const getRoomStatus = (roomId, b) => {
    const bStart = new Date(b.start_time);
    const bEnd = new Date(b.end_time);
    const dayOfWeek = bStart.toLocaleDateString('en-US', { weekday: 'long' });
    const timeStart = bStart.toTimeString().slice(0, 5);
    const timeEnd = bEnd.toTimeString().slice(0, 5);

    const room = rooms.find(r => String(r.id) === String(roomId));
    if(!room) return 'Available';

    const manualConflict = bookings.some(ob => ob.id !== b.id && ob.room_name === room.name && ob.status === 'approved' && new Date(ob.start_time) < bEnd && new Date(ob.end_time) > bStart);
    const masterConflict = masterTimetable.some(t => t.room_name === room.name && t.day_of_week === dayOfWeek && (timeStart < t.end_time.slice(0,5) && timeEnd > t.start_time.slice(0,5)));

    return manualConflict || masterConflict ? 'Occupied' : 'Available';
  };

  const handleActionClick = (b, action) => {
    if (action === 'reallocate') { 
      if (!newRoomId) return; 
      
      const status = getRoomStatus(newRoomId, b);
      if (status === 'Occupied') {
        setDialog({
          type: 'confirm',
          title: '⚠️ Force Override Warning',
          message: 'This room already has a class or event scheduled for this time. Continuing will forcefully override the existing schedule for THIS DATE ONLY. Do you want to proceed?',
          confirmText: 'Force Override',
          confirmColor: 'bg-amber-600 hover:bg-amber-700',
          onConfirm: () => { executeAction(b.id, action); setDialog(null); }
        });
        return;
      }
      executeAction(b.id, action); 
    }
    if (action === 'reject') { 
      setDialog({ type: 'prompt', title: 'Reject Request', message: 'Provide a reason for rejection:', placeholder: 'e.g., Room maintenance...', confirmText: 'Reject Request', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: (notes) => { executeAction(b.id, 'reject', notes); setDialog(null); } }); 
    }
  };
  
  const promptClearRejected = () => setDialog({ type: 'confirm', title: 'Clear Records', message: `Delete ${clearFilter === 'all' ? 'ALL' : '24h old'} rejected requests?`, confirmText: 'Clear Records', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/bookings/clear-rejected?filter=${clearFilter}`, { headers: { Authorization: `Bearer ${token}` } }); refreshBookings(); } catch (err) {} setDialog(null); } });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
      {dialog && <UIDialog config={dialog} onClose={() => setDialog(null)} />}
      <BookingPanel role="admin" rooms={rooms} token={token} onBookingSuccess={refreshBookings} />
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm w-full overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
          <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">Overrides & Requests Panel</h2>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select value={clearFilter} onChange={(e) => setClearFilter(e.target.value)} className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-gray-700 dark:text-gray-300 outline-none focus:border-blue-500 w-full sm:w-auto"><option value="all">Clear All</option><option value="24h">Older than 24h</option></select>
            <button onClick={promptClearRejected} className="bg-red-50 hover:bg-red-100 dark:bg-rose-950/40 text-red-600 dark:text-rose-300 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 dark:border-rose-700/50 transition whitespace-nowrap">Clear</button>
          </div>
        </div>

        {actionFeedback.text && (
          <div className={`mb-4 p-3 rounded-lg text-xs md:text-sm font-bold border ${actionFeedback.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30' : 'bg-red-50 dark:bg-rose-950/40 text-red-700 dark:text-rose-400 border-red-200 dark:border-rose-500/30'}`}>
            {actionFeedback.text}
          </div>
        )}

        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 md:pr-2">
          {bookings.map(b => {
            const availableRooms = rooms.filter(r => getRoomStatus(r.id, b) === 'Available');
            const occupiedRooms = rooms.filter(r => getRoomStatus(r.id, b) === 'Occupied');

            return (
              <div key={b.id} className={`p-4 rounded-xl flex flex-col xl:flex-row xl:justify-between xl:items-center gap-4 transition border ${b.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-700/50' : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-zinc-800'}`}>
                <div>
                  {b.status === 'pending' && <span className="inline-block bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 text-[10px] px-2 py-0.5 rounded font-bold uppercase mb-2 animate-pulse">Action Required</span>}
                  <p className="font-bold text-blue-600 dark:text-blue-400 text-base md:text-lg">{b.room_name}</p>
                  <p className="text-xs md:text-sm text-gray-700 dark:text-zinc-300 font-semibold break-words">{b.user_name} <span className="font-normal text-[10px] md:text-xs text-gray-500 dark:text-zinc-400">({b.purpose})</span></p>
                  {b.year_allocated && <p className="text-[10px] md:text-[11px] text-amber-600 dark:text-amber-400 mt-1">Target: Y{b.year_allocated}, S{b.semester_allocated}</p>}
                  <p className="text-[10px] md:text-xs text-gray-500 dark:text-zinc-400 mt-1">{new Date(b.start_time).toLocaleString()} - {new Date(b.end_time).toLocaleTimeString()}</p>
                </div>
                {(b.status === 'approved' || b.status === 'pending') && (
                  <div className="flex flex-col gap-2 w-full xl:w-auto mt-2 xl:mt-0">
                    {reallocatingId === b.id ? (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-gray-100 dark:bg-zinc-900 p-2 rounded-lg border border-gray-300 dark:border-indigo-500/30">
                        <select value={newRoomId} onChange={e=>setNewRoomId(e.target.value)} className="bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 rounded px-2 py-1 text-sm text-gray-900 dark:text-white w-full sm:w-auto outline-none">
                          <option value="">-- Select Room --</option>
                          {availableRooms.length > 0 && (
                            <optgroup label="✅ AVAILABLE ROOMS">
                              {availableRooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </optgroup>
                          )}
                          {occupiedRooms.length > 0 && (
                            <optgroup label="⚠️ OCCUPIED (FORCE OVERRIDE)">
                              {occupiedRooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </optgroup>
                          )}
                        </select>
                        <div className="flex gap-2">
                          <button onClick={() => handleActionClick(b, 'reallocate')} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1.5 rounded transition">Confirm</button>
                          <button onClick={() => setReallocatingId(null)} className="flex-1 text-gray-500 dark:text-zinc-400 hover:text-gray-900 text-xs px-2 transition">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={()=>setReallocatingId(b.id)} className="flex-1 xl:flex-none bg-indigo-50 dark:bg-indigo-900/50 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 px-3 md:px-4 py-2 rounded-lg text-xs font-bold border border-indigo-200 dark:border-indigo-700/50 transition text-center whitespace-nowrap">{b.status === 'pending' ? 'Allocate Room' : 'Change Room'}</button>
                        <button onClick={()=>handleActionClick(b, 'reject')} className="flex-1 xl:flex-none bg-red-50 dark:bg-rose-900/50 hover:bg-red-100 text-red-700 dark:text-rose-300 px-3 md:px-4 py-2 rounded-lg text-xs font-bold border border-red-200 dark:border-rose-700/50 transition text-center">Reject</button>
                      </div>
                    )}
                  </div>
                )}
                {b.status === 'rejected' && <div className="text-left xl:text-right mt-2 xl:mt-0"><span className="inline-block bg-red-100 dark:bg-rose-950 text-red-600 dark:text-rose-500 text-[10px] md:text-xs px-2 md:px-3 py-1 rounded font-bold uppercase">Rejected</span><span className="text-[9px] md:text-[10px] text-gray-500 dark:text-zinc-500 mt-1 block break-words">Reason: {b.admin_notes}</span></div>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// --- TAB 4: CAMPUS USERS ---
function AdminUsers({ users, refreshUsers, token }) {
  const [dialog, setDialog] = useState(null); 
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [role, setRole] = useState('faculty');
  const [year, setYear] = useState('1'); const [sem, setSem] = useState('1'); const [feedback, setFeedback] = useState({ type: '', text: '' });

  const handleCreate = async (e) => { e.preventDefault(); try { await axios.post('https://campussync-api-pwdr.onrender.com/api/auth/register', { name, email, password, role, year: role === 'student' ? parseInt(year) : null, semester: role === 'student' ? parseInt(sem) : null }); setName(''); setEmail(''); setPassword(''); refreshUsers(); setFeedback({ type: 'success', text: 'User account created.' }); } catch (err) { setFeedback({ type: 'error', text: err.response?.data?.error || 'Creation failed' }); } };
  const promptToggle = (id, current) => setDialog({ type: 'confirm', title: current === 'active' ? 'Freeze Account' : 'Unfreeze Account', message: `Are you sure you want to ${current === 'active' ? 'freeze' : 'unfreeze'} this user?`, confirmText: current === 'active' ? 'Freeze' : 'Unfreeze', confirmColor: 'bg-amber-600 hover:bg-amber-700', onConfirm: async () => { try { await axios.put(`https://campussync-api-pwdr.onrender.com/api/users/${id}/status`, { status: current === 'active' ? 'frozen' : 'active' }, { headers: { Authorization: `Bearer ${token}` } }); refreshUsers(); } catch (err) {} setDialog(null); } });
  const promptDelete = (id) => setDialog({ type: 'confirm', title: 'Delete User', message: 'Permanently delete this user?', confirmText: 'Delete', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } }); refreshUsers(); } catch (err) {} setDialog(null); } });

  const renderGroup = (title, list) => (
    <div className="mb-8">
      <h3 className="text-xs md:text-sm font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider mb-4 border-b border-gray-200 dark:border-zinc-800 pb-2">{title} ({list.length})</h3>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {list.map(u => (
          <div key={u.id} className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between sm:items-center transition ${u.status === 'frozen' ? 'bg-gray-100 dark:bg-zinc-900 border-red-200 dark:border-rose-900/50' : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-zinc-800'}`}>
            <div>
              <p className="font-bold text-gray-900 dark:text-white text-xs md:text-sm truncate">{u.name} {u.role === 'student' && <span className="text-blue-600 dark:text-indigo-400 text-[9px] md:text-[10px] ml-2 font-bold bg-blue-100 dark:bg-indigo-900/30 px-2 py-0.5 rounded">Y{u.year} S{u.semester}</span>}</p>
              <p className="text-[10px] md:text-xs text-gray-500 dark:text-zinc-400 truncate mt-0.5">{u.email}</p>
              {u.status === 'frozen' && <span className="text-[9px] md:text-[10px] text-red-600 dark:text-rose-400 font-bold uppercase mt-1 block">❄️ Frozen</span>}
            </div>
            <div className="flex space-x-2 mt-3 sm:mt-0">
              <button onClick={() => promptToggle(u.id, u.status)} className="flex-1 sm:flex-none bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold border border-amber-200 dark:border-amber-700/50 transition">{u.status === 'active' ? 'Freeze' : 'Unfreeze'}</button>
              <button onClick={() => promptDelete(u.id)} className="flex-1 sm:flex-none bg-red-50 hover:bg-red-100 dark:bg-rose-900/50 text-red-600 dark:text-rose-300 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold border border-red-200 dark:border-rose-800/50 transition">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
      {dialog && <UIDialog config={dialog} onClose={() => setDialog(null)} />}
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm h-fit lg:col-span-1">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Register User</h2>
        {feedback.text && <div className={`mb-4 text-[10px] md:text-xs font-bold ${feedback.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>{feedback.text}</div>}
        <form onSubmit={handleCreate} className="space-y-4">
          <input type="text" placeholder="Full Name" value={name} onChange={(e)=>setName(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required />
          <input type="email" placeholder="Email Address" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required />
          <input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm" required />
          <select value={role} onChange={(e)=>setRole(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 outline-none transition text-sm"><option value="faculty">Faculty</option><option value="student">Student</option><option value="admin">Admin</option></select>
          {role === 'student' && (
            <div className="flex flex-col sm:flex-row gap-3">
              <select value={year} onChange={(e) => { setYear(e.target.value); setSem(String(e.target.value * 2 - 1)); }} className="w-full sm:w-1/2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white text-sm"><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option></select>
              <select value={sem} onChange={(e)=>setSem(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-gray-900 dark:text-white text-sm"><option value={year * 2 - 1}>Sem {year * 2 - 1}</option><option value={year * 2}>Sem {year * 2}</option></select>
            </div>
          )}
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow-sm text-sm md:text-base">Create Account</button>
        </form>
      </section>

      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm lg:col-span-3 overflow-y-auto max-h-[80vh]">
        <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-6">Campus Database</h2>
        {renderGroup('Admins', users.filter(u => u.role === 'admin'))}
        {renderGroup('Faculty', users.filter(u => u.role === 'faculty'))}
        {renderGroup('Students', users.filter(u => u.role === 'student'))}
      </section>
    </div>
  );
}

// --- TAB 5: BULK OPERATIONS ---
function AdminBulkOps({ refreshUsers, token }) {
  const [dialog, setDialog] = useState(null); 
  const [bCollege, setBCollege] = useState('1607'); const [bAdmYear, setBAdmYear] = useState('24'); const [bDept, setBDept] = useState('754');
  const [bStart, setBStart] = useState('1'); const [bEnd, setBEnd] = useState('60'); const [bYear, setBYear] = useState('1'); const [bSem, setBSem] = useState('1'); const [isGenerating, setIsGenerating] = useState(false);
  const [delYear, setDelYear] = useState('1'); const [delSem, setDelSem] = useState('1');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const promptBulkCreate = (e) => { e.preventDefault(); setDialog({ type: 'confirm', title: 'Bulk Provision Engine', message: `Generate student accounts from roll ${bStart} to ${bEnd}?`, confirmText: 'Generate Database', confirmColor: 'bg-emerald-600 hover:bg-emerald-700', onConfirm: async () => { setIsGenerating(true); try { const res = await axios.post('https://campussync-api-pwdr.onrender.com/api/auth/bulk-register', { collegeCode: bCollege, admissionYear: bAdmYear, deptCode: bDept, startRoll: bStart, endRoll: bEnd, year: bYear, semester: bSem }, { headers: { Authorization: `Bearer ${token}` } }); refreshUsers(); setFeedback({ type: 'success', text: res.data.message }); } catch (err) { setFeedback({ type: 'error', text: err.response?.data?.error }); } setIsGenerating(false); setDialog(null); } }); };
  const promptBatchDelete = (e) => { e.preventDefault(); setDialog({ type: 'confirm', title: 'Batch Delete (Danger)', message: `⚠️ DANGER: Permanently delete ALL students in Year ${delYear}, Semester ${delSem}?`, confirmText: 'Delete Batch', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/users/batch?year=${delYear}&semester=${delSem}`, { headers: { Authorization: `Bearer ${token}` } }); refreshUsers(); setFeedback({ type: 'success', text: 'Batch deleted.' }); } catch (err) { setFeedback({ type: 'error', text: 'Failed to delete.' }); } setDialog(null); } }); };

  return (
    <div className="space-y-6 md:space-y-8">
      {dialog && <UIDialog config={dialog} onClose={() => setDialog(null)} />}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">Bulk Operations Hub</h2>
      {feedback.text && <div className={`p-4 border font-bold rounded-xl text-sm ${feedback.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400' : 'bg-red-50 dark:bg-rose-950/40 border-red-200 dark:border-rose-500/30 text-red-700 dark:text-rose-400'}`}>{feedback.text}</div>}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
        <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm h-fit">
          <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">Bulk Provision Students</h2>
          <p className="text-[10px] md:text-xs text-gray-500 dark:text-zinc-400 mb-6">Auto-generates IDs: [College][Year][Dept][Roll]</p>
          <form onSubmit={promptBulkCreate} className="space-y-6">
            <div className="flex flex-col sm:grid sm:grid-cols-3 gap-4">
              <div><label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-500 block mb-1.5 md:mb-2">College Code</label><input type="text" value={bCollege} onChange={e=>setBCollege(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none" required /></div>
              <div><label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-500 block mb-1.5 md:mb-2">Admiss. Year</label><input type="text" value={bAdmYear} onChange={e=>setBAdmYear(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none" required /></div>
              <div><label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-500 block mb-1.5 md:mb-2">Dept Code</label><input type="text" value={bDept} onChange={e=>setBDept(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none" required /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-500 block mb-1.5 md:mb-2">Start Roll #</label><input type="number" min="1" value={bStart} onChange={e=>setBStart(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none" required /></div>
              <div><label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-500 block mb-1.5 md:mb-2">End Roll #</label><input type="number" min="1" value={bEnd} onChange={e=>setBEnd(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none" required /></div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <select value={bYear} onChange={(e) => { setBYear(e.target.value); setBSem(String(e.target.value * 2 - 1)); }} className="w-full sm:w-1/2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none"><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option></select>
              <select value={bSem} onChange={(e)=>setBSem(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none"><option value={bYear * 2 - 1}>Sem {bYear * 2 - 1}</option><option value={bYear * 2}>Sem {bYear * 2}</option></select>
            </div>
            <button type="submit" disabled={isGenerating} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl disabled:opacity-50 transition shadow-sm text-sm md:text-base">
              {isGenerating ? 'Generating Database...' : 'Bulk Generate Pipeline'}
            </button>
          </form>
        </section>
        <section className="bg-red-50 dark:bg-zinc-900 border border-red-200 dark:border-rose-900/30 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm h-fit">
          <h2 className="text-lg md:text-xl font-bold text-red-700 dark:text-rose-500 mb-2 flex items-center gap-2">Danger Zone: Batch Delete</h2>
          <p className="text-[10px] md:text-xs text-gray-500 dark:text-zinc-400 mb-6">This action is permanent and cannot be undone.</p>
          <form onSubmit={promptBatchDelete} className="space-y-4 md:space-y-6 bg-white dark:bg-rose-950/20 p-5 md:p-6 rounded-xl md:rounded-2xl border border-red-100 dark:border-rose-900/30">
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <select value={delYear} onChange={(e) => { setDelYear(e.target.value); setDelSem(String(e.target.value * 2 - 1)); }} className="w-full sm:w-1/2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white focus:border-red-500 outline-none text-sm"><option value="1">Year 1</option><option value="2">Year 2</option><option value="3">Year 3</option><option value="4">Year 4</option></select>
              <select value={delSem} onChange={(e)=>setDelSem(e.target.value)} className="w-full sm:w-1/2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 md:py-3 text-gray-900 dark:text-white focus:border-red-500 outline-none text-sm"><option value={delYear * 2 - 1}>Sem {delYear * 2 - 1}</option><option value={delYear * 2}>Sem {delYear * 2}</option></select>
            </div>
            <button type="submit" className="w-full bg-red-600 hover:bg-red-700 dark:bg-rose-700/80 dark:hover:bg-rose-600 text-white font-bold py-3 md:py-3.5 rounded-xl border border-transparent dark:border-rose-500/30 transition shadow-sm text-sm md:text-base">Delete Entire Batch</button>
          </form>
        </section>
      </div>
    </div>
  );
}

// ==========================================
// 2. FACULTY DASHBOARD 
// ==========================================
function FacultyDashboard() {
  const [dialog, setDialog] = useState(null); 
  const [rooms, setRooms] = useState([]); const [myBookings, setMyBookings] = useState([]); const token = localStorage.getItem('token');
  useEffect(() => { fetchRooms(); fetchMyBookings(); }, []);
  const fetchRooms = async () => { try { setRooms((await axios.get('https://campussync-api-pwdr.onrender.com/api/rooms')).data); } catch (err) {} };
  const fetchMyBookings = async () => { try { setMyBookings((await axios.get('https://campussync-api-pwdr.onrender.com/api/faculty/bookings', { headers: { Authorization: `Bearer ${token}` } })).data); } catch (err) {} };
  
  const promptCancel = (id) => setDialog({ type: 'confirm', title: 'Cancel Reservation', message: 'Are you sure you want to cancel this booking?', confirmText: 'Cancel Booking', confirmColor: 'bg-red-600 hover:bg-red-700', onConfirm: async () => { try { await axios.delete(`https://campussync-api-pwdr.onrender.com/api/bookings/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchMyBookings(); } catch (err) {} setDialog(null); } });

  return (
    <div className="w-full p-4 md:p-8 max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-2 gap-6 md:gap-8 overflow-y-auto h-full overflow-x-hidden">
      {dialog && <UIDialog config={dialog} onClose={() => setDialog(null)} />}
      <BookingPanel role="faculty" rooms={rooms} token={token} onBookingSuccess={fetchMyBookings} />
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm h-fit w-full">
        <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-6">My Upcoming Bookings</h2>
        <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1 md:pr-2">
          {myBookings.length === 0 ? <p className="text-gray-500 dark:text-zinc-400 text-sm">No reservations booked yet.</p> : myBookings.map(b => (
            <div key={b.id} className={`p-4 rounded-xl flex justify-between items-center transition border ${b.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-700/50' : 'bg-gray-50 dark:bg-zinc-950 border-gray-200 dark:border-zinc-800'}`}>
              <div className="overflow-hidden pr-2">
                {b.status === 'pending' && <span className="inline-block bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 text-[9px] px-2 py-0.5 rounded font-bold uppercase mb-2">Pending Admin Approval</span>}
                <p className="font-bold text-blue-600 dark:text-blue-400 text-sm md:text-base truncate">{b.room_name}</p>
                <p className="text-[10px] md:text-xs text-gray-600 dark:text-zinc-300 truncate">{b.purpose}</p>
                <p className="text-[9px] md:text-[11px] text-gray-400 dark:text-zinc-500 mt-1">{new Date(b.start_time).toLocaleString()}</p>
                {b.status === 'rejected' && <p className="text-[9px] md:text-[10px] text-red-600 dark:text-rose-400 mt-1 font-bold truncate">Status: Rejected ({b.admin_notes})</p>}
              </div>
              {(b.status === 'approved' || b.status === 'pending') && <button onClick={() => promptCancel(b.id)} className="bg-red-50 dark:bg-rose-900/40 text-red-600 dark:text-rose-300 hover:bg-red-100 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold border border-red-200 dark:border-rose-700/50 transition flex-shrink-0">Cancel</button>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ==========================================
// 3. STUDENT DASHBOARD
// ==========================================
function StudentDashboard() {
  const [timetable, setTimetable] = useState([]); 
  const [overrides, setOverrides] = useState([]);
  
  const studentYear = localStorage.getItem('year') || '1';
  const studentSem = localStorage.getItem('semester') || '1';
  // 1. FIX: Grab the secure token
  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get('https://campussync-api-pwdr.onrender.com/api/semester/timetable').then(res => setTimetable(res.data)).catch(()=>{});
    // 2. FIX: Attach the secure token to the bookings request so the backend allows it
    axios.get('https://campussync-api-pwdr.onrender.com/api/bookings', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setOverrides(res.data.filter(b => b.status === 'approved')))
      .catch(()=>{});
  }, [token]);

  const now = new Date();
  const upcomingOverrides = overrides.filter(o => 
    String(o.year_allocated) === String(studentYear) && 
    String(o.semester_allocated) === String(studentSem) && 
    new Date(o.end_time) >= now // Keep showing it as long as the class hasn't finished
  );

  const filteredTimetable = timetable.filter(t => String(t.year) === String(studentYear) && String(t.semester) === String(studentSem));

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 space-y-6 overflow-y-auto h-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-zinc-800 pb-4 md:pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Student Timetable Portal</h1>
          <p className="text-gray-500 dark:text-zinc-400 text-xs md:text-sm mt-1">View scheduled classes and upcoming room changes.</p>
        </div>
        <div className="flex flex-row gap-3 w-full sm:w-auto">
          <span className="flex-1 sm:flex-none text-center bg-blue-50 dark:bg-indigo-900/20 border border-blue-200 dark:border-indigo-800/50 text-blue-700 dark:text-indigo-400 px-4 py-2 rounded-xl text-sm font-bold shadow-sm">
            Year {studentYear}
          </span>
          <span className="flex-1 sm:flex-none text-center bg-indigo-50 dark:bg-blue-900/20 border border-indigo-200 dark:border-blue-800/50 text-indigo-700 dark:text-blue-400 px-4 py-2 rounded-xl text-sm font-bold shadow-sm">
            Semester {studentSem}
          </span>
        </div>
      </div>

      {upcomingOverrides.length > 0 && (
        <div className="bg-blue-50 dark:bg-indigo-950/40 border border-blue-200 dark:border-indigo-500/50 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-sm mb-6">
          <h3 className="text-blue-800 dark:text-indigo-300 font-bold mb-4 flex items-center gap-2 text-sm md:text-base">📢 Upcoming Extra Classes & Room Overrides</h3>
          <div className="grid gap-3">
            {upcomingOverrides.map(o => {
              const classDate = new Date(o.start_time);
              const dateString = classDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
              
              return (
                <div key={o.id} className="bg-white dark:bg-zinc-950/80 p-4 rounded-xl flex flex-col sm:flex-row sm:justify-between border border-blue-200 dark:border-indigo-900/30 sm:items-center shadow-sm gap-2">
                  <div>
                    <span className="text-gray-900 dark:text-white font-bold text-sm md:text-base break-words">
                      {o.purpose.replace(/\s*\(Pref:.*?\)/, '')}
                      <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 text-[9px] px-2 py-0.5 rounded font-bold uppercase ml-2 align-middle">Confirmed</span>
                    </span>
                    <span className="text-gray-500 dark:text-zinc-400 text-[10px] md:text-xs block mt-1">Hosted by: {o.user_name}</span>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-emerald-600 dark:text-emerald-400 font-black block text-base md:text-lg">{o.room_name}</span>
                    <span className="text-amber-600 dark:text-amber-300 text-[10px] md:text-[11px] font-bold">{dateString} • {classDate.toLocaleTimeString([], {timeStyle: 'short'})} - {new Date(o.end_time).toLocaleTimeString([], {timeStyle: 'short'})}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900/80 border border-gray-200 dark:border-zinc-800 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-sm overflow-x-auto max-w-full">
        <table className="w-full text-left text-xs md:text-sm min-w-[500px]">
          <thead className="bg-gray-100 dark:bg-zinc-950 text-gray-600 dark:text-zinc-400"><tr><th className="p-3 md:p-4 rounded-tl-xl border-b border-gray-200 dark:border-zinc-800">Day</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Time</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Subject</th><th className="p-3 md:p-4 border-b border-gray-200 dark:border-zinc-800">Type</th><th className="p-3 md:p-4 rounded-tr-xl border-b border-gray-200 dark:border-zinc-800">Allocated Room</th></tr></thead>
          <tbody>
            {filteredTimetable.length === 0 ? (
              <tr><td colSpan="5" className="p-6 md:p-8 text-center text-gray-500 dark:text-zinc-500">No scheduled sessions found for Year {studentYear}, Semester {studentSem}.</td></tr>
            ) : (
              filteredTimetable.map(item => (
                <tr key={item.id} className="border-b border-gray-100 dark:border-zinc-800/40 hover:bg-gray-50 dark:hover:bg-zinc-800/20 transition">
                  <td className="p-3 md:p-4 font-bold text-blue-600 dark:text-indigo-300">{item.day_of_week}</td>
                  <td className="p-3 md:p-4 text-gray-600 dark:text-zinc-300 whitespace-nowrap">{item.start_time} - {item.end_time}</td>
                  <td className="p-3 md:p-4 font-semibold text-gray-900 dark:text-white">{item.subject_name}</td>
                  <td className="p-3 md:p-4"><span className="text-[10px] md:text-xs bg-gray-200 dark:bg-zinc-800 px-2 py-0.5 rounded text-gray-700 dark:text-zinc-300">{item.type}</span></td>
                  <td className="p-3 md:p-4 text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap">{item.room_name}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// SHARED BOOKING PANEL
// ==========================================
function BookingPanel({ role, rooms, token, onBookingSuccess }) {
  const [selectedFloor, setSelectedFloor] = useState('1'); 
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [targetYear, setTargetYear] = useState('1'); 
  const [targetSemester, setTargetSemester] = useState('1');
  const [selectedDate, setSelectedDate] = useState(''); 
  const [startTime, setStartTime] = useState('09:00'); 
  const [endTime, setEndTime] = useState('10:00');
  const [purpose, setPurpose] = useState(''); 
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  
  const [masterTimetable, setMasterTimetable] = useState([]);
  const [requestMode, setRequestMode] = useState(false);
  const [prefType, setPrefType] = useState('Theory (Lecture Hall)');
  const [prefFloor, setPrefFloor] = useState('Any Floor');

  const floorRooms = useMemo(() => { return rooms.filter(room => room.name.startsWith(selectedFloor)); }, [rooms, selectedFloor]);
  useEffect(() => { if (floorRooms.length > 0) setSelectedRoomId(floorRooms[0].id); else setSelectedRoomId(''); }, [floorRooms]);

  useEffect(() => {
    axios.get('https://campussync-api-pwdr.onrender.com/api/semester/timetable')
      .then(res => setMasterTimetable(res.data))
      .catch(() => {});
  }, []);

  const validDates = useMemo(() => {
    const dates = []; const today = new Date(); const maxDays = role === 'admin' ? 180 : 7; 
    for (let i = 0; i <= maxDays; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      if (d.getDay() !== 0) { dates.push({ value: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, display: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) }); }
    }
    if (dates.length > 0 && !selectedDate) setSelectedDate(dates[0].value);
    return dates;
  }, [role]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedRoomId) return setFeedback({ type: 'error', text: 'No room selected.' });

    const dayOfWeek = new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' });
    const selectedRoom = rooms.find(r => String(r.id) === String(selectedRoomId));

    const isDoubleBooked = masterTimetable.some(t => {
      const isSameRoom = t.room_name === selectedRoom?.name;
      const isSameDay = t.day_of_week === dayOfWeek;
      if (isSameRoom && isSameDay) {
        const tStart = t.start_time.slice(0, 5); 
        const tEnd = t.end_time.slice(0, 5);
        return (startTime < tEnd && endTime > tStart);
      }
      return false;
    });

    if (isDoubleBooked && role === 'faculty' && !requestMode) {
      setRequestMode(true);
      return setFeedback({ type: 'error', text: 'Room is occupied! You can submit an override request below.' });
    }
    
    if (isDoubleBooked && role === 'admin') {
      return setFeedback({ type: 'error', text: 'Double Booking Prevented: Room has a scheduled class at this time.' });
    }

    try {
      const startIso = new Date(`${selectedDate}T${startTime}:00`).toISOString();
      const endIso = new Date(`${selectedDate}T${endTime}:00`).toISOString();
      const finalPurpose = requestMode ? `${purpose} (Pref: ${prefType}, ${prefFloor})` : purpose;

      const res = await axios.post('https://campussync-api-pwdr.onrender.com/api/bookings', { 
        roomId: selectedRoomId, 
        startTime: startIso, 
        endTime: endIso, 
        purpose: finalPurpose || 'Reserved', 
        yearAllocated: parseInt(targetYear), 
        semesterAllocated: parseInt(targetSemester),
        isPendingRequest: requestMode
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      setFeedback({ type: 'success', text: res.data.message });
      setRequestMode(false); 
      if (onBookingSuccess) onBookingSuccess();
    } catch (err) { setFeedback({ type: 'error', text: err.response?.data?.error || 'Conflict detected on server.' }); }
  };

  return (
    <section className={`border p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm h-fit w-full transition-all ${requestMode ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/40' : 'bg-white dark:bg-zinc-900/80 border-gray-200 dark:border-zinc-800'}`}>
      <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-4 md:mb-6">{role === 'admin' ? 'Allocate Room' : (requestMode ? 'Request Room Override' : 'Reserve Room')}</h2>
      
      {feedback.text && <div className={`mb-4 text-xs md:text-sm font-bold p-3 rounded-lg border ${feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-500/30 dark:text-emerald-400' : 'bg-red-50 border-red-200 text-red-700 dark:bg-rose-950/40 dark:border-rose-500/30 dark:text-rose-400'}`}>{feedback.text}</div>}
      
      <form onSubmit={handleBooking} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 border-b border-gray-200 dark:border-zinc-800 pb-4 mb-4">
          <div>
            <label className="block text-[10px] uppercase text-gray-500 dark:text-zinc-400 mb-1">Target Year</label>
            <select value={targetYear} onChange={(e) => { setTargetYear(e.target.value); setTargetSemester(String(e.target.value * 2 - 1)); }} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 outline-none transition"><option value="1">1st Year</option><option value="2">2nd Year</option><option value="3">3rd Year</option><option value="4">4th Year</option></select>
          </div>
          <div>
            <label className="block text-[10px] uppercase text-gray-500 dark:text-zinc-400 mb-1">Target Semester</label>
            <select value={targetSemester} onChange={(e) => setTargetSemester(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-blue-500 outline-none transition"><option value={targetYear * 2 - 1}>Sem {targetYear * 2 - 1}</option><option value={targetYear * 2}>Sem {targetYear * 2}</option></select>
          </div>
        </div>

        {requestMode ? (
          <div className="bg-amber-100 dark:bg-amber-900/40 p-4 rounded-xl border border-amber-200 dark:border-amber-700/50 mb-4 animate-fade-in">
            <h4 className="text-sm font-bold text-amber-800 dark:text-amber-200 mb-3">Administrator Preferences</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={prefType} onChange={e=>setPrefType(e.target.value)} className="w-full bg-white dark:bg-zinc-950 border border-amber-200 dark:border-amber-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none">
                <option value="Theory (Lecture Hall)">Theory (Lecture Hall)</option>
                <option value="Lab (Computer Lab)">Lab (Computer Lab)</option>
              </select>
              <select value={prefFloor} onChange={e=>setPrefFloor(e.target.value)} className="w-full bg-white dark:bg-zinc-950 border border-amber-200 dark:border-amber-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none">
                <option value="Any Floor">Any Floor</option>
                <option value="Floor 1">Floor 1</option>
                <option value="Floor 2">Floor 2</option>
                <option value="Floor 3">Floor 3</option>
                <option value="Floor 4">Floor 4</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <select value={selectedFloor} onChange={(e) => setSelectedFloor(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white focus:border-blue-500 outline-none transition"><option value="1">Floor 1</option><option value="2">Floor 2</option><option value="3">Floor 3</option><option value="4">Floor 4</option></select>
            <select value={selectedRoomId} onChange={(e) => setSelectedRoomId(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white focus:border-blue-500 outline-none transition">{floorRooms.length === 0 ? <option value="">No rooms</option> : floorRooms.map(r => (<option key={r.id} value={r.id}>{r.name}</option>))}</select>
          </div>
        )}

        <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-blue-600 dark:text-blue-400 font-bold focus:border-blue-500 outline-none transition">{validDates.map(date => <option key={date.value} value={date.value}>{date.display}</option>)}</select>
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white focus:border-blue-500 outline-none transition" required />
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white focus:border-blue-500 outline-none transition" required />
        </div>
        <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-500 focus:border-blue-500 outline-none transition" placeholder="Purpose (e.g. Data Structures Lab)" required />
        
        <button type="submit" className={`w-full font-bold py-3.5 rounded-xl shadow-sm transition text-sm md:text-base ${requestMode ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
          {requestMode ? 'Submit Override Request to Admin' : 'Confirm Reservation'}
        </button>

        {requestMode && (
          <button type="button" onClick={() => {setRequestMode(false); setFeedback({type:'', text:''});}} className="w-full text-center text-xs text-gray-500 hover:text-gray-700 dark:text-zinc-400 mt-2 font-semibold">
            Cancel Request
          </button>
        )}
      </form>
    </section>
  );
}

// ==========================================
// UNIFIED ENTERPRISE DIALOG ENGINE
// ==========================================
function UIDialog({ config, onClose }) {
  const [input, setInput] = useState('');
  const handleConfirm = () => { if (config.type === 'prompt' && !input.trim()) return; config.onConfirm(input); };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 dark:bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 w-full max-w-sm md:max-w-md rounded-2xl shadow-2xl p-5 md:p-6 transform transition-all">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">{config.title}</h3>
        <p className="text-xs md:text-sm text-gray-600 dark:text-zinc-400 mb-5 md:mb-6 leading-relaxed">{config.message}</p>

        {config.type === 'prompt' && (
          <input type="text" autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder={config.placeholder} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white mb-6 focus:border-blue-500 outline-none transition text-sm" />
        )}

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
          <button onClick={onClose} className="w-full sm:w-auto px-4 py-2 text-sm font-bold text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition">Cancel</button>
          <button onClick={handleConfirm} className={`w-full sm:w-auto px-4 py-2 text-sm font-bold text-white rounded-lg transition shadow-sm ${config.confirmColor || 'bg-blue-600 hover:bg-blue-700'}`}>{config.confirmText || 'Confirm'}</button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// SECURITY: FORCED PASSWORD RESET SCREEN
// ==========================================
function ForceResetScreen() {
  const [newPassword, setNewPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState(''); const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return setError("Passwords do not match."); if (newPassword.length < 6) return setError("Password must be at least 6 characters.");
    try { const token = localStorage.getItem('token'); await axios.put('https://campussync-api-pwdr.onrender.com/api/users/force-reset-password', { newPassword }, { headers: { Authorization: `Bearer ${token}` } }); localStorage.removeItem('forceReset'); window.location.reload(); } catch (err) { setError("Failed to update password. Please try again."); }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-red-200 dark:border-rose-500/30 p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-xl dark:shadow-rose-900/10 max-w-md w-full relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-red-600 dark:bg-rose-500"></div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2"><span className="text-red-600 dark:text-white">🔒</span> Security Alert</h2>
        <p className="text-xs md:text-sm text-gray-600 dark:text-zinc-400 mb-6 leading-relaxed">You are logging in with a default generated password. For campus network security, you must create a secure, private password before accessing the portal.</p>
        {error && <div className="bg-red-50 dark:bg-rose-950/50 text-red-600 dark:text-rose-400 p-3 rounded-lg mb-4 text-xs md:text-sm font-bold border border-red-200 dark:border-rose-900/50">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-1">New Password</label>
            <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white focus:border-red-500 dark:focus:border-rose-500 outline-none transition" placeholder="Minimum 6 characters" required />
          </div>
          <div>
            <label className="block text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-1">Confirm Password</label>
            <input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 md:py-3 text-sm md:text-base text-gray-900 dark:text-white focus:border-red-500 dark:focus:border-rose-500 outline-none transition" placeholder="Type it again" required />
          </div>
          <button type="submit" className="w-full mt-2 bg-red-600 hover:bg-red-700 dark:bg-rose-600 dark:hover:bg-rose-500 text-white font-bold py-3 md:py-3.5 rounded-xl transition shadow-sm text-sm md:text-base">Update Password & Continue</button>
        </form>
        <p className="mt-6 md:mt-8 text-center text-[9px] md:text-[10px] text-gray-500 dark:text-zinc-500 font-semibold uppercase tracking-wider">Having trouble? Contact the admin team at <br/><a href="mailto:admin@college.edu" className="text-blue-600 dark:text-blue-400 hover:underline normal-case">admin@college.edu</a></p>
      </div>
    </div>
  );
}