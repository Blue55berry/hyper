/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Plum Wine & Linen Cloud Palette
                primary: "#5E4075",    // Dark Plum (Sidebar / Main Focus)
                secondary: "#977DB3",  // Light Plum (Buttons / Highlights)
                accent: "#7A5C94",     // Mid-tone Plum (Accents)
                brand: {
                    800: "#4B335E",    // Deepest Plum
                    700: "#5E4075",    // Primary Plum
                    600: "#7A5C94",    // Accent Plum
                    500: "#977DB3",    // Light Plum
                },
                background: "#F8F9ED", // Linen Cloud (App Background)
                surface: "#FFFFFF",
                success: "#0D9488",
                danger: "#E11D48",
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Playfair Display', 'serif'],
            }
        },
    },
    plugins: [],
}
