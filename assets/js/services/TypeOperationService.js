// assets/js/services/TypeOperationService.js

import apiClient from './ApiClient.js';

class TypeOperationService {
    /**
     * Liste les types d'opération actifs
     */
    async listActifs() {
        return apiClient.get('/api/type_operations', { estActif: 1 });
    }

    /**
     * Liste tous les types d'opération
     */
    async listAll() {
        return apiClient.get('/api/type_operations');
    }
}

export default new TypeOperationService();