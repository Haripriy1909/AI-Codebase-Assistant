export default function Demo() {
  return (
    <div aria-hidden className="relative overflow-hidden rounded-2xl border border-ink/10 bg-[#1f1b16] shadow-2xl shadow-ink/20">
      <div className="flex items-center gap-1.5 bg-[#2a251e] px-4 py-2.5 font-mono text-xs text-snow/60">
        {[0, 1, 2].map((i) => <i key={i} className="h-2.5 w-2.5 rounded-full bg-cream-300/30" />)}
        <span className="ml-2">auth/session.ts</span>
      </div>
      <pre className="px-4 pb-16 pt-4 font-mono text-[13px] leading-8 text-snow/80">{`export async function getSession(req) {
  const token = req.cookies.get("token");
  const user = await db.users.find(token);
`}<span className="-mx-4 block animate-hot px-4">{`  return { user, expires: null };`}</span>{`
}`}</pre>
      <div className="absolute inset-x-0 top-9 h-12 animate-scan border-b border-gold bg-gradient-to-b from-transparent to-gold/25" />
      <div className="absolute bottom-3 left-4 animate-note rounded-lg border border-gold bg-[#2a251e] px-3 py-1 font-mono text-xs text-gold">Bug found: sessions never expire · session.ts:4</div>
    </div>
  );
}
