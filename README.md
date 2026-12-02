# Solvify

Solvify is a web-based coding practice platform, in the spirit of LeetCode, where students solve Data Structures and Algorithms problems, submit code for automatic testing, and track their progress in one place.

## Why I built it

To give students one place to practice coding, prepare for technical interviews, and see their learning progress over time.

## How it works

1. **User authentication.** Users register or log in with Firebase Authentication (email and password).
2. **Coding challenges.** Users browse a problem list, filter by difficulty, search by topic, and open a problem.
3. **Code submission.** Solutions are written in the in-browser editor and run against test cases inside a sandboxed Web Worker with a 3-second timeout.
4. **Feedback.** Each run returns a verdict (Accepted, Wrong Answer, Runtime Error, Compile Error, Time Limit Exceeded) plus input, expected and actual output for each failed case.
5. **Dashboard.** Users see solved counts, difficulty and topic breakdowns, recent activity, and can reset individual challenges or all progress.

## Technologies

| Technology | Purpose |
| --- | --- |
| HTML | Structure of the website |
| CSS | Styling and layout |
| JavaScript | Functionality and logic |
| React.js | Building interactive UI components (bundled with Vite, routed with React Router) |
| Firebase | User authentication |

## Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/<your-username>/solvify.git
cd solvify
npm install
cp .env.example .env     # then fill in your Firebase keys
npm run dev
```

### Firebase setup

1. Create a project at https://console.firebase.google.com.
2. Go to **Build > Authentication > Get started** and enable the **Email/Password** provider.
3. Go to **Project settings > Your apps**, add a Web app, and copy its config values into `.env`.
4. Under **Authentication > Settings > Authorized domains**, add your deployment domain when you deploy.

## Project structure

```
src/
  components/   Navbar, ProtectedRoute
  context/      AuthContext (Firebase auth state and helpers)
  data/         problems.js (problem statements, starter code, test cases)
  pages/        Login, Problems, Solve, Dashboard
  utils/        runner.js (Web Worker test runner), progress.js (per-user progress)
  firebase.js   Firebase initialisation from env variables
```

## Adding a problem

Append an object to `src/data/problems.js` with an `id`, `title`, `difficulty`, `topic`, `fnName`, `description`, `starter`, and a `tests` array of `{ args, expected }`. It appears in the list automatically.

## Notes and limitations

- Progress is stored in the browser's `localStorage`, keyed by Firebase user ID. It does not sync between devices. Firebase is used for authentication only, as scoped. To sync, add Cloud Firestore and swap the functions in `src/utils/progress.js`.
- Code runs client-side in a Web Worker. That protects the page from infinite loops, but it is not a security boundary for a public multi-user judge. For production, run submissions on a server-side sandbox.
- Only JavaScript solutions are supported right now.

## Deploy

```bash
npm run build     # outputs to dist/
```

Deploy `dist/` to Firebase Hosting, Netlify, or Vercel. Configure a rewrite of all routes to `index.html` so client-side routing works on refresh.

## License

MIT
