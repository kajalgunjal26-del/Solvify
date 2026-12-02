import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { problems } from "../data/problems.js";
import { useAuth } from "../context/AuthContext.jsx";
import { loadProgress } from "../utils/progress.js";

const LEVELS = ["All", "Easy", "Medium", "Hard"];

export default function Problems() {
  const { user } = useAuth();
  const progress = useMemo(() => loadProgress(user.uid), [user.uid]);
  const [level, setLevel] = useState("All");
  const [query, setQuery] = useState("");

  const list = problems.filter(
    (p) =>
      (level === "All" || p.difficulty === level) &&
      (p.title + p.topic).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="page">
      <h1>Problems</h1>
      <div className="toolbar">
        <div className="seg">
          {LEVELS.map((l) => (
            <button key={l} className={level === l ? "on" : ""} onClick={() => setLevel(l)}>{l}</button>
          ))}
        </div>
        <input className="search" placeholder="Search by title or topic" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search problems" />
      </div>

      {list.length === 0 ? (
        <p className="page-note">No problems match. Clear the search or pick another level.</p>
      ) : (
        <ul className="plist">
          {list.map((p) => {
            const s = progress[p.id];
            return (
              <li key={p.id}>
                <Link to={`/problems/${p.id}`} className="prow">
                  <span className={`status ${s?.solved ? "done" : s?.attempts ? "tried" : ""}`} title={s?.solved ? "Solved" : s?.attempts ? "Attempted" : "Not started"} />
                  <span className="ptitle">{p.title}</span>
                  <span className="ptopic">{p.topic}</span>
                  <span className={`pill ${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
