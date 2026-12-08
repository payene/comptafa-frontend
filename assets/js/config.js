// assets/js/config.js

/**
 * Configuration globale de l'application
 * Les valeurs sont injectées par Twig dans window.APP_CONFIG
 */
const APP_CONFIG = window.APP_CONFIG || {};

export const API_BASE_URL = APP_CONFIG.apiBaseUrl || 'http://127.0.0.1:8001';
export const JWT_TOKEN = APP_CONFIG.jwtToken || '';
export const DEVISE = APP_CONFIG.devise || 'XOF';

/**
 * Devises supportées et leur nombre de décimales (ISO 4217)
 */
export const DEVISE_DECIMALES = {
    XOF: 0,  // Franc CFA (UEMOA)
    XAF: 0,  // Franc CFA (CEMAC)
    NGN: 2,  // Naira nigérian
    GHS: 2,  // Cedi ghanéen
    EUR: 2,
    USD: 2,
};

/**
 * Nombre de décimales pour la devise courante
 */
export function getDecimales() {
    return DEVISE_DECIMALES[DEVISE] ?? 2;
}

/**
 * Le pas de saisie pour un input number selon la devise
 * (step="1" en FCFA, step="0.01" en Naira/EUR)
 */
export function getMontantStep() {
    const decimales = getDecimales();
    return decimales === 0 ? '1' : '0.01';
}

export default {
    API_BASE_URL,
    JWT_TOKEN,
    DEVISE,
    DEVISE_DECIMALES,
    getDecimales,
    getMontantStep,
};