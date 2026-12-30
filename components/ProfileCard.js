// Shows the logged-in user's avatar (initials), name and email
export default function ProfileCard({ user }) {
  if (!user) return <div className="h-[66px] animate-pulse rounded-2xl bg-cream-200" />;
  const initials = (user.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-cream-100 p-3">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pine font-bold text-snow">{initials}</div>
      <div className="min-w-0">
        <div className="truncate font-semibold">
          {user.name}
          {user.isAdmin && <span className="ml-2 rounded-md bg-gold/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-warn">Admin</span>}
        </div>
        <div className="truncate text-xs text-ink-soft">{user.email}</div>
      </div>
    </div>
  );
}
