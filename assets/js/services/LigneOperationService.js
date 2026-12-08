// assets/js/services/LigneOperationService.js

import apiClient from './ApiClient.js';

class LigneOperationService {
    /**
     * Crée une nouvelle ligne d'opération
     * @param {object} data - { designation, montant, ordre, piece, typeJournal, typeOperation }
     */
    async create(data) {
        return apiClient.post('/api/ligne_operations', data);
    }

    /**
     * Modifie une ligne existante
     */
    async update(idOrIri, data) {
        let id = idOrIri;
        if (typeof idOrIri === 'string' && idOrIri.startsWith('/api/')) {
            const m = idOrIri.match(/(\d+)$/);
            if (m) id = m[1];
        }
        return apiClient.patch(`/api/ligne_operations/${id}`, data);
    }

    /**
     * Supprime (soft delete) une ligne
     */
    async delete(idOrIri) {
        // Extraire l'ID numérique si on reçoit une IRI
        let id = idOrIri;
        if (typeof idOrIri === 'string' && idOrIri.startsWith('/api/')) {
            const match = idOrIri.match(/(\d+)$/);
            if (match) id = match[1];
        }
        return apiClient.delete(`/api/ligne_operations/${id}`);
    }

    /**
     * Liste les lignes d'une pièce
     * @param {number} pieceId - ID numérique de la pièce
     * @param {object} options - { includeDeleted: null | '1' | 'only' }
     */
    async listByPiece(pieceId, options = {}) {
        const params = { piece: pieceId };
        if (options.includeDeleted) {
            params.includeDeleted = options.includeDeleted;
        }
        return apiClient.get('/api/ligne_operations', params);
    }

    /**
     * Récupère une ligne par son ID
     */
    async getOne(id) {
        return apiClient.get(`/api/ligne_operations/${id}`);
    }
    
    async listForDispatching(filtres = {}, page = 1, itemsPerPage = 20) {
        const params = {};

        if (filtres.dateDebut?.gte) {
            params['dateDebut[gte]'] = filtres.dateDebut.gte;
        }
        if (filtres.dateFin?.lte) {
            params['dateFin[lte]'] = filtres.dateFin.lte;
        }
        if (filtres.typeJournal) {
            params.typeJournal = filtres.typeJournal;
        }
        if (filtres.valide !== undefined && filtres.valide !== null) {
            params.valide = filtres.valide;
        }

        // ✅ Pagination server-side
        params.page = page;
        params.itemsPerPage = itemsPerPage;

        const queryString = Object.entries(params)
            .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
            .join('&');

        const url = `/api/ligne_operations?${queryString}`;
        return apiClient.get(url);  // Retourne { member, totalItems, view }
    }
}

export default new LigneOperationService();