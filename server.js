const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-this-password';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'students.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', { mode: 0o600 });

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}
function readStudents() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return []; }
}
function isAdmin(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;
  let decoded;
  try { decoded = Buffer.from(header.slice(6), 'base64').toString(); } catch { return false; }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  const user = decoded.slice(0, i), pass = decoded.slice(i + 1);
  const safeEqual = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
  return safeEqual(user, ADMIN_USER) && safeEqual(pass, ADMIN_PASSWORD);
}
function requireAdmin(req, res) {
  if (isAdmin(req)) return true;
  res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Student Admin", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Admin login required');
  return false;
}
function getBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''; req.on('data', chunk => { raw += chunk; if (raw.length > 20000) { reject(new Error('Request too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}
function clean(value, max = 120) { return String(value ?? '').trim().slice(0, max); }
function serveFile(res, file) {
  const ext = path.extname(file);
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ico': 'image/x-icon' };
  fs.readFile(file, (err, data) => err ? send(res, 404, 'Not found', 'text/plain; charset=utf-8') : send(res, 200, data.toString(), types[ext] || 'application/octet-stream'));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'POST' && url.pathname === '/api/students') {
    try {
      const body = await getBody(req);
      const student = {
        id: crypto.randomUUID(), submittedAt: new Date().toISOString(),
        fullName: clean(body.fullName, 100), email: clean(body.email, 150).toLowerCase(),
        phone: clean(body.phone, 20), dateOfBirth: clean(body.dateOfBirth, 10),
        gender: clean(body.gender, 30), course: clean(body.course, 100),
        studyYear: clean(body.studyYear, 40), college: clean(body.college, 150),
        city: clean(body.city, 100), guardianPhone: clean(body.guardianPhone, 20)
      };
      if (!student.fullName || !student.email || !student.phone || !student.course || !student.studyYear || !student.college) return send(res, 400, { error: 'Please complete all required fields.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) return send(res, 400, { error: 'Enter a valid email address.' });
      if (!/^[0-9+()\-\s]{7,20}$/.test(student.phone)) return send(res, 400, { error: 'Enter a valid phone number.' });
      const students = readStudents();
      if (students.some(s => s.email === student.email)) return send(res, 409, { error: 'A submission with this email already exists.' });
      students.push(student);
      fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2), { mode: 0o600 });
      return send(res, 201, { message: 'Registration submitted successfully.' });
    } catch (e) { return send(res, 400, { error: e.message || 'Unable to submit form.' }); }
  }
  if (req.method === 'GET' && url.pathname === '/api/students') {
    if (!requireAdmin(req, res)) return;
    return send(res, 200, readStudents());
  }
  if (req.method === 'GET' && url.pathname === '/admin') {
    if (!requireAdmin(req, res)) return;
    return serveFile(res, path.join(PUBLIC_DIR, 'admin.html'));
  }
  if (req.method === 'GET') {
    const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    const file = path.resolve(PUBLIC_DIR, requested);
    if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
    return serveFile(res, file);
  }
  send(res, 405, { error: 'Method not allowed' });
});
server.listen(PORT, () => console.log(`Student Data Website running at http://localhost:${PORT}`));
