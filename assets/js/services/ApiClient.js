// assets/js/services/ApiClient.js

import { API_BASE_URL, JWT_TOKEN } from '../config.js';

/**
 * Client HTTP centralisé pour l'API Platform
 * Gère automatiquement :
 * - Le token JWT (header Authorization)
 * - Les Content-Type (JSON-LD par défaut)
 * - Les erreurs HTTP (4xx, 5xx)
 * - Le parsing des réponses JSON
 */
class ApiClient {
    constructor(baseUrl, token) {
        this.baseUrl = baseUrl;
        this.token = token;
    }

    /**
     * Requête générique
     * @param {string} endpoint - chemin relatif (ex: '/api/pieces/1')
     * @param {object} options - { method, body, headers }
     * @returns {Promise<any>} - le corps de la réponse parsé (ou null si 204)
     */
    async request(endpoint, options = {}) {
        const {
            method = 'GET',
            body = null,
            credentials = 'include',
            contentType = 'application/ld+json',
            accept = '*/*',
        } = options;

        const headers = {
            'Accept': accept,
            'Authorization': `Bearer ${this.token}`,
        };

        if (body !== null) {
            headers['Content-Type'] = contentType;
        }

        const config = {
            method,
            headers,
        };

        if (body !== null) {
            config.body = typeof body === 'string' ? body : JSON.stringify(body);
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, config);

        // 204 No Content → pas de corps
        if (response.status === 204) {
            return null;
        }

        // Récupérer le texte pour gérer les réponses non-JSON
        const text = await response.text();
        let data = null;
        if (text) {
            try {
                data = JSON.parse(text);
            } catch (e) {
                data = { raw: text };
            }
        }

        // Gestion des erreurs
        if (!response.ok) {
            const error = new Error(
                data?.detail || data?.message || `Erreur HTTP ${response.status}`
            );
            error.status = response.status;
            error.data = data;
            error.violations = data?.violations || null;
            throw error;
        }
        return data;
    }

    // ============ Helpers par méthode ============

    async get(endpoint, params = {}) {
        const query = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            if (value !== null && value !== undefined) {
                query.append(key, value);
            }
        }
        const qs = query.toString();
        const url = qs ? `${endpoint}?${qs}` : endpoint;
        return this.request(url, { method: 'GET' });
    }

    async post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    }

    async patch(endpoint, body) {
        return this.request(endpoint, {
            method: 'PATCH',
            body,
            credentials: 'include',
            contentType: 'application/merge-patch+json',
        });
    }

    async put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    }

    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

// Instance unique partagée par toute l'application
const apiClient = new ApiClient(API_BASE_URL, JWT_TOKEN);

export default apiClient;