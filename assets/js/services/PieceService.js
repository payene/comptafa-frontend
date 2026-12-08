// assets/js/services/PieceService.js

import apiClient from './ApiClient.js';

class PieceService {
    /**
     * Récupère une pièce par son ID
     */
    async getOne(id) {
        return apiClient.get(`/api/pieces/${id}`);
    }

    /**
     * Récupère une pièce par son IRI (ex: /api/pieces/1)
     */
    async getByIri(iri) {
        return apiClient.get(iri);
    }

    /**
     * Met à jour le montant total d'une pièce
     */
    async patchMontantTotal(id, montantTotal) {
        return apiClient.patch(`/api/pieces/${id}`, {
            montantTotal: montantTotal,
        });
    }

    /**
     * Liste les pièces avec filtres
     */
    async list(filters = {}) {
        return apiClient.get('/api/pieces', filters);
    }
}

export default new PieceService();