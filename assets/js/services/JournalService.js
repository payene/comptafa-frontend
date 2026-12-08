// assets/js/services/JournalService.js

import apiClient from './ApiClient.js';

class JournalService {
    /**
     * Liste les journaux actifs
     * (utilise estActif=1 car SQLite stocke les booléens en 1/0)
     */
    async listActifs() {
        return apiClient.get('/api/type_journals', { estActif: 1 });
    }

    /**
     * Liste tous les journaux (pour admin)
     */
    async listAll() {
        return apiClient.get('/api/type_journals');
    }

    /**
     * Crée un nouveau journal
     * @param {object} data - { nom, code, description, estActif }
     */
    async create(data) {
        return apiClient.post('/api/type_journals', {
            ...data,
            estActif: true, // ✅ Actif par défaut
        });
    }

    /**
     * Recherche un journal par nom ou code (côté client, sur la liste déjà chargée)
     */
    filter(journaux, query) {
        if (!query) return journaux;
        const q = query.toLowerCase().trim();
        return journaux.filter(j =>
            (j.nom && j.nom.toLowerCase().includes(q)) ||
            (j.code && j.code.toLowerCase().includes(q))
        );
    }
}

export default new JournalService();