# CampusConnect — Student Data Collection Website

A responsive student registration website with a password-protected admin dashboard and CSV export. It uses only built-in Node.js modules; no npm packages are required.

## Requirements
- Node.js 18 or newer

## Run locally
1. Extract the ZIP.
2. Open a terminal inside the `student-data-website` folder.
3. Run `npm start` (or `node server.js`).
4. Open `http://localhost:3000` in your browser.

## Admin dashboard
Open `http://localhost:3000/admin`. Your browser will ask for credentials.
- Default username: `admin`
- Default password: `change-this-password`

**Change the default password before collecting real information.** Example on Linux/macOS:

```bash
ADMIN_USER=admin ADMIN_PASSWORD='use-a-long-unique-password' npm start
```

PowerShell:

```powershell
$env:ADMIN_USER='admin'
$env:ADMIN_PASSWORD='use-a-long-unique-password'
npm start
```

Submissions are stored in `data/students.json`. The admin page can export them to CSV.

## Important deployment and privacy notes
- This starter app is intended for local use or deployment behind HTTPS on a trusted server. Do not expose it publicly over plain HTTP.
- Set a strong admin password and restrict server access. The simple built-in Basic Authentication is suitable for a starter project, not a substitute for a production identity system.
- Back up `data/students.json` securely. It contains personal information.
- Collect only information your institution genuinely needs, publish an appropriate privacy notice, and obtain any required permissions before collecting student data.
- The form prevents duplicate email submissions but does not include advanced spam protection, account management, or multi-admin roles.
