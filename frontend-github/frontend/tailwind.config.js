const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;

module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: c("cream"), 50: c("cream-50"), 100: c("cream-100"), 200: c("cream-200"), 300: c("cream-300") },
        ink: { DEFAULT: c("ink"), soft: c("ink-soft") },
        pine: { DEFAULT: c("pine"), dark: c("pine-dark") },
        accent: c("accent"),
        gold: c("gold"),
        warn: c("warn"),
        // fixed colours that never change with the theme (text on green panels, code blocks)
        snow: "rgb(255 252 244 / <alpha-value>)",
        night: "rgb(26 22 17 / <alpha-value>)",
      },
      fontFamily: {
        display: ["Bricolage Grotesque", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: "translateY(18px)" } },
        pop: { from: { opacity: 0, transform: "scale(.96) translateY(6px)" } },
        scan: { "0%": { transform: "translateY(-10px)", opacity: 0 }, "6%": { opacity: 1 }, "40%": { transform: "translateY(110px)", opacity: 1 }, "46%,100%": { transform: "translateY(110px)", opacity: 0 } },
        hot: { "0%,38%": { background: "transparent" }, "44%,92%": { background: "#C98B1B26", boxShadow: "inset 3px 0 #C98B1B" }, "100%": { background: "transparent" } },
        note: { "0%,44%": { opacity: 0, transform: "translateY(8px)" }, "50%,92%": { opacity: 1, transform: "none" }, "100%": { opacity: 0 } },
        dot: { "50%": { opacity: 0.25, transform: "translateY(-3px)" } },
        marquee: { to: { transform: "translateX(-50%)" } },
        float: { "50%": { transform: "translateY(-8px)" } },
        caret: { "50%": { opacity: 0 } },
        shine: { to: { backgroundPosition: "200% center" } },
        blob: { "0%,100%": { transform: "translate(0,0) scale(1)" }, "50%": { transform: "translate(30px,-20px) scale(1.12)" } },
        beat: { "0%,100%": { transform: "scale(1)" }, "30%": { transform: "scale(1.35)" }, "60%": { transform: "scale(1.1)" } },
        spin360: { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        rise: "rise .9s cubic-bezier(.2,.8,.2,1) both",
        pop: "pop .35s cubic-bezier(.2,.8,.2,1) both",
        scan: "scan 6s infinite", hot: "hot 6s infinite", note: "note 6s infinite", dot: "dot 1s infinite",
        marquee: "marquee 36s linear infinite", float: "float 5s ease-in-out infinite", caret: "caret 1s step-end infinite",
        shine: "shine 2.2s linear infinite", blob: "blob 14s ease-in-out infinite", beat: "beat 1s ease-in-out infinite",
        spin360: "spin360 .8s linear infinite",
      },
    },
  },
};
