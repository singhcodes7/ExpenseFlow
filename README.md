<div align="center">

<h1>ExpenseFlow</h1>

<p><b>Your finances, organised.</b><br/>
A full-stack expense and income tracker with budgets, charts and secure email-verified accounts.</p>

<p>
  <a href="https://expense-flow-tau-livid.vercel.app"><img src="https://img.shields.io/badge/LIVE%20DEMO-Open%20the%20app-22c55e?style=for-the-badge" alt="Live demo"></a>
  <a href="https://github.com/singhcodes7/ExpenseFlow/actions/workflows/ci.yml"><img src="https://github.com/singhcodes7/ExpenseFlow/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest">
</p>

<p>
  <a href="#features">Features</a> &nbsp;•&nbsp;
  <a href="#screenshots">Screenshots</a> &nbsp;•&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;•&nbsp;
  <a href="#getting-started">Getting started</a> &nbsp;•&nbsp;
  <a href="#deployment">Deployment</a> &nbsp;•&nbsp;
  <a href="#troubleshooting">Troubleshooting</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/dashboard-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/dashboard-light.png">
  <img alt="ExpenseFlow dashboard" src="assets/dashboard-dark.png" width="100%">
</picture>

</div>

<br/>

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>Secure accounts</h4>
      Email-verified registration, one-time email codes at login, password reset by email, and rotating refresh tokens in httpOnly cookies.
    </td>
    <td width="50%" valign="top">
      <h4>Expenses and income</h4>
      Add, edit and delete entries with custom categories and payment modes. Mark recurring items and major purchases.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>Monthly budget</h4>
      Set a spending limit and track progress against it. Capital assets can be kept out of the limit so one big purchase doesn't hide your everyday spending.
    </td>
    <td valign="top">
      <h4>Insights</h4>
      Summary cards, a spending breakdown by category, search, filters, sorting and one-click CSV export.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>Profile</h4>
      Edit your name and upload a profile picture, stored on Cloudinary.
    </td>
    <td valign="top">
      <h4>Polished experience</h4>
      Light and dark themes, and a layout that works from phones to wide desktop screens.
    </td>
  </tr>
</table>

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/dashboard-dark.png" alt="Dashboard in dark mode" width="100%"><br/>
      <sub><b>Dashboard</b> · dark</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/dashboard-light.png" alt="Dashboard in light mode" width="100%"><br/>
      <sub><b>Dashboard</b> · light</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/dashboard-mobile.png" alt="Dashboard in light mode" width="100%"><br/>
      <sub><b>Dashboard</b> · Mobile view</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/spending-overview.png" alt="Spending overview chart" width="100%"><br/>
      <sub><b>Spending overview</b></sub>
    </td>
    <td align="center">
      <img src="assets/income-overview.png" alt="Income overview" width="100%"><br/>
      <sub><b>Income overview</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/transactions.png" alt="Transactions list" width="100%"><br/>
      <sub><b>Transactions</b></sub>
    </td>
    <td align="center">
      <img src="assets/profile-page.png" alt="Profile page" width="100%"><br/>
      <sub><b>Profile</b></sub>
    </td>
  </tr>
</table>

<details>
<summary><b>More screens: authentication, OTP & password recovery</b></summary>
<br/>

<table>
  <tr>
    <td width="33%" align="center">
      <img src="assets/create-account.png" alt="Create account page" width="100%"><br/>
      <sub><b>Create account</b></sub>
    </td>
    <td width="33%" align="center">
      <img src="assets/login.png" alt="Login page" width="100%"><br/>
      <sub><b>Login</b></sub>
    </td>
    <td width="33%" align="center">
      <img src="assets/otp.png" alt="One-time password verification" width="100%"><br/>
      <sub><b>OTP verification</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/mail.png" alt="Verification email" width="100%"><br/>
      <sub><b>Verification email</b></sub>
    </td>
    <td align="center">
      <img src="assets/forgot-password.png" alt="Forgot password page" width="100%"><br/>
      <sub><b>Forgot password</b></sub>
    </td>
    <td align="center">
      <img src="assets/change-password.png" alt="Change password page" width="100%"><br/>
      <sub><b>Change password</b></sub>
    </td>
  </tr>
</table>

</details>

## Architecture

```mermaid
flowchart LR
    U([Browser]) -->|HTTPS| F["React + Vite<br/>Vercel"]
    F -->|"REST + httpOnly cookies"| B["Express + TypeScript API<br/>Render"]
    B --> D[("PostgreSQL<br/>Neon")]
    B --> M["Brevo<br/>transactional email"]
    B --> C["Cloudinary<br/>profile pictures"]
```

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Auth | JWT access tokens, rotating refresh tokens in httpOnly cookies, bcrypt |
| Security | helmet, CORS allow-list, rate limiting, zod validation |
| Email | Brevo transactional email API |
| Storage | Cloudinary (profile pictures) |
| Testing | Vitest, Supertest |
| CI | GitHub Actions |

<details>
<summary><b>Project structure</b></summary>

```
ExpenseFlow/
├── .github/workflows/     # CI
├── assets/                # README screenshots
├── backend/
│   ├── db/                # schema.sql
│   ├── src/
│   │   ├── middleware/   # auth, rate limiting, error handling
│   │   ├── routes/        # sessions, registration, passwords, profile, expenses, income, categories, budgets
│   │   ├── app.ts         # Express app, CORS and security setup
│   │   ├── config.ts      # environment configuration
│   │   └── mailer.ts      # transactional emails
│   ├── .env.example
│   └── render-build.sh
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── vercel.json        # SPA rewrite and client-side routing
└── README.md
```

</details>

## Getting started

### Prerequisites

- Node.js 22 or newer
- PostgreSQL 13 or newer
- A free [Brevo](https://www.brevo.com) account with an API key and a verified sender address (for verification, login and reset emails)

### 1. Clone

```bash
git clone https://github.com/singhcodes7/ExpenseFlow.git
cd ExpenseFlow
```

### 2. Database

Create an empty PostgreSQL database, then load the schema:

```bash
psql -U <db_user> -d <db_name> -f backend/db/schema.sql
```

### 3. Backend

```bash
cd backend
cp .env.example .env     # then fill in the values (see below)
npm install
npm run dev              # http://localhost:5000
```

### 4. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

> Without a `BREVO_API_KEY` the app still runs locally, but no emails are sent, so you won't receive verification links or login codes.

### Environment variables

<details>
<summary><b>Backend</b> · <code>backend/.env</code></summary>

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | API port | `5000` |
| `NODE_ENV` | `development` or `production` | |
| `DATABASE_URL` | Postgres connection string. SSL turns on automatically when NODE_ENV=production, or add ?sslmode=require to the URL | |
| `JWT_SECRET` | Secret used to sign access tokens (required) | |
| `BREVO_API_KEY` | Brevo API key used to send emails | |
| `EMAIL_FROM` | Sender address, which must be verified in Brevo | |
| `FRONTEND_URL` | Allowed browser origin and base URL for password-reset links | `http://localhost:5173` |
| `API_URL` | Public URL of this API, used in email verification links | `http://localhost:5000` |
| `COOKIE_SAMESITE` | `strict`, `lax` or `none` (see [Deployment](#deployment)) | `none` |
| `CLOUDINARY_URL` | Cloudinary connection string (`cloudinary://<api_key>:<api_secret>@<cloud_name>`) | |

For local development, set `COOKIE_SAMESITE=lax`.

</details>

<details>
<summary><b>Frontend</b> · <code>frontend/.env</code></summary>

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000` |

</details>

### Scripts

| Where | Command | What it does |
|-------|---------|--------------|
| backend | `npm run dev` | Start the API with auto-reload |
| backend | `npm run build` | Compile TypeScript to `dist/` |
| backend | `npm start` | Run the compiled server |
| backend | `npm test` | Run the test suite |
| frontend | `npm run dev` | Start the Vite dev server |
| frontend | `npm run build` | Production build |
| frontend | `npm run lint` | Run ESLint |

## Deployment

The live demo runs on a free setup:

| Part | Service | Notes |
|------|---------|-------|
| Database | Neon (or Supabase) | Run `backend/db/schema.sql`, then set `DATABASE_URL` on the backend |
| Backend | Render (or Railway, Fly) | Root directory `backend`, build `npm install && npm run build`, start `npm start`, health check path `/health` |
| Frontend | Vercel (or Netlify) | Root directory `frontend`, set `VITE_API_URL` to the deployed API URL |

After deploying, set these on the backend:

- `NODE_ENV=production`
- `FRONTEND_URL`: your frontend's address, with no trailing slash
- `API_URL`: the API's own public address, with no trailing slash
- `BREVO_API_KEY` and `EMAIL_FROM`
- `COOKIE_SAMESITE`:
  - `none` when the frontend and API are on unrelated domains, such as `*.vercel.app` and `*.onrender.com`. This needs HTTPS, and some browsers restrict such cookies.
  - `strict` or `lax` only if both share one site, for example `app.example.com` and `api.example.com`.

**Good to know**

- `VITE_API_URL` is baked into the frontend at build time, so redeploy the frontend after changing it.
- `frontend/vercel.json` sends every path to `index.html`. Without it, opening a link such as `/reset-password` directly shows a 404.
- If `CLOUDINARY_URL` isn't set, the app still runs, but profile picture uploads return an error.
- The Brevo free plan allows 300 emails per day. For better inbox placement, send from your own domain and set up SPF, DKIM and DMARC in Brevo.
- On free hosting plans the backend may take a few seconds to wake up after a quiet period.

## Troubleshooting

<details>
<summary><b>Common problems and fixes</b></summary>
<br/>

| Problem | Likely cause |
|---------|--------------|
| Email links open `localhost` | `FRONTEND_URL` (reset links) or `API_URL` (verification links) is not set on the deployed backend |
| Reset link shows a Vercel 404 | The `frontend/vercel.json` rewrite is missing |
| Requests blocked by CORS | `FRONTEND_URL` doesn't exactly match the frontend's address |
| Logged out after a page refresh | `COOKIE_SAMESITE` is `strict` while the frontend and API are on different domains |
| No emails arrive | `BREVO_API_KEY` is missing, or `EMAIL_FROM` isn't a verified sender in Brevo; check the Brevo transactional logs and your spam folder |
| "Please verify your email before logging in" | The verification link expired or was never opened; register again or use the resend option |

</details>

## Security

- Passwords are hashed with bcrypt; one-time codes and tokens are stored only as hashes.
- Refresh tokens are rotated on use and can be revoked.
- CORS only allows the configured frontend origin.
- Login, registration and password-reset endpoints are rate limited.
- Secrets live in environment variables. `.env` files are git-ignored, and only `.env.example` templates are committed.

<br/>

<div align="center">

Built by [@singhcodes7](https://github.com/singhcodes7)

If you find this project useful, consider giving it a star.

</div>

## License

Released under the [MIT License](LICENSE).