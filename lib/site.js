export const LINKS = [["Features", "/#features"], ["How it works", "/#how"], ["Use cases", "/#cases"], ["FAQ", "/#faq"]];
export const FEATURES = [
  { g: "⬆", t: "Upload or connect", d: "Drop in a ZIP file or connect a GitHub repository, public or private." },
  { g: "◈", t: "Code understanding", d: "Files are split, embedded and indexed so the assistant knows your whole project." },
  { g: "✦", t: "Chat with your code", d: "Ask where authentication is handled and get answers with file paths." },
  { g: "⚠", t: "Bug detection", d: "Find likely errors, most serious first, with a suggested fix for each." },
  { g: "¶", t: "Code explanation", d: "Turn a dense function into a clear, step-by-step walkthrough." },
  { g: "＋", t: "Code generation", d: "Generate components or edits that follow your project’s own style." },
  { g: "⌕", t: "Semantic search", d: "Describe what you need in plain words and jump to the right file." },
  { g: "☺", t: "Side assistant", d: "Ask any other programming question in a separate chat beside your project." },
];
export const STEPS = [
  { t: "Load your code", d: "Upload a ZIP or connect a GitHub repository." },
  { t: "Ask in plain English", d: "Chat, search, explain, review for bugs or generate new code." },
  { t: "Get answers with sources", d: "Every reply names the files it used, so you can check it." },
];
export const CASES = [
  { t: "Onboard faster", d: "New teammates learn how a system fits together without interrupting anyone.", q: "Where is billing handled, and what calls it?" },
  { t: "Review before you merge", d: "Scan files for missing checks and risky patterns.", q: "Find bugs in the payment routes" },
  { t: "Make sense of legacy code", d: "Get plain-language explanations of functions nobody remembers writing.", q: "Explain what syncInventory does" },
  { t: "Build the next feature", d: "Generate code that matches the conventions already in your repo.", q: "Add a dark mode toggle to the navbar" },
];
export const LANGS = ["TypeScript", "JavaScript", "Python", "Go", "Rust", "Java", "Ruby", "PHP", "C#", "Kotlin", "Swift", "SQL"];
export const FAQ = [
  { q: "Can it answer questions that are not about my code?", a: "Yes. The Dev assistant on the right side of the workspace answers any question, and it is kept separate from your project." },
  { q: "Does it work with private GitHub repositories?", a: "Yes. Add a GitHub token to backend/.env and the repo is downloaded with it. You can also upload a ZIP." },
  { q: "Is my code sent to an AI service?", a: "Only the code pieces that best match your question are sent to Gemini, together with the question. The full repo is stored in your own database." },
  { q: "Which languages are supported?", a: "Any text-based code: JavaScript, TypeScript, Python, Go, Rust, Java, Ruby, PHP, C#, Kotlin, Swift, SQL and more." },
  { q: "How big can a project be?", a: "The first 1,500 code chunks (about 60 lines each) are indexed, root files first. You are told when a repo is larger than that." },
];
