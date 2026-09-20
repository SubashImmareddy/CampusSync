const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const helmet = require('helmet'); 
const rateLimit = require('express-rate-limit'); 
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(helmet()); 

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 10, 
  skipSuccessfulRequests: true, 
  message: { error: 'Too many login attempts from this IP, please try again after 15 minutes.' }
});

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'student',
        status VARCHAR(20) DEFAULT 'active'
      );
      CREATE TABLE IF NOT EXISTS rooms (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(50) NOT NULL,
        capacity INT NOT NULL,
        facilities TEXT
      );
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        start_time TIMESTAMP NOT NULL,
        end_time TIMESTAMP NOT NULL,
        purpose TEXT,
        is_semester_fixed BOOLEAN DEFAULT FALSE,
        status VARCHAR(20) DEFAULT 'approved',
        admin_notes TEXT,
        year_allocated INT,
        semester_allocated INT
      );
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        type VARCHAR(50) NOT NULL,
        year INT NOT NULL,
        semester INT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS timetables (
        id SERIAL PRIMARY KEY,
        subject_id INT REFERENCES subjects(id) ON DELETE CASCADE,
        room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
        day_of_week VARCHAR(20) NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL
      );
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_read BOOLEAN DEFAULT FALSE
      );
    `);

    const patches = [
      "ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_status_check;",
      "ALTER TABLE rooms DROP CONSTRAINT IF EXISTS rooms_type_check;",
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS password VARCHAR(255);",
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'student';",
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';",
      "ALTER TABLE users DROP COLUMN IF EXISTS password_hash;",
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS year INT;",
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS semester INT;",
      "ALTER TABLE users ADD COLUMN IF NOT EXISTS force_reset BOOLEAN DEFAULT FALSE;" 
    ];
    for (let query of patches) {
      try { await pool.query(query); } catch (e) { /* ignore */ }
    }
    console.log('Database tables verified successfully.');
    await seedRooms();
    await seedAdmin(); 
  } catch (err) { console.error('Database initialization error:', err.message); }
}

async function seedRooms() {
  try {
    const check = await pool.query("SELECT COUNT(*) FROM rooms");
    if (parseInt(check.rows[0].count) !== 32) {
      console.log('Generating Bulletproof 32-Room Campus...');
      await pool.query('TRUNCATE rooms CASCADE'); 
      const floors = [1, 2, 3, 4];
      for (const floor of floors) {
        for (let i = 1; i <= 5; i++) {
          await pool.query('INSERT INTO rooms (name, type, capacity, facilities) VALUES ($1, $2, $3, $4)', [`${floor}0${i} - Lecture Hall`, 'Lecture Hall', 60, 'Projector, Smart Board']);
        }
        for (let i = 6; i <= 8; i++) {
          await pool.query('INSERT INTO rooms (name, type, capacity, facilities) VALUES ($1, $2, $3, $4)', [`${floor}0${i} - Computer Lab`, 'Computer Lab', 40, 'High-End PCs, Projector']);
        }
      }
      console.log('Pristine 32-Room Campus seeded successfully!');
    }
  } catch (err) { console.error('Error seeding rooms:', err.message); }
}

async function seedAdmin() {
  try {
    const checkAdmin = await pool.query("SELECT * FROM users WHERE role = 'admin'");
    if (checkAdmin.rows.length === 0) {
      const hashed = await bcrypt.hash('admin123', 10);
      await pool.query(
        "INSERT INTO users (name, email, password, role, status) VALUES ($1, $2, $3, $4, $5)",
        ['Master Admin', 'admin@college.edu', hashed, 'admin', 'active']
      );
      console.log('✅ Default Master Admin created (First run only)!');
    }
  } catch (err) { console.error('Error seeding admin:', err.message); }
}

initDB();

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token missing' });
  jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user; 
    next();
  });
};

// ==========================================
// AUTH & USERS
// ==========================================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, year, semester } = req.body;
    if (!password) return res.status(400).json({ error: 'A password is required to create a user.' });
    
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role, status, year, semester) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, name, email, role, status',
      [name, email, hashed, role || 'faculty', 'active', year || null, semester || null] 
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/bulk-register', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    
    const { collegeCode, admissionYear, deptCode, startRoll, endRoll, year, semester } = req.body;
    let createdCount = 0;

    for (let i = parseInt(startRoll); i <= parseInt(endRoll); i++) {
      const rollStr = String(i).padStart(3, '0');
      const studentId = `${collegeCode}${admissionYear}${deptCode}${rollStr}`;
      const email = `${studentId}@college.edu`;
      
      const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      
      if (exists.rows.length === 0) {
        const hashed = await bcrypt.hash(studentId, 10);
        await pool.query(
          'INSERT INTO users (name, email, password, role, status, year, semester, force_reset) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
          [studentId, email, hashed, 'student', 'active', parseInt(year), parseInt(semester), true] 
        );
        createdCount++;
      }
    }
    res.json({ message: `Successfully provisioned ${createdCount} new student accounts!` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', loginLimiter, async (req, res) => { 
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }
    
    if (result.rows[0].status === 'frozen') {
      return res.status(403).json({ error: 'This account has been frozen by the IT Administrator.' });
    }
    
    if (!result.rows[0].password) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, result.rows[0].password);
    if (!match) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }
    
    const token = jwt.sign({ id: result.rows[0].id, role: result.rows[0].role }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '8h' });
    res.json({ token, role: result.rows[0].role, forceReset: result.rows[0].force_reset, year: result.rows[0].year, semester: result.rows[0].semester });
  } catch (err) { 
    console.error("Login Error:", err.message);
    res.status(500).json({ error: 'Authentication service unavailable. Please contact support.' }); 
  }
});

app.put('/api/users/force-reset-password', verifyToken, async (req, res) => {
  try {
    if (!req.body.newPassword) return res.status(400).json({ error: 'A new password is required.' });
    const hashed = await bcrypt.hash(req.body.newPassword, 10);
    await pool.query('UPDATE users SET password = $1, force_reset = FALSE WHERE id = $2', [hashed, req.user.id]);
    res.json({ message: 'Password updated successfully. Access granted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/users', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  const result = await pool.query('SELECT id, name, email, role, status, year, semester FROM users ORDER BY name ASC');
  res.json(result.rows);
});

app.delete('/api/users/batch', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { year, semester } = req.query;
    await pool.query('DELETE FROM users WHERE role = $1 AND year = $2 AND semester = $3', ['student', year, semester]);
    res.json({ message: `Successfully deleted all students in Year ${year}, Semester ${semester}.` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/users/:id/status', verifyToken, async (req, res) => {
  await pool.query('UPDATE users SET status = $1 WHERE id = $2', [req.body.status, req.params.id]);
  res.json({ message: 'Status updated' });
});

app.put('/api/users/:id/password', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized.' });
  if (!req.body.newPassword) return res.status(400).json({ error: 'Password required' });
  const hashed = await bcrypt.hash(req.body.newPassword, 10);
  await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, req.params.id]);
  res.json({ message: 'Password updated successfully' });
});

app.delete('/api/users/:id', verifyToken, async (req, res) => {
  await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ==========================================
// ROOMS, SEMESTER SUBJECTS & TIMETABLE
// ==========================================
app.get('/api/rooms', async (req, res) => {
  res.json((await pool.query('SELECT * FROM rooms ORDER BY name ASC')).rows);
});

app.post('/api/semester/subjects', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { year, semester, theory = [], labs = [] } = req.body;
    const cleanTheory = Array.isArray(theory) ? theory.filter(n => n && n.trim()) : [];
    const cleanLabs = Array.isArray(labs) ? labs.filter(n => n && n.trim()) : [];
    if (cleanTheory.length === 0 && cleanLabs.length === 0) return res.status(400).json({ error: 'Please enter at least one valid subject name.' });

    for (let name of cleanTheory) await pool.query('INSERT INTO subjects (name, type, year, semester) VALUES ($1, $2, $3, $4)', [name.trim(), 'Theory', parseInt(year), parseInt(semester)]);
    for (let name of cleanLabs) await pool.query('INSERT INTO subjects (name, type, year, semester) VALUES ($1, $2, $3, $4)', [name.trim(), 'Lab', parseInt(year), parseInt(semester)]);
    res.json({ message: 'Subjects saved successfully!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/semester/subjects', async (req, res) => {
  res.json((await pool.query('SELECT * FROM subjects ORDER BY year, semester, type, name')).rows);
});

app.delete('/api/semester/subjects/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    await pool.query('DELETE FROM subjects WHERE id = $1', [req.params.id]);
    res.json({ message: 'Subject removed successfully.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/semester/subjects-clear/:year/:semester', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    await pool.query('DELETE FROM subjects WHERE year = $1 AND semester = $2', [req.params.year, req.params.semester]);
    res.json({ message: `All subjects cleared for Year ${req.params.year}, Semester ${req.params.semester}.` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/semester/timetable', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { subjectId, roomId, dayOfWeek, startTime, endTime } = req.body;
    const conflict = await pool.query('SELECT * FROM timetables WHERE room_id = $1 AND day_of_week = $2 AND (start_time < $4 AND end_time > $3)', [roomId, dayOfWeek, startTime, endTime]);
    if (conflict.rows.length > 0) return res.status(409).json({ error: 'Room is already allocated for this time and day.' });

    await pool.query('INSERT INTO timetables (subject_id, room_id, day_of_week, start_time, end_time) VALUES ($1, $2, $3, $4, $5)', [subjectId, roomId, dayOfWeek, startTime, endTime]);
    res.json({ message: 'Allocation saved to Master Timetable!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/semester/timetable', async (req, res) => {
  res.json((await pool.query(`SELECT t.id, t.day_of_week, t.start_time, t.end_time, s.name as subject_name, s.type, s.year, s.semester, r.name as room_name FROM timetables t JOIN subjects s ON t.subject_id = s.id JOIN rooms r ON t.room_id = r.id ORDER BY s.year, s.semester, t.day_of_week, t.start_time`)).rows);
});

app.delete('/api/semester/timetable/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    await pool.query('DELETE FROM timetables WHERE id = $1', [req.params.id]);
    res.json({ message: 'Allocation removed.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ==========================================
// NOTIFICATIONS API
// ==========================================
app.get('/api/notifications', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/notifications/:id/read', verifyToken, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ==========================================
// MANUAL BOOKINGS ENGINE
// ==========================================
app.post('/api/bookings', verifyToken, async (req, res) => {
  try {
    const { roomId, startTime, endTime, purpose, yearAllocated, semesterAllocated, isPendingRequest } = req.body;
    const userRole = req.user.role;
    
    if (userRole === 'faculty') {
      const maxDate = new Date(); maxDate.setDate(maxDate.getDate() + 7); 
      if (new Date(startTime) > maxDate) return res.status(403).json({ error: 'Faculty restriction: 7 days max.' });
    }

    const finalStatus = isPendingRequest ? 'pending' : 'approved';

    if (!isPendingRequest) {
      const conflictCheck = await pool.query(`SELECT * FROM bookings WHERE room_id = $1 AND (start_time < $3 AND end_time > $2) AND status = 'approved'`, [roomId, startTime, endTime]);
      if (conflictCheck.rows.length > 0) return res.status(409).json({ error: 'Room conflict detected.' });
    }
    
    await pool.query('INSERT INTO bookings (room_id, user_id, start_time, end_time, purpose, is_semester_fixed, status, year_allocated, semester_allocated) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [roomId, req.user.id, startTime, endTime, purpose, userRole === 'admin', finalStatus, yearAllocated, semesterAllocated]);
    
    // --- AUTOMATED STUDENT NOTIFICATION ---
    // If a room is instantly confirmed, notify the affected students immediately.
    if (finalStatus === 'approved' && yearAllocated && semesterAllocated) {
      const rInfo = await pool.query('SELECT name FROM rooms WHERE id = $1', [roomId]);
      const students = await pool.query('SELECT id FROM users WHERE role = $1 AND year = $2 AND semester = $3', ['student', yearAllocated, semesterAllocated]);
      const dateStr = new Date(startTime).toLocaleDateString('en-US');
      
      for (let student of students.rows) {
        await pool.query('INSERT INTO notifications (user_id, message) VALUES ($1, $2)', [student.id, `Extra Class: "${purpose}" is scheduled in ${rInfo.rows[0].name} on ${dateStr}.`]);
      }
    }

    res.status(201).json({ message: isPendingRequest ? 'Override request submitted to Admin!' : 'Reservation confirmed!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/bookings', verifyToken, async (req, res) => {
  res.json((await pool.query(`SELECT b.id, b.start_time, b.end_time, b.purpose, b.status, b.admin_notes, b.year_allocated, b.semester_allocated, r.name as room_name, u.name as user_name FROM bookings b JOIN rooms r ON b.room_id = r.id JOIN users u ON b.user_id = u.id ORDER BY b.start_time DESC`)).rows);
});

app.get('/api/faculty/bookings', verifyToken, async (req, res) => {
  res.json((await pool.query(`SELECT b.id, b.start_time, b.end_time, b.purpose, b.status, b.admin_notes, b.year_allocated, b.semester_allocated, r.name as room_name FROM bookings b JOIN rooms r ON b.room_id = r.id WHERE b.user_id = $1 ORDER BY b.start_time DESC`, [req.user.id])).rows);
});

app.delete('/api/bookings/clear-rejected', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { filter } = req.query;
    
    if (filter === '24h') {
      await pool.query("DELETE FROM bookings WHERE status = 'rejected' AND end_time < NOW() - INTERVAL '24 HOURS'");
      res.json({ message: 'Rejected bookings older than 24 hours cleared.' });
    } else {
      await pool.query("DELETE FROM bookings WHERE status = 'rejected'");
      res.json({ message: 'All rejected bookings cleared.' });
    }
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/bookings/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role === 'admin') await pool.query('DELETE FROM bookings WHERE id = $1', [req.params.id]);
    else await pool.query('DELETE FROM bookings WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ message: 'Booking removed.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/bookings/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
    const { action, notes, newRoomId } = req.body;
    
    // Fetch existing booking info so we know who to notify
    const bInfo = await pool.query('SELECT user_id, purpose, start_time, end_time, year_allocated, semester_allocated FROM bookings WHERE id = $1', [req.params.id]);
    if (bInfo.rows.length === 0) return res.status(404).json({error: 'Booking not found'});
    const { user_id, purpose, start_time, end_time, year_allocated, semester_allocated } = bInfo.rows[0];

    if (action === 'reject') {
      await pool.query('UPDATE bookings SET status = $1, admin_notes = $2 WHERE id = $3', ['rejected', notes, req.params.id]);
      await pool.query('INSERT INTO notifications (user_id, message) VALUES ($1, $2)', [user_id, `Your room request for "${purpose}" was rejected. Reason: ${notes}`]);
      return res.json({ message: 'Rejected successfully.' });
    }

    if (action === 'reallocate') {
      await pool.query('UPDATE bookings SET room_id = $1, admin_notes = $2, status = $4 WHERE id = $3', [newRoomId, 'Approved & Moved by Admin', req.params.id, 'approved']);
      const rInfo = await pool.query('SELECT name FROM rooms WHERE id = $1', [newRoomId]);
      
      // Notify the Faculty who requested it
      await pool.query('INSERT INTO notifications (user_id, message) VALUES ($1, $2)', [user_id, `URGENT: Your booking "${purpose}" has been approved and allocated to ${rInfo.rows[0].name}.`]);
      
      // --- AUTOMATED STUDENT NOTIFICATION ---
      // Notify all students in the assigned year/sem that the extra class is confirmed
      if (year_allocated && semester_allocated) {
        const students = await pool.query('SELECT id FROM users WHERE role = $1 AND year = $2 AND semester = $3', ['student', year_allocated, semester_allocated]);
        const dateStr = new Date(start_time).toLocaleDateString('en-US');
        
        for (let student of students.rows) {
          await pool.query('INSERT INTO notifications (user_id, message) VALUES ($1, $2)', [student.id, `Extra Class: "${purpose}" is scheduled in ${rInfo.rows[0].name} on ${dateStr}.`]);
        }
      }

      return res.json({ message: 'Room allocated and Faculty & Students notified.' });
    }
  } catch (err) { res.status(500).json({ error: err.message }); }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));