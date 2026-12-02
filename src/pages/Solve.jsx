import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { problems } from "../data/problems.js";
import { useAuth } from "../context/AuthContext.jsx";
import { runTests } from "../utils/runner.js";
import { loadProgress, saveAttempt, saveDraft } from "../utils/progress.js";

const show = (v) => JSON.stringify(v);

export default function Solve() {
  const { id } = useParams();
  const { user } = useAuth();
  const problem = problems.find((p) => p.id === id);

  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [solved, setSolved] = useState(false);
  const draftTimer = useRef();

  useEffect(() => {
    if (!problem) return;
    const saved = loadProgress(user.uid)[problem.id];
    setCode(saved?.code ?? problem.starter);
    setSolved(Boolean(saved?.solved));
    setResult(null);
  }, [problem, user.uid]);

  if (!problem) {
    return (
      <section className="page">
        <p className="page-note">That problem doesn't exist. <Link to="/">Back to problems</Link></p>
      </section>
    );
  }

  const onChange = (e) => {
    const value = e.target.value;
    setCode(value);
    clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => saveDraft(user.uid, problem.id, value), 600);
  };

  // Tab inserts two spaces instead of leaving the editor.
  const onKeyDown = (e) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const { selectionStart: s, selectionEnd: en } = e.target;
    const next = code.slice(0, s) + "  " + code.slice(en);
    setCode(next);
    requestAnimationFrame(() => (e.target.selectionStart = e.target.selectionEnd = s + 2));
  };

  const run = async (submit) => {
    setRunning(true);
    // "Run" checks the first two cases; "Submit" checks every case and records progress.
    const target = submit ? problem : { ...problem, tests: problem.tests.slice(0, 2) };
    const res = await runTests(code, target);
    setResult({ ...res, submitted: submit });
    if (submit) {
      saveAttempt(user.uid, problem.id, { passed: res.status === "Accepted", code });
      if (res.status === "Accepted") setSolved(true);
    }
    setRunning(false);
  };

  const passedCount = result?.results.filter((r) => r.passed).length ?? 0;

  return (
    <section className="solve">
      <article className="card statement">
        <Link to="/" className="back">Back to problems</Link>
        <h1>{problem.title}</h1>
        <div className="meta">
          <span className={`pill ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
          <span className="ptopic">{problem.topic}</span>
          {solved && <span className="pill solved">Solved</span>}
        </div>
        <p>{problem.description}</p>
        <h3>Examples</h3>
        {problem.examples.map((ex, i) => (
          <pre key={i} className="example">{`Input:  ${ex.input}\nOutput: ${ex.output}`}</pre>
        ))}
        <h3>Constraints</h3>
        <ul>{problem.constraints.map((c) => <li key={c}>{c}</li>)}</ul>
      </article>

      <div className="workspace">
        <div className="card editor">
          <div className="editor-head">JavaScript</div>
          <textarea value={code} onChange={onChange} onKeyDown={onKeyDown} spellCheck={false} aria-label="Code editor" />
          <div className="actions">
            <button className="btn ghost" disabled={running} onClick={() => setCode(problem.starter)}>Reset code</button>
            <button className="btn ghost" disabled={running} onClick={() => run(false)}>Run examples</button>
            <button className="btn" disabled={running} onClick={() => run(true)}>{running ? "Running…" : "Submit"}</button>
          </div>
        </div>

        <div className="card feedback" aria-live="polite">
          {!result ? (
            <p className="page-note">Run your code to see results here. Submit to test every case and save your progress.</p>
          ) : (
            <>
              <h2 className={result.status === "Accepted" ? "ok" : "bad"}>{result.status}</h2>
              {result.message && <p className="alert err">{result.message}</p>}
              {result.results.length > 0 && (
                <p>{passedCount} of {result.results.length} {result.submitted ? "test cases" : "example cases"} passed.</p>
              )}
              <ul className="cases">
                {result.results.map((r, i) => (
                  <li key={i} className={r.passed ? "pass" : "fail"}>
                    <strong>Case {i + 1}: {r.passed ? "Passed" : "Failed"}</strong>
                    {!r.passed && (
                      <pre>{`Input:    ${r.input.map(show).join(", ")}\nExpected: ${show(r.expected)}\n${r.error ? `Error:    ${r.error}` : `Got:      ${show(r.actual)}`}`}</pre>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
