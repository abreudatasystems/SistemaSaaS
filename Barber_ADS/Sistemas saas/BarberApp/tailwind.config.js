/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Professional System Colors
                primary: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                },
                sidebar: {
                    DEFAULT: '#1e293b',
                    dark: '#0f172a',
                    light: '#334155',
                    hover: '#475569',
                },
                accent: {
                    blue: '#3b82f6',
                    green: '#10b981',
                    yellow: '#f59e0b',
                    purple: '#8b5cf6',
                    red: '#ef4444',
                },
                // Legacy compatibility
                vintage: {
                    black: '#0f172a',
                    'black-light': '#1e293b',
                    gold: '#3b82f6',
                    'gold-light': '#60a5fa',
                    'gold-dark': '#2563eb',
                    cream: '#f8fafc',
                    'cream-dark': '#f1f5f9',
                    brown: '#1e293b',
                    'brown-light': '#334155',
                    'brown-dark': '#0f172a',
                }
            },
            backgroundImage: {
                'gradient-gold': 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                'gradient-dark': 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
                'gradient-sidebar': 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                'gradient-primary': 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            },
            boxShadow: {
                'gold': '0 4px 20px rgba(59, 130, 246, 0.15)',
                'gold-lg': '0 10px 40px rgba(59, 130, 246, 0.2)',
                'inner-gold': 'inset 0 2px 4px rgba(59, 130, 246, 0.1)',
                'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
                'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
                'button': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
                'button-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
            },
            animation: {
                'fade-in': 'fadeIn 0.4s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'slide-down': 'slideDown 0.4s ease-out',
                'scale-in': 'scaleIn 0.3s ease-out',
                'bounce-subtle': 'bounceSubtle 2s infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideDown: {
                    '0%': { transform: 'translateY(-20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.9)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                bounceSubtle: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-5px)' },
                },
            },
            borderRadius: {
                'xl': '0.75rem',
                '2xl': '1rem',
                '3xl': '1.5rem',
            },
        },
    },
    plugins: [],
}
