// assets/js/utils/format.js

import { DEVISE, getDecimales } from '../config.js';

/**
 * Formate un montant selon la devise courante
 * Exemples :
 *   XOF → "1 250 000 FCFA"
 *   NGN → "1 250 000,50 ₦"
 *   EUR → "1 250 000,50 €"
 */
export function formatMontant(montant) {
    if (montant === null || montant === undefined) {
        return '-';
    }

    const decimales = getDecimales();
    const nombre = Number(montant);

    if (isNaN(nombre)) {
        return '-';
    }

    // Formatage avec séparateur d'espace pour les milliers
    const formatted = nombre.toLocaleString('fr-FR', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales,
        useGrouping: true,
    });

    return `${formatted} ${getSymboleDevise(DEVISE)}`;
}

/**
 * Retourne le symbole d'une devise
 */
export function getSymboleDevise(code) {
    const symboles = {
        XOF: 'FCFA',
        XAF: 'FCFA',
        NGN: '₦',
        GHS: '₵',
        EUR: '€',
        USD: '$',
    };
    return symboles[code] || code;
}

/**
 * Parse un montant saisi (accepte "." et ",")
 * Retourne un nombre ou null si invalide
 */
export function parseMontant(input) {
    if (input === null || input === undefined) {
        return null;
    }

    const str = String(input).trim();
    if (!str) {
        return null;
    }

    // Remplacer la virgule par un point
    const normalized = str.replace(',', '.');
    const nombre = parseFloat(normalized);

    return isNaN(nombre) ? null : nombre;
}

/**
 * Vérifie si la valeur respecte le nombre de décimales de la devise
 */
export function isMontantValide(input) {
    const montant = parseMontant(input);
    if (montant === null) {
        return false;
    }

    const decimales = getDecimales();
    if (decimales === 0) {
        return Number.isInteger(montant);
    }
    return true;
}

/**
 * Formate une date en JJ/MM/AAAA
 */
export function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('fr-FR');
}

/**
 * Formate une date + heure en JJ/MM/AAAA HH:mm
 */
export function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}