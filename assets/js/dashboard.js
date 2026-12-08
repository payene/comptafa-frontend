import planComptableService from './services/planComptableService.js';

document.addEventListener('DOMContentLoaded', function() {
    // Charger le plan comptable en arrière-plan
    planComptableService.load()
        .then(() => console.log('✅ Plan comptable chargé'))
        .catch(() => console.warn('⚠️ Plan comptable non disponible'));
});