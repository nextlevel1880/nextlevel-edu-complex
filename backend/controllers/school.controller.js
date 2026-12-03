// School Controller — Complete CRUD for teaching frontend + backend integration
const db = require('../data/db');

function getStats(req, res) {
  const pendingAdmissions = db.admissions.filter((a) => a.status === 'Pending').length;
  const presentToday = db.attendance.filter((a) => a.status === 'Present').length;
  res.json({
    success: true,
    stats: {
      totalStudents: db.students.length,
      totalTeachers: db.teachers.length,
      totalClasses: db.classes.length,
      pendingAdmissions,
      presentToday
    }
  });
}

// ── STUDENTS ──
function getStudents(req, res) {
  res.json({ success: true, students: db.students });
}

function addStudent(req, res) {
  const { name, className, gender, dob, email, phone, guardian, guardianPhone, address, status } = req.body;
  if (!name || !className) {
    return res.status(400).json({ success: false, message: 'Student name and class are required.' });
  }
  const newStudent = {
    id: 'STU-' + String(db.students.length + 1).padStart(3, '0'),
    name,
    className,
    gender: gender || 'Male',
    dob: dob || '',
    email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@nextlevel.edu.gh`,
    phone: phone || guardianPhone || '+233 24 000 0000',
    guardian: guardian || 'Parent',
    guardianPhone: guardianPhone || phone || '+233 24 000 0000',
    address: address || 'Accra, Ghana',
    status: status || 'Active'
  };
  db.students.unshift(newStudent);
  res.status(201).json({ success: true, student: newStudent });
}

function updateStudent(req, res) {
  const idx = db.students.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found.' });
  db.students[idx] = { ...db.students[idx], ...req.body };
  res.json({ success: true, student: db.students[idx] });
}

function deleteStudent(req, res) {
  db.students = db.students.filter((s) => s.id !== req.params.id);
  res.json({ success: true, message: 'Student removed.' });
}

// ── TEACHERS / STAFF ──
function getTeachers(req, res) {
  res.json({ success: true, teachers: db.teachers });
}

function addTeacher(req, res) {
  const { name, subject, className, phone, email } = req.body;
  if (!name || !subject) return res.status(400).json({ success: false, message: 'Name and subject required.' });
  const item = {
    id: 'TCH-' + String(db.teachers.length + 1).padStart(2, '0'),
    name,
    subject,
    className: className || 'Primary 5',
    phone: phone || '+233 24 000 0000',
    email: email || '',
    status: 'Active'
  };
  db.teachers.unshift(item);
  res.status(201).json({ success: true, teacher: item });
}

function deleteTeacher(req, res) {
  db.teachers = db.teachers.filter((t) => t.id !== req.params.id);
  res.json({ success: true });
}

// ── CLASSES ──
function getClasses(req, res) {
  res.json({ success: true, classes: db.classes });
}

function addClass(req, res) {
  const { name, level, teacher, capacity } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Class name required.' });
  const item = {
    id: 'CLS-' + String(db.classes.length + 1).padStart(2, '0'),
    name,
    level: level || 'Primary',
    teacher: teacher || 'TBA',
    capacity: Number(capacity) || 30,
    enrolled: 0
  };
  db.classes.push(item);
  res.status(201).json({ success: true, cls: item });
}

function deleteClass(req, res) {
  db.classes = db.classes.filter((c) => c.id !== req.params.id);
  res.json({ success: true });
}

// ── SUBJECTS ──
function getSubjects(req, res) {
  res.json({ success: true, subjects: db.subjects });
}

function addSubject(req, res) {
  const { code, name, department, teacher } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Subject name required.' });
  const item = {
    id: 'SUB-' + String(db.subjects.length + 1).padStart(2, '0'),
    code: code || 'SUB-' + (100 + db.subjects.length),
    name,
    department: department || 'General',
    teacher: teacher || 'TBA'
  };
  db.subjects.push(item);
  res.status(201).json({ success: true, subject: item });
}

function deleteSubject(req, res) {
  db.subjects = db.subjects.filter((s) => s.id !== req.params.id);
  res.json({ success: true });
}

// ── TIMETABLE ──
function getTimetable(req, res) {
  res.json({ success: true, timetable: db.timetable });
}

function addTimetable(req, res) {
  const { className, day, time, subject, teacher } = req.body;
  if (!className || !day || !subject) return res.status(400).json({ success: false, message: 'Missing fields.' });
  const item = {
    id: 'TT-' + String(db.timetable.length + 1).padStart(2, '0'),
    className,
    day,
    time: time || '08:00 - 09:00',
    subject,
    teacher: teacher || 'Staff'
  };
  db.timetable.push(item);
  res.status(201).json({ success: true, slot: item });
}

function deleteTimetable(req, res) {
  db.timetable = db.timetable.filter((t) => t.id !== req.params.id);
  res.json({ success: true });
}

// ── ADMISSIONS ──
function getAdmissions(req, res) {
  res.json({ success: true, admissions: db.admissions });
}

function createAdmission(req, res) {
  const { studentName, grade, guardianName, phone, email } = req.body;
  if (!studentName || !guardianName || !phone) {
    return res.status(400).json({ success: false, message: 'Please fill all required fields.' });
  }
  const newApp = {
    id: 'APP-' + Date.now().toString().slice(-4),
    studentName,
    grade: grade || 'Crèche',
    guardianName,
    phone,
    email: email || '',
    date: new Date().toISOString().split('T')[0],
    status: 'Pending'
  };
  db.admissions.unshift(newApp);
  res.status(201).json({ success: true, admission: newApp });
}

function updateAdmissionStatus(req, res) {
  const app = db.admissions.find((a) => a.id === req.params.id);
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
  app.status = req.body.status || 'Approved';
  res.json({ success: true, admission: app });
}

function deleteAdmission(req, res) {
  db.admissions = db.admissions.filter((a) => a.id !== req.params.id);
  res.json({ success: true });
}

// ── ATTENDANCE ──
function getAttendance(req, res) {
  res.json({ success: true, attendance: db.attendance });
}

function markAttendance(req, res) {
  const { studentId, studentName, className, status } = req.body;
  const today = new Date().toISOString().split('T')[0];
  const existing = db.attendance.find((a) => a.studentId === studentId && a.date === today);
  if (existing) {
    existing.status = status;
  } else {
    db.attendance.push({ studentId, studentName, className, date: today, status });
  }
  res.json({ success: true, attendance: db.attendance });
}

// ── SCHOOL FEES ──
function getFees(req, res) {
  res.json({ success: true, fees: db.fees });
}

function addFee(req, res) {
  const { studentName, className, term, amount, status } = req.body;
  if (!studentName || !amount) return res.status(400).json({ success: false, message: 'Student and amount required.' });
  const item = {
    id: 'PAY-' + Date.now().toString().slice(-3),
    studentName,
    className: className || 'Primary 5',
    term: term || 'Term 1',
    amount: Number(amount),
    status: status || 'Paid',
    date: new Date().toISOString().split('T')[0]
  };
  db.fees.unshift(item);
  res.status(201).json({ success: true, fee: item });
}

function updateFeeStatus(req, res) {
  const fee = db.fees.find((f) => f.id === req.params.id);
  if (!fee) return res.status(404).json({ success: false, message: 'Payment not found.' });
  fee.status = req.body.status || 'Paid';
  res.json({ success: true, fee });
}

// ── ANNOUNCEMENTS ──
function getNotices(req, res) {
  res.json({ success: true, notices: db.notices });
}

function addNotice(req, res) {
  const { title, body, audience } = req.body;
  if (!title || !body) return res.status(400).json({ success: false, message: 'Title and message required.' });
  const item = {
    id: 'NOT-' + Date.now().toString().slice(-3),
    title,
    body,
    audience: audience || 'All Users',
    date: new Date().toISOString().split('T')[0],
    status: 'Published'
  };
  db.notices.unshift(item);
  res.status(201).json({ success: true, notice: item });
}

function deleteNotice(req, res) {
  db.notices = db.notices.filter((n) => n.id !== req.params.id);
  res.json({ success: true });
}

// ── RESULTS ──
function getResults(req, res) {
  res.json({ success: true, results: db.results });
}

function saveResult(req, res) {
  const { studentId, studentName, subject, classScore, examScore } = req.body;
  const cScore = Number(classScore) || 0;
  const eScore = Number(examScore) || 0;
  const total = cScore + eScore;
  const grade = total >= 80 ? 'A' : total >= 70 ? 'B' : total >= 60 ? 'C' : total >= 50 ? 'D' : 'F';

  const existing = db.results.find((r) => r.studentId === studentId && r.subject === subject);
  if (existing) {
    existing.classScore = cScore;
    existing.examScore = eScore;
    existing.total = total;
    existing.grade = grade;
  } else {
    db.results.push({ id: db.results.length + 1, studentId, studentName, subject: subject || 'Mathematics', classScore: cScore, examScore: eScore, total, grade });
  }
  res.json({ success: true, results: db.results });
}

module.exports = {
  getStats,
  getStudents, addStudent, updateStudent, deleteStudent,
  getTeachers, addTeacher, deleteTeacher,
  getClasses, addClass, deleteClass,
  getSubjects, addSubject, deleteSubject,
  getTimetable, addTimetable, deleteTimetable,
  getAdmissions, createAdmission, updateAdmissionStatus, deleteAdmission,
  getAttendance, markAttendance,
  getFees, addFee, updateFeeStatus,
  getNotices, addNotice, deleteNotice,
  getResults, saveResult
};
