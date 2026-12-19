const rows = document.getElementById('rows'); const count = document.getElementById('count'); const exportBtn = document.getElementById('exportBtn'); let students = [];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function load() {
  try {
    const response = await fetch('/api/students');
    if (!response.ok) throw new Error('Could not load records. Refresh and sign in again if asked.');
    students = await response.json(); count.textContent = `${students.length} record${students.length === 1 ? '' : 's'} received`;
    rows.innerHTML = students.length ? students.slice().reverse().map(s => `<tr><td><strong>${esc(s.fullName)}</strong><small>${esc(s.email)}</small></td><td>${esc(s.phone)}</td><td>${esc(s.course)}</td><td>${esc(s.studyYear)}</td><td>${esc(s.college)}<small>${esc(s.city)}</small></td><td>${new Date(s.submittedAt).toLocaleDateString()}</td></tr>`).join('') : '<tr><td colspan="6" class="empty">No submissions yet.</td></tr>';
    exportBtn.disabled = !students.length;
  } catch (e) { rows.innerHTML = `<tr><td colspan="6" class="empty">${esc(e.message)}</td></tr>`; count.textContent = 'Unavailable'; }
}
function csvCell(value) { return '"' + String(value ?? '').replace(/"/g, '""') + '"'; }
exportBtn.addEventListener('click', () => {
  const columns = ['fullName','email','phone','dateOfBirth','gender','course','studyYear','college','city','guardianPhone','submittedAt'];
  const csv = [columns.join(','), ...students.map(s => columns.map(k => csvCell(s[k])).join(','))].join('\r\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'student-submissions.csv'; a.click(); URL.revokeObjectURL(a.href);
});
load();
