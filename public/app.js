const form = document.getElementById('studentForm');
const message = document.getElementById('message');
const button = document.getElementById('submitBtn');
form.addEventListener('submit', async (event) => {
  event.preventDefault(); message.textContent = ''; message.className = '';
  if (!document.getElementById('consent').checked) return;
  const data = Object.fromEntries(new FormData(form).entries());
  button.disabled = true; button.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/students', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Submission failed.');
    form.reset(); message.textContent = '✓ ' + result.message; message.className = 'success';
  } catch (error) { message.textContent = error.message; message.className = 'error'; }
  finally { button.disabled = false; button.innerHTML = 'Submit information <span>→</span>'; }
});
