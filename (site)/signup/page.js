import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Sign up" };

export default function Page() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-16 px-6 py-16 md:grid-cols-2">
      <AuthForm mode="signup" />
      <div>
        <h2 className="mb-6 font-display text-4xl font-bold leading-tight tracking-tight">Your codebase, finally easy to read.</h2>
        <ul className="grid gap-3.5 text-lg text-ink-soft">
          {["Chat with your code and get answers with file paths", "Find bugs and see how to fix them", "Ask any programming question in the side assistant"].map((t) => (
            <li key={t} className="flex gap-3"><span className="text-accent">✓</span>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
