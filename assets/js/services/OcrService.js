import apiClient from 'apiClient'; // ✅ "a" minuscule

class OcrService {
    async extractPiece(pieceId) {
        return apiClient.post(`/api/pieces/extract/${pieceId}`, {});
    }

    async checkExtractionStatus(pieceId) {
        return apiClient.get(`/api/ocr/status/${pieceId}`);
    }

    async validerExtraction(pieceId, lignes) {
        return apiClient.post(`/api/pieces/valider/${pieceId}`, { lignes });
    }
}
export default new OcrService();