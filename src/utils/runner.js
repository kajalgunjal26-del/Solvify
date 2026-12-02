// Runs user code in a Web Worker so infinite loops can't freeze the page.
// Each test case is compared with JSON equality.
const WORKER_SRC = `
self.onmessage = (e) => {
  const { code, fnName, tests } = e.data;
  const results = [];
  let fn;
  try {
    fn = new Function(code + "\\n;return typeof " + fnName + " === 'function' ? " + fnName + " : undefined;")();
    if (!fn) throw new Error("Function '" + fnName + "' is not defined.");
  } catch (err) {
    self.postMessage({ compileError: String(err.message || err) });
    return;
  }
  for (const t of tests) {
    try {
      const args = JSON.parse(JSON.stringify(t.args));
      const out = fn(...args);
      const actual = out === undefined ? null : out;
      results.push({ input: t.args, expected: t.expected, actual,
        passed: JSON.stringify(actual) === JSON.stringify(t.expected) });
    } catch (err) {
      results.push({ input: t.args, expected: t.expected, error: String(err.message || err), passed: false });
    }
  }
  self.postMessage({ results });
};`;

export function runTests(code, problem, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "application/javascript" }));
    const worker = new Worker(url);
    let timer;
    const done = (payload) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(payload);
    };
    timer = setTimeout(
      () => done({ status: "Time Limit Exceeded", results: [], message: "Your code ran longer than 3 seconds. Check for infinite loops or slow nested loops." }),
      timeoutMs
    );
    worker.onmessage = (e) => {
      if (e.data.compileError) {
        return done({ status: "Compile Error", results: [], message: e.data.compileError });
      }
      const { results } = e.data;
      const passed = results.every((r) => r.passed);
      done({ status: passed ? "Accepted" : results.some((r) => r.error) ? "Runtime Error" : "Wrong Answer", results });
    };
    worker.onerror = (e) => done({ status: "Compile Error", results: [], message: e.message });
    worker.postMessage({ code, fnName: problem.fnName, tests: problem.tests });
  });
}
