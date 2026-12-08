import apiClient from './ApiClient.js';

class MouvementService {
    async listByLigne(ligneOperationIri) {
        // Extraire l'ID de l'IRI
        let ligneId = ligneOperationIri;
        if (typeof ligneOperationIri === 'string' && ligneOperationIri.startsWith('/api/')) {
            const m = ligneOperationIri.match(/(\d+)$/);
            if (m) ligneId = m[1];
        }
        return apiClient.get('/api/mouvements', { ligneOperation: ligneId });
    }

    async create(data) {
        return apiClient.post('/api/mouvements', data);
    }


    async update(idOrIri, data) {
        let id = idOrIri;
        if (typeof idOrIri === 'string' && idOrIri.startsWith('/api/')) {
            const m = idOrIri.match(/(\d+)$/);
            if (m) id = m[1];
        }
        return apiClient.patch(`/api/mouvements/${id}`, data);
    }


    async delete(idOrIri) {
        let id = idOrIri;
        if (typeof idOrIri === 'string' && idOrIri.startsWith('/api/')) {
            const m = idOrIri.match(/(\d+)$/);
            if (m) id = m[1];
        }
        return apiClient.delete(`/api/mouvements/${id}`);
    }
}

export default new MouvementService();