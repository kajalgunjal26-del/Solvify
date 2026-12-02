// Progress is stored per user in localStorage. Firebase handles identity only.
const key = (uid) => `solvify:progress:${uid}`;

export function loadProgress(uid) {
  try {
    return JSON.parse(localStorage.getItem(key(uid))) || {};
  } catch {
    return {};
  }
}

export function saveAttempt(uid, problemId, { passed, code }) {
  const all = loadProgress(uid);
  const prev = all[problemId] || { attempts: 0, solved: false };
  all[problemId] = {
    ...prev,
    attempts: prev.attempts + 1,
    solved: prev.solved || passed,
    solvedAt: !prev.solved && passed ? Date.now() : prev.solvedAt,
    lastSubmittedAt: Date.now(),
    code,
  };
  localStorage.setItem(key(uid), JSON.stringify(all));
  return all;
}

export function saveDraft(uid, problemId, code) {
  const all = loadProgress(uid);
  all[problemId] = { attempts: 0, solved: false, ...all[problemId], code };
  localStorage.setItem(key(uid), JSON.stringify(all));
}

export function resetProgress(uid) {
  localStorage.removeItem(key(uid));
}
