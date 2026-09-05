// tailwind.config.js
module.exports = {
  content: [
    './assets/**/*.{js,jsx,ts,tsx}',
    './templates/**/*.html.twig',
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require('daisyui'), // ✅ Ajouter DaisyUI
  ],
  // Optionnel : choisir un thème
  daisyui: {
    themes: ["light", "dark", "corporate"], // "corporate" est un bon thème pour les apps d'administration
  },
}