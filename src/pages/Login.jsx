import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth, friendlyAuthError } from "../context/AuthContext.jsx";

export default function Login() {
  const { user, login, register, firebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name.trim(), form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="auth-copy">
        <h1>Solve one problem. Then the next.</h1>
        <p>Practice data structures and algorithms, run your code against real test cases, and watch your solved count climb.</p>
        <pre className="snippet" aria-hidden="true">{`function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (seen.has(target - nums[i]))
      return [seen.get(target - nums[i]), i];
    seen.set(nums[i], i);
  }
}`}</pre>
      </div>

      <form className="card auth-form" onSubmit={submit}>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>Log in</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>Create account</button>
        </div>

        {!firebaseConfigured && (
          <p className="alert warn">Firebase isn't set up yet. Copy <code>.env.example</code> to <code>.env</code> and add your project keys, then restart the dev server.</p>
        )}

        {mode === "register" && (
          <label>Name<input value={form.name} onChange={set("name")} autoComplete="name" required /></label>
        )}
        <label>Email<input type="email" value={form.email} onChange={set("email")} autoComplete="email" required /></label>
        <label>Password<input type="password" minLength={6} value={form.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>

        {error && <p className="alert err" role="alert">{error}</p>}
        <button className="btn" disabled={busy || !firebaseConfigured}>
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>
    </section>
  );
}
