import { useState } from "react";
import { Link } from "react-router-dom";
import { problems } from "../data/problems.js";
import { useAuth } from "../context/AuthContext.jsx";
import { loadProgress, resetProgress } from "../utils/progress.js";

const LEVELS = ["Easy", "Medium", "Hard"];

export default function Dashboard() {
  const { user } = useAuth();
  const [progress, setProgress] = useState(() => loadProgress(user.uid));

  const solvedIds = problems.filter((p) => progress[p.id]?.solved).map((p) => p.id);
  const attempted = problems.filter((p) => progress[p.id]?.attempts > 0);
  const totalAttempts = attempted.reduce((n, p) => n + progress[p.id].attempts, 0);
  const pct = Math.round((solvedIds.length / problems.length) * 100);

  const topics = [...new Set(problems.map((p) => p.topic))].map((t) => {
    const all = problems.filter((p) => p.topic === t);
    return { topic: t, done: all.filter((p) => solvedIds.includes(p.id)).length, total: all.length };
  });

  const recent = attempted
    .filter((p) => progress[p.id].lastSubmittedAt)
    .sort((a, b) => progress[b.id].lastSubmittedAt - progress[a.id].lastSubmittedAt)
    .slice(0, 5);

  const clearOne = (id) => {
    const next = { ...progress };
    delete next[id];
    localStorage.setItem(`solvify:progress:${user.uid}`, JSON.stringify(next));
    setProgress(next);
  };

  const clearAll = () => {
    if (!window.confirm("Reset all your progress and saved code? This can't be undone.")) return;
    resetProgress(user.uid);
    setProgress({});
  };

  return (
    <section className="page">
      <h1>Hi, {user.displayName || user.email.split("@")[0]}</h1>

      <div className="stats">
        <div className="card stat big">
          <div className="meter" style={{ "--pct": `${pct}%` }} role="img" aria-label={`${pct}% solved`}>
            <span>{solvedIds.length}<small>/{problems.length}</small></span>
          </div>
          <p>problems solved</p>
        </div>
        <div className="card stat">
          <strong>{totalAttempts}</strong><p>submissions</p>
        </div>
        {LEVELS.map((l) => {
          const all = problems.filter((p) => p.difficulty === l);
          if (!all.length) return null;
          const done = all.filter((p) => solvedIds.includes(p.id)).length;
          return (
            <div className="card stat" key={l}>
              <strong>{done}<small>/{all.length}</small></strong><p>{l.toLowerCase()} solved</p>
            </div>
          );
        })}
      </div>

      <div className="cols">
        <div className="card">
          <h2>By topic</h2>
          <ul className="bars">
            {topics.map((t) => (
              <li key={t.topic}>
                <span>{t.topic}</span>
                <span className="bar"><i style={{ width: `${(t.done / t.total) * 100}%` }} /></span>
                <span className="count">{t.done}/{t.total}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2>Recent activity</h2>
          {recent.length === 0 ? (
            <p className="page-note">No submissions yet. <Link to="/">Pick a problem to start.</Link></p>
          ) : (
            <ul className="recent">
              {recent.map((p) => (
                <li key={p.id}>
                  <Link to={`/problems/${p.id}`}>{p.title}</Link>
                  <span className={progress[p.id].solved ? "ok" : "muted"}>{progress[p.id].solved ? "Solved" : "Attempted"}</span>
                  <span className="muted">{new Date(progress[p.id].lastSubmittedAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Manage challenges</h2>
        <table className="manage">
          <thead><tr><th>Problem</th><th>Status</th><th>Submissions</th><th /></tr></thead>
          <tbody>
            {problems.map((p) => {
              const s = progress[p.id];
              return (
                <tr key={p.id}>
                  <td><Link to={`/problems/${p.id}`}>{p.title}</Link></td>
                  <td>{s?.solved ? "Solved" : s?.attempts ? "Attempted" : "Not started"}</td>
                  <td>{s?.attempts || 0}</td>
                  <td>{s && <button className="btn ghost sm" onClick={() => clearOne(p.id)}>Reset</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button className="btn danger" onClick={clearAll}>Reset all progress</button>
      </div>
    </section>
  );
}
