import ocrService from 'OcrService';
import apiClient from 'apiClient';
import { formatMontant, parseMontant } from 'formatUtils';
import { showModal, hideModal, showToast } from 'modalUtils';

const state = {
    pieceId: null,
    montantTotal: 0,
    lignes: [],
    journaux: [],
    typesOperations: []
};

document.addEventListener('DOMContentLoaded', async () => {
    const dataScript = document.getElementById('page-data');
    if (!dataScript) return console.error('page-data introuvable');

    const pageData = JSON.parse(dataScript.textContent);
    state.pieceId = pageData.pieceId;
    state.montantTotal = parseFloat(pageData.montantTotal) || 0;

    initSelect2();

    try {
        console.log("🚀 Chargement des données et lancement de l'extraction...");
        await Promise.all([
            chargerJournauxEtTypes(),
            lancerExtraction()
        ]);

        document.getElementById('ocr-loader').style.display = 'none';
        document.getElementById('ocr-content').style.display = 'block';
        renderTable();

    } catch (error) {
        console.error("❌ Erreur fatale :", error);
        showToast("Erreur d'initialisation : " + error.message, 'error');
        setTimeout(() => window.location.href = '/pieces', 3000);
    }

    bindEvents();
});

function initSelect2() {
    $('#input-journal').select2({ dropdownParent: $('#modal-ligne-ocr'), width: '100%' });
    $('#input-type-operation').select2({ dropdownParent: $('#modal-ligne-ocr'), width: '100%' });
}

async function chargerJournauxEtTypes() {
    try {
        const [resJournaux, resTypes] = await Promise.all([
            apiClient.get('/api/type_journals'),
            apiClient.get('/api/type_operations')
        ]);

        state.journaux = resJournaux.member || resJournaux['hydra:member'] || [];
        state.typesOperations = resTypes.member || resTypes['hydra:member'] || [];

        const journalSelect = document.getElementById('input-journal');
        state.journaux.forEach(j => journalSelect.appendChild(new Option(j.nom, j['@id'])));

        const typeOpSelect = document.getElementById('input-type-operation');
        state.typesOperations.forEach(t => typeOpSelect.appendChild(new Option(t.nom, t['@id'])));
    } catch (error) {
        console.error("Erreur chargement référentiels", error);
    }
}

// ============ LA LOGIQUE ASYNCHRONE ============
async function lancerExtraction() {
    try {
        await ocrService.extractPiece(state.pieceId);
        console.log("POST envoyé, démarrage du polling...");
        await pollExtractionStatus();
    } catch (error) {
        console.error("Erreur extraction", error);
        throw new Error(error.message || "L'extraction a échoué.");
    }
}

async function pollExtractionStatus() {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 40; // 40 * 3s = 120 secondes max
        
        const interval = setInterval(async () => {
            attempts++;
            if (attempts > maxAttempts) {
                clearInterval(interval);
                reject(new Error("Délai d'attente dépassé (2 minutes)."));
                return;
            }

            try {
                const response = await ocrService.checkExtractionStatus(state.pieceId);
                
                if (response.status === 'done') {
                    clearInterval(interval);
                    console.log("✅ Statut : done, récupération des lignes.");
                    const extractedLignes = response.data?.extracted?.lignes || [];
                    state.lignes = extractedLignes.map(l => ({
                        designation: l.designation || '',
                        montant: parseFloat(l.montant) || 0,
                        typeOperationId: '',
                        journalId: ''
                    }));
                    resolve();
                } else if (response.status === 'error') {
                    clearInterval(interval);
                    reject(new Error(response.error || 'Erreur lors de l\'extraction.'));
                } else {
                    console.log(`⏳ Statut : pending (tentative ${attempts})`);
                }
            } catch (error) {
                if (error.status !== 404) {
                    clearInterval(interval);
                    reject(error);
                } else {
                     console.log("En attente du worker... (404)");
                }
            }
        }, 3000);
    });
}
// ========================================================

