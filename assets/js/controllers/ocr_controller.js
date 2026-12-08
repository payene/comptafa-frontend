// assets/js/controllers/ocr_controller.js (Stimulus) ou dans ton fichier JS existant
async function scannerAvecIA(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/ocr/extract', {
        method: 'POST',
        credentials: 'include',
        body: formData,
    });

    const data = await response.json();
    if (data.error) {
        alert('Erreur OCR : ' + data.error);
        return;
    }

    // Remplir les champs du formulaire
    document.getElementById('numero').value = data.numero_piece || '';
    document.getElementById('date').value = data.date || '';
    document.getElementById('montant_total').value = data.montant_ttc || '';
    
    // Pour les lignes, on pourrait ajouter dynamiquement des lignes dans le tableau
    // en fonction de data.lignes
}