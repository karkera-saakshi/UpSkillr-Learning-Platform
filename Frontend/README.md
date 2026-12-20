# UpSkillr Frontend

React + Vite. Start the backend first (port 5000), then:

    cd Frontend
    npm install
    npm run dev     # http://localhost:5173

- Theme colours: top of `src/index.css` (`:root` variables).
- Role navigation: `src/roles.js`. Responsive shell: `src/components/Layout.jsx`.
- Instructor/admin pages plug into the placeholder routes in `src/App.jsx`.

## Instructor workspace (new)
- Routes: `/instructor` (dashboard), `/instructor/questions`, `/instructor/questions/:id` — instructor role only (admin is a separate role).
- Try without a backend: `npm run dev -- --mode demo`, log in with any email starting `instructor` (e.g. instructor@test.com) and any password.
- Real backend: implement the 4 endpoints listed at the top of `src/qaApi.js`; run normally without demo mode.

## Admin console (new, frontend only)
- Route `/admin` (admin role only). Sample data lives in `src/adminData.js`; no backend calls yet.
- Demo: `npm run demo`, log in with any email starting `admin` (e.g. admin@test.com).

## Sign up roles
The sign-up form offers Learner, Instructor and Admin. In demo mode (`npm run demo`) the chosen role is used directly, so you can sign up as any of the three with no backend. With a real backend, make sure it accepts `role: "admin"` on register.
