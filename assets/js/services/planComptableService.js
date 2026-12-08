// assets/js/services/planComptableService.js

// ✅ Chemin corrigé (avec slash)
import { API_BASE_URL } from '../config.js';

class PlanComptableService {
    constructor() {
        this.data = null;
        this.version = null;
        this.loaded = false;
        this.loadingPromise = null;
    }

    async load() {
        if (this.loadingPromise) {
            return this.loadingPromise;
        }

        this.loadingPromise = (async () => {
            try {
                console.log('📡 Fetch plan comptable :', API_BASE_URL + '/api/plan-comptable-cache');
                console.log('🔑 Token utilisé :', this.getToken()?.substring(0, 20) + '...');

                const response = await fetch(API_BASE_URL + '/api/plan-comptable-cache', {
                    headers: {
                        'Authorization': 'Bearer ' + this.getToken()
                    }
                });

                if (!response.ok) {
                    throw new Error(`Erreur chargement plan comptable : HTTP ${response.status}`);
                }

                const result = await response.json();
                this.data = result.data;
                this.version = result.version;
                this.loaded = true;
                return this.data;
            } catch (error) {
                console.error('❌ Erreur chargement plan comptable:', error);
                throw error;
            } finally {
                this.loadingPromise = null;
            }
        })();

        return this.loadingPromise;
    }

    async checkVersion() {
        try {
            const response = await fetch(API_BASE_URL + '/api/plan-comptable-cache/version', {
                headers: { 'Authorization': 'Bearer ' + this.getToken() }
            });
            if (!response.ok) return false;
            const result = await response.json();
            if (result.version !== this.version) {
                await this.load();
                return true;
            }
            return false;
        } catch (error) {
            console.warn('⚠️ Erreur vérification version:', error);
            return false;
        }
    }

    getData() { return this.data; }
    getClasses() { return this.data || []; }

    // ✅ Utilise le token injecté par Twig
    getToken() {
        return window.APP_CONFIG?.jwtToken || '';
    }
}

export default new PlanComptableService();