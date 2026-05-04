/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // We can map our CSS variables here if needed, or just use utility classes
                primary: 'var(--primary)',
                'primary-hover': 'var(--primary-hover)',
            }
        },
    },
    plugins: [],
}
