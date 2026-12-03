const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const school = require('../controllers/school.controller');

// Public route
router.post('/admissions', school.createAdmission);

// Protected routes
router.get('/stats', verifyToken, school.getStats);

router.get('/students', verifyToken, school.getStudents);
router.post('/students', verifyToken, requireRole('admin'), school.addStudent);
router.put('/students/:id', verifyToken, requireRole('admin'), school.updateStudent);
router.delete('/students/:id', verifyToken, requireRole('admin'), school.deleteStudent);

router.get('/teachers', verifyToken, school.getTeachers);
router.post('/teachers', verifyToken, requireRole('admin'), school.addTeacher);
router.delete('/teachers/:id', verifyToken, requireRole('admin'), school.deleteTeacher);

router.get('/classes', verifyToken, school.getClasses);
router.post('/classes', verifyToken, requireRole('admin'), school.addClass);
router.delete('/classes/:id', verifyToken, requireRole('admin'), school.deleteClass);

router.get('/subjects', verifyToken, school.getSubjects);
router.post('/subjects', verifyToken, requireRole('admin'), school.addSubject);
router.delete('/subjects/:id', verifyToken, requireRole('admin'), school.deleteSubject);

router.get('/timetable', verifyToken, school.getTimetable);
router.post('/timetable', verifyToken, requireRole('admin'), school.addTimetable);
router.delete('/timetable/:id', verifyToken, requireRole('admin'), school.deleteTimetable);

router.get('/admissions', verifyToken, requireRole('admin'), school.getAdmissions);
router.patch('/admissions/:id', verifyToken, requireRole('admin'), school.updateAdmissionStatus);
router.delete('/admissions/:id', verifyToken, requireRole('admin'), school.deleteAdmission);

router.get('/attendance', verifyToken, school.getAttendance);
router.post('/attendance', verifyToken, school.markAttendance);

router.get('/fees', verifyToken, requireRole('admin'), school.getFees);
router.post('/fees', verifyToken, requireRole('admin'), school.addFee);
router.patch('/fees/:id', verifyToken, requireRole('admin'), school.updateFeeStatus);

router.get('/notices', verifyToken, school.getNotices);
router.post('/notices', verifyToken, requireRole('admin'), school.addNotice);
router.delete('/notices/:id', verifyToken, requireRole('admin'), school.deleteNotice);

router.get('/results', verifyToken, school.getResults);
router.post('/results', verifyToken, school.saveResult);

module.exports = router;