function renderTable() {
    const tbody = document.getElementById('table-extraction-body');
    tbody.innerHTML = '';

    const optionsTypeOp = state.typesOperations.map(t => `<option value="${t['@id']}">${t.nom}</option>`).join('');
    const optionsJournal = state.journaux.map(j => `<option value="${j['@id']}">${j.nom}</option>`).join('');

    state.lignes.forEach((ligne, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="text-center font-weight-bold">${index + 1}</td>
            <td><input type="text" class="form-control input-edit-designation" data-index="${index}" value="${ligne.designation}"></td>
            <td><input type="number" step="0.01" class="form-control input-edit-montant text-right" data-index="${index}" value="${ligne.montant}"></td>
            <td>
                <select class="form-control select-edit-type-op" data-index="${index}">
                    <option value="">-- Aucun --</option>${optionsTypeOp}
                </select>
            </td>
            <td>
                <select class="form-control select-edit-journal" data-index="${index}">
                    <option value="">-- Choisir --</option>${optionsJournal}
                </select>
            </td>
            <td class="text-center">
                <button class="btn btn-sm btn-warning btn-edit-modal" data-index="${index}"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger btn-delete"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    $('.select-edit-type-op').select2({ width: '100%' });
    $('.select-edit-journal').select2({ width: '100%' });

    state.lignes.forEach((ligne, index) => {
        $(`.select-edit-type-op[data-index="${index}"]`).val(ligne.typeOperationId).trigger('change');
        $(`.select-edit-journal[data-index="${index}"]`).val(ligne.journalId).trigger('change');
    });

    updateTotal();
}

// function updateTotal() {
//     const total = state.lignes.reduce((sum, l) => sum + parseFloat(l.montant || 0), 0);
//     const totalEl = document.getElementById('total-saisi');
//     totalEl.textContent = formatMontant(total);

//     if (Math.abs(total - state.montantTotal) < 0.01) {
//         totalEl.className = 'font-weight-bold text-success';
//     } else {
//         totalEl.className = 'font-weight-bold text-danger';
//     }
// }

function updateTotal() {
    const total = state.lignes.reduce((sum, l) => sum + parseFloat(l.montant || 0), 0);
    const totalEl = document.getElementById('total-saisi');
    totalEl.textContent = formatMontant(total);

    const ecart = state.montantTotal - total;

    // Gérer la couleur et le bouton d'ajustement
    if (Math.abs(ecart) < 0.01) {
        totalEl.className = 'font-weight-bold text-success';
        $('#btn-ajuster-ecart').hide();
    } else if (ecart < 0) {
        // Le total des lignes est supérieur au montant de la pièce (ex: remise manquante)
        totalEl.className = 'font-weight-bold text-danger';
        $('#btn-ajuster-ecart').show(); // On affiche le bouton
    } else {
        // Le total des lignes est inférieur (ex: frais manquants)
        totalEl.className = 'font-weight-bold text-warning';
        $('#btn-ajuster-ecart').show();
    }
}

function bindEvents() {
    $(document).on('change', '.input-edit-designation', function() {
        state.lignes[$(this).data('index')].designation = $(this).val();
    });

    $(document).on('change', '.input-edit-montant', function() {
        state.lignes[$(this).data('index')].montant = parseFloat($(this).val()) || 0;
        updateTotal();
    });

    $(document).on('change', '.select-edit-type-op', function() {
        state.lignes[$(this).data('index')].typeOperationId = $(this).val();
    });

    $(document).on('change', '.select-edit-journal', function() {
        state.lignes[$(this).data('index')].journalId = $(this).val();
    });

    $(document).on('click', '.btn-delete', function() {
        if(confirm('Supprimer cette ligne ?')) {
            const index = $(this).closest('tr').find('.input-edit-designation').data('index');
            state.lignes.splice(index, 1);
            renderTable();
        }
    });

    $('#btn-ajouter-ligne-modal').on('click', function() {
        $('#edit-index').val('');
        $('#input-designation').val('');
        $('#input-montant').val('');
        $('#input-type-operation').val('').trigger('change');
        $('#input-journal').val('').trigger('change');
        $('#modal-ligne-ocr-title').text('Ajouter une ligne');
        showModal('modal-ligne-ocr');
    });

    $(document).on('click', '.btn-edit-modal', function() {
        const index = $(this).data('index');
        const ligne = state.lignes[index];
        
        $('#edit-index').val(index);
        $('#input-designation').val(ligne.designation);
        $('#input-montant').val(ligne.montant);
        $('#input-type-operation').val(ligne.typeOperationId).trigger('change');
        $('#input-journal').val(ligne.journalId).trigger('change');
        $('#modal-ligne-ocr-title').text('Modifier la ligne');
        showModal('modal-ligne-ocr');
    });

    $('#btn-save-ligne-modal').on('click', function() {
        const index = $('#edit-index').val();
        const designation = $('#input-designation').val().trim();
        const montant = parseMontant($('#input-montant').val());
        const journalId = $('#input-journal').val();
        const typeOperationId = $('#input-type-operation').val();

        if (!designation || montant === null) return showToast('Remplissez la désignation et le montant.', 'error');
        if (!journalId) return showToast('Le journal est obligatoire.', 'error');

        const nouvelleLigne = { designation, montant, typeOperationId, journalId };

        if (index === '') state.lignes.push(nouvelleLigne);
        else state.lignes[index] = nouvelleLigne;

        renderTable();
        hideModal('modal-ligne-ocr');
    });

    $('#btn-valider-extraction').on('click', async function() {
        const total = state.lignes.reduce((sum, l) => sum + parseFloat(l.montant || 0), 0);
        
        if (Math.abs(total - state.montantTotal) > 0.01) {
            return showToast("Le total des lignes ne correspond pas au montant de la pièce.", 'error');
        }

        if (state.lignes.some(l => !l.journalId)) {
            return showToast("Veuillez sélectionner un journal pour toutes les lignes.", 'error');
        }

        const btn = $(this);
        btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Enregistrement...');

        try {
            const lignesPayload = state.lignes.map(l => ({
                designation: l.designation,
                montant: l.montant,
                journalId: String(l.journalId).split('/').pop(),
                typeOperationId: l.typeOperationId ? String(l.typeOperationId).split('/').pop() : null
            }));

            await ocrService.validerExtraction(state.pieceId, lignesPayload);
            showToast('Extraction validée avec succès.', 'success');
            setTimeout(() => window.location.href = '/pieces', 1000);
        } catch (error) {
            showToast("Erreur de validation : " + error.message, 'error');
            btn.prop('disabled', false).html('<i class="fas fa-check-circle"></i> Valider l\'extraction');
        }
    });
}