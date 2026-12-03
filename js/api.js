// API.JS — Fast fetch() helper with 600ms timeout + complete Demo fallback

const isLocalLiveServer =
  (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') &&
  window.location.port !== '5000';
const API_URL =
  window.location.protocol === 'file:' || isLocalLiveServer
    ? 'http://127.0.0.1:5000/api'
    : '/api';

const DEMO_DB = {
  students: [
    { id: 'STU-001', name: 'Kofi Boateng', className: 'Primary 5', gender: 'Male', dob: '2015-04-12', email: 'kofi.boateng@nextlevel.edu.gh', phone: '+233 24 111 2233', guardian: 'Mrs. Boateng', guardianPhone: '+233 24 111 2233', address: 'East Legon, Accra', status: 'Active' },
    { id: 'STU-002', name: 'Ama Serwaa', className: 'Primary 5', gender: 'Female', dob: '2015-08-21', email: 'ama.serwaa@nextlevel.edu.gh', phone: '+233 24 222 3344', guardian: 'Mr. Serwaa', guardianPhone: '+233 24 222 3344', address: 'Airport Residential, Accra', status: 'Active' },
    { id: 'STU-003', name: 'Yaw Mensah', className: 'JHS 1', gender: 'Male', dob: '2013-02-10', email: 'yaw.mensah@nextlevel.edu.gh', phone: '+233 20 333 4455', guardian: 'Mrs. Mensah', guardianPhone: '+233 20 333 4455', address: 'Tema Comm. 11', status: 'Active' },
    { id: 'STU-004', name: 'Abena Osei', className: 'Kindergarten', gender: 'Female', dob: '2021-05-14', email: 'abena.osei@nextlevel.edu.gh', phone: '+233 24 444 5566', guardian: 'Mr. Osei', guardianPhone: '+233 24 444 5566', address: 'Cantonments, Accra', status: 'Active' },
    { id: 'STU-005', name: 'Kwabena Owusu', className: 'Primary 5', gender: 'Male', dob: '2015-11-03', email: 'kwabena.owusu@nextlevel.edu.gh', phone: '+233 55 555 6677', guardian: 'Mrs. Owusu', guardianPhone: '+233 55 555 6677', address: 'Dansoman, Accra', status: 'Active' },
    { id: 'STU-006', name: 'Efua Darko', className: 'JHS 1', gender: 'Female', dob: '2013-09-18', email: 'efua.darko@nextlevel.edu.gh', phone: '+233 24 666 7788', guardian: 'Mr. Darko', guardianPhone: '+233 24 666 7788', address: 'Spintex, Accra', status: 'Active' }
  ],
  teachers: [
    { id: 'TCH-01', name: 'Mr. Emmanuel Osei', subject: 'Mathematics', className: 'Primary 5', phone: '+233 24 100 2001', status: 'Active' },
    { id: 'TCH-02', name: 'Ms. Akosua Frimpong', subject: 'English Language', className: 'Primary 4', phone: '+233 24 100 2002', status: 'Active' },
    { id: 'TCH-03', name: 'Mr. Daniel Appiah', subject: 'Integrated Science', className: 'JHS 1', phone: '+233 20 100 2003', status: 'Active' },
    { id: 'TCH-04', name: 'Mrs. Grace Adjei', subject: 'Early Years', className: 'Kindergarten', phone: '+233 55 100 2004', status: 'Active' }
  ],
  classes: [
    { id: 'CLS-01', name: 'Crèche', level: 'Early Years', teacher: 'Mrs. Grace Adjei', capacity: 20, enrolled: 16 },
    { id: 'CLS-02', name: 'Nursery', level: 'Early Years', teacher: 'Mrs. Grace Adjei', capacity: 25, enrolled: 22 },
    { id: 'CLS-03', name: 'Kindergarten', level: 'Early Years', teacher: 'Mrs. Grace Adjei', capacity: 30, enrolled: 26 },
    { id: 'CLS-04', name: 'Primary 5', level: 'Primary', teacher: 'Mr. Emmanuel Osei', capacity: 35, enrolled: 31 },
    { id: 'CLS-05', name: 'JHS 1', level: 'JHS', teacher: 'Mr. Daniel Appiah', capacity: 35, enrolled: 29 }
  ],
  subjects: [
    { id: 'SUB-01', code: 'MTH-101', name: 'Mathematics', department: 'STEM', teacher: 'Mr. Emmanuel Osei' },
    { id: 'SUB-02', code: 'ENG-102', name: 'English Language', department: 'Languages', teacher: 'Ms. Akosua Frimpong' },
    { id: 'SUB-03', code: 'SCI-103', name: 'Integrated Science', department: 'STEM', teacher: 'Mr. Daniel Appiah' },
    { id: 'SUB-04', code: 'ICT-104', name: 'Computing & ICT', department: 'Technology', teacher: 'Mr. Emmanuel Osei' }
  ],
  timetable: [
    { id: 'TT-01', className: 'Primary 5', day: 'Monday', time: '08:00 - 09:00', subject: 'Mathematics', teacher: 'Mr. Emmanuel Osei' },
    { id: 'TT-02', className: 'Primary 5', day: 'Tuesday', time: '09:00 - 10:00', subject: 'English Language', teacher: 'Ms. Akosua Frimpong' },
    { id: 'TT-03', className: 'Primary 5', day: 'Wednesday', time: '10:30 - 11:30', subject: 'Integrated Science', teacher: 'Mr. Daniel Appiah' },
    { id: 'TT-04', className: 'JHS 1', day: 'Monday', time: '09:00 - 10:00', subject: 'Integrated Science', teacher: 'Mr. Daniel Appiah' }
  ],
  admissions: [
    { id: 'APP-101', studentName: 'Nana Kwame', grade: 'Nursery', guardianName: 'Mr. Kofi Asare', phone: '+233 24 777 8899', date: '2026-12-01', status: 'Pending' },
    { id: 'APP-102', studentName: 'Adwoa Mansa', grade: 'Primary 1-3', guardianName: 'Mrs. Akua Mansa', phone: '+233 20 888 9900', date: '2026-12-02', status: 'Approved' }
  ],
  attendance: [
    { studentId: 'STU-001', studentName: 'Kofi Boateng', className: 'Primary 5', status: 'Present' },
    { studentId: 'STU-002', studentName: 'Ama Serwaa', className: 'Primary 5', status: 'Present' },
    { studentId: 'STU-005', studentName: 'Kwabena Owusu', className: 'Primary 5', status: 'Absent' }
  ],
  fees: [
    { id: 'PAY-201', studentName: 'Kofi Boateng', className: 'Primary 5', term: 'Term 1', amount: 1450, status: 'Paid' },
    { id: 'PAY-202', studentName: 'Ama Serwaa', className: 'Primary 5', term: 'Term 1', amount: 1450, status: 'Paid' },
    { id: 'PAY-203', studentName: 'Yaw Mensah', className: 'JHS 1', term: 'Term 1', amount: 800, status: 'Pending' }
  ],
  notices: [
    { id: 'NOT-01', title: 'PTA General Meeting', body: 'Saturday, 12th December at 9:00 AM in the Assembly Hall.', audience: 'All Parents', date: '2026-12-03', status: 'Published' },
    { id: 'NOT-02', title: 'End of Term 1 Examinations', body: 'Examinations begin 14th December for Primary and JHS.', audience: 'Students & Staff', date: '2026-12-02', status: 'Published' }
  ],
  results: [
    { studentId: 'STU-001', studentName: 'Kofi Boateng', subject: 'Mathematics', classScore: 28, examScore: 62, total: 90, grade: 'A' },
    { studentId: 'STU-002', studentName: 'Ama Serwaa', subject: 'Mathematics', classScore: 25, examScore: 55, total: 80, grade: 'A' },
    { studentId: 'STU-005', studentName: 'Kwabena Owusu', subject: 'Mathematics', classScore: 22, examScore: 48, total: 70, grade: 'B' }
  ]
};

function getToken() {
  return localStorage.getItem('teach_token') || '';
}

async function apiFetch(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 600);
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_URL}${path}`, { ...options, headers, signal: controller.signal });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  } finally {
    clearTimeout(timer);
  }
}
