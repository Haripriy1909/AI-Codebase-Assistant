import "./globals.css";

export const metadata = {
  icons: { icon: "/icon.svg" },
  title: { default: "Codebase Assistant: understand any codebase in minutes", template: "%s | Codebase Assistant" },
  description: "Chat with your code, search it by meaning, find bugs and generate components. Plus an assistant for any programming question.",
};

export const viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F5EEDF" }, { media: "(prefers-color-scheme: dark)", color: "#0D1210" }] };

// Runs before the first paint so the saved theme is applied without a white flash
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" />
      </head>
      <body className="min-h-dvh bg-cream font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
