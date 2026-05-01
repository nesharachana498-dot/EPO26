/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#020617", // Very dark slate (Slate 950)
                panel: "#0f172a", // Slate 900
                "panel-border": "#1e293b", // Slate 800
                primary: "#3b82f6", // Blue 500
                "primary-hover": "#2563eb", // Blue 600
                success: "#10b981", // Emerald 500
                danger: "#ef4444", // Red 500
                warning: "#f59e0b", // Amber 500
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
            }
        },
    },
    plugins: [],
}