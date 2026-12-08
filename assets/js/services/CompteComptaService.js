import apiClient from './ApiClient.js';

class CompteComptaService {
    async listActifs() {
        return apiClient.get('/api/compte_comptas', { estActif: 1 });
    }

    async listAll() {
        return apiClient.get('/api/compte_comptas');
    }

    async create(data) {
        return apiClient.post('/api/compte_comptas', {
            ...data,
            estActif: true,
        });
    }

    filter(comptes, query) {
        if (!query) return comptes;
        const q = query.toLowerCase().trim();
        return comptes.filter(c =>
            (c.numero && c.numero.toLowerCase().includes(q)) ||
            (c.libelle && c.libelle.toLowerCase().includes(q))
        );
    }

    async listClasses() {
        return apiClient.get('/api/classe_comptas');
    }

    /**
     * Recherche paginée pour Select2 AJAX
     * @param {string} term - Le terme saisi par l'utilisateur
     * @returns {Promise<Array>} - Liste formatée pour Select2
     */
    async search(term) {
        const data = await apiClient.get('/api/compte_comptas', {
            estActif: 1,
            search: term,
            itemsPerPage: 30, // On limite les résultats pour la performance
        });

        return (data.member || []).map(c => ({
            id: c['@id'],
            text: `${c.numero} - ${c.libelle}`,
            numero: c.numero,
            libelle: c.libelle,
        }));
    }
}

export default new CompteComptaService();