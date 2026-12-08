// assets/js/pages/saisie-lignes.js

import pieceService from 'pieceService';
import ligneOperationService from 'ligneOperationService';
import journalService from 'journalService';
import { formatMontant, parseMontant } from 'formatUtils';
import { showModal, hideModal, showToast, showFieldError, clearFieldErrors } from 'modalUtils';

// ============ ÉTAT ============
const state = {
    pieceId: null,
    montantTotal: 0,
    nextPieceId: null,
    currentJournal: null,
    stickyJournal: false,
    lignes: [],
};

// ============ INITIALISATION ============
document.addEventListener('DOMContentLoaded', () => {
    const dataScript = document.getElementById('page-data');
    if (!dataScript) {
        console.error('page-data introuvable');
        return;
    }

    const pageData = JSON.parse(dataScript.textContent);
    state.pieceId = pageData.pieceId;
    state.montantTotal = parseFloat(pageData.montantTotal) || 0;
    state.nextPieceId = pageData.nextPieceId;

    initSelect2();
    loadLignes();
    openJournalModal();
    bindEvents();
});

// ============ SELECT2 ============
function initSelect2() {
    $('#journal-select').select2({
        dropdownParent: $('#modal-journal'),
        placeholder: 'Rechercher un journal...',
        allowClear: true,
        width: '100%',
    });

    $('#ligne-type-operation').select2({
        placeholder: 'Aucun',
        allowClear: true,
        width: '100%',
    });

    $('#edit-type-operation').select2({
        dropdownParent: $('#modal-edition-ligne'),
        placeholder: 'Aucun',
        allowClear: true,
        width: '100%',
    });
}

// ============ MODAL JOURNAL ============
function openJournalModal() {
    $('#modal-journal-select').show();
    $('#modal-journal-create').hide();
    clearFieldErrors('#modal-journal');
    $('#journal-select').val(null).trigger('change');
    $('#btn-valider-journal').prop('disabled', true);
    $('#journal-sticky').prop('checked', false);
    showModal('modal-journal');
}

function openJournalModalPreselected() {
    $('#modal-journal-select').show();
    $('#modal-journal-create').hide();
    clearFieldErrors('#modal-journal');

    if (state.currentJournal) {
        $('#journal-select').val(state.currentJournal.id).trigger('change');
    }

    $('#journal-sticky').prop('checked', false);
    showModal('modal-journal');
}

function bindJournalModalEvents() {
    // Activer/désactiver le bouton "Valider"
    $('#journal-select').on('change', function() {
        $('#btn-valider-journal').prop('disabled', !$(this).val());
    });

    // Valider le choix du journal
    $('#btn-valider-journal').on('click', () => {
        const journalIri = $('#journal-select').val();
        if (!journalIri) return;

        const option = $(`#journal-select option[value="${journalIri}"]`);
        state.currentJournal = {
            id: journalIri,
            nom: option.data('nom'),
            code: option.data('code'),
        };
        state.stickyJournal = $('#journal-sticky').is(':checked');

        updateJournalBadge();
        hideModal('modal-journal');
        $('#ligne-designation').focus();
    });

    // Aller à la vue "Créer"
    $('#btn-show-create-journal').on('click', () => {
        $('#modal-journal-select').hide();
        $('#modal-journal-create').show();
        clearFieldErrors('#modal-journal-create');
        $('#new-journal-nom').val('').focus();
    });

    // Revenir à la vue "Sélection"
    $('#btn-back-select-journal').on('click', () => {
        $('#modal-journal-create').hide();
        $('#modal-journal-select').show();
    });

    // Code en majuscules
    $('#new-journal-code').on('input', function() {
        $(this).val($(this).val().toUpperCase());
    });

    // Créer un journal
    $('#btn-create-journal').on('click', createNewJournal);
}

async function createNewJournal() {
    clearFieldErrors('#modal-journal-create');

    const nom = $('#new-journal-nom').val().trim();
    const code = $('#new-journal-code').val().trim().toUpperCase();
    const description = $('#new-journal-description').val().trim();

    let hasError = false;
    if (!nom) {
        showFieldError('#new-journal-nom', 'Le nom est obligatoire.');
        hasError = true;
    } else if (nom.length > 100) {
        showFieldError('#new-journal-nom', '100 caractères maximum.');
        hasError = true;
    }

    if (!code) {
        showFieldError('#new-journal-code', 'Le code est obligatoire.');
        hasError = true;
    } else if (code.length < 2 || code.length > 10) {
        showFieldError('#new-journal-code', 'Entre 2 et 10 caractères.');
        hasError = true;
    }

    if (hasError) return;

    try {
        
        const newJournal = await journalService.create({ nom, code, description });

        const label = `${newJournal.nom}${newJournal.code ? ' (' + newJournal.code + ')' : ''}`;
        const option = new Option(label, newJournal['@id'], true, true);
        $(option).attr('data-nom', newJournal.nom);
        $(option).attr('data-code', newJournal.code);
        $('#journal-select').append(option).trigger('change');

        $('#modal-journal-create').hide();
        $('#modal-journal-select').show();

        showToast('Journal créé.', 'success');
    } catch (error) {
        if (error.violations) {
            const fieldMap = {
                nom: '#new-journal-nom',
                code: '#new-journal-code',
                description: '#new-journal-description',
            };
            error.violations.forEach(v => {
                const fieldId = fieldMap[v.propertyPath];
                if (fieldId) showFieldError(fieldId, v.message);
            });
        } else {
            showToast(error.message || 'Erreur lors de la création.', 'error');
        }
    }
}

function updateJournalBadge() {
    const badge = document.getElementById('badge-journal-actif');
    if (state.currentJournal) {
        badge.textContent = `Journal : ${state.currentJournal.nom}`;
        badge.classList.remove('badge-info');
        badge.classList.add('badge-success');
    } else {
        badge.textContent = 'Journal : -';
        badge.classList.remove('badge-success');
        badge.classList.add('badge-info');
    }
}

// ============ LIGNES ============
async function loadLignes() {
    try {
        const data = await ligneOperationService.listByPiece(state.pieceId);
        state.lignes = data.member || [];
        renderTableLignes();
        updateRecap();
    } catch (error) {
        showToast('Erreur chargement des lignes : ' + error.message, 'error');
    }
}

async function addLigne(event) {
    event.preventDefault();

    if (!state.currentJournal) {
        openJournalModal();
        return;
    }

    const designation = $('#ligne-designation').val().trim();
    const montantStr = $('#ligne-montant').val().trim();
    const typeOperationIri = $('#ligne-type-operation').val() || null;

    if (!designation) {
        showToast('La désignation est obligatoire.', 'error');
        $('#ligne-designation').focus();
        return;
    }

    const montant = parseMontant(montantStr);
    if (montant === null || montant <= 0) {
        showToast('Le montant doit être un nombre positif.', 'error');
        $('#ligne-montant').focus();
        return;
    }

    const payload = {
        designation,
        montant,
        ordre: state.lignes.length + 1,
        piece: `/api/pieces/${state.pieceId}`,
        typeJournal: state.currentJournal.id,
        typeOperation: typeOperationIri,
    };

    try {
        $('#btn-ajouter-ligne').prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Enregistrement...');

        const newLigne = await ligneOperationService.create(payload);
        state.lignes.push(newLigne);
        renderTableLignes();
        updateRecap();

        $('#ligne-designation').val('').focus();
        $('#ligne-montant').val('');

        showToast('Ligne enregistrée.', 'success');

        if (!state.stickyJournal) {
            openJournalModalPreselected();
        }
    } catch (error) {
        showToast('Erreur : ' + error.message, 'error');
    } finally {
        $('#btn-ajouter-ligne').prop('disabled', false).html('<i class="fas fa-plus"></i> Ajouter cette ligne');
    }
}

function renderTableLignes() {
    const tbody = document.getElementById('table-lignes-body');
    tbody.innerHTML = '';

    if (state.lignes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Aucune ligne saisie.</td></tr>';
        document.getElementById('badge-nb-lignes').textContent = '0';
        return;
    }

    state.lignes.forEach((ligne, index) => {
        const typeOpNom = ligne.typeOperation
            ? (typeof ligne.typeOperation === 'object' ? ligne.typeOperation.nom : '-')
            : '-';
        const journalNom = ligne.typeJournal
            ? (typeof ligne.typeJournal === 'object' ? ligne.typeJournal.nom : '-')
            : '-';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${ligne.designation}</td>
            <td class="text-right">${formatMontant(ligne.montant)}</td>
            <td>${typeOpNom}</td>
            <td>${journalNom}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-warning btn-edit-ligne" data-id="${ligne['@id']}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-delete-ligne"
                        data-id="${ligne['@id']}"
                        data-designation="${ligne.designation.replace(/"/g, '&quot;')}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('badge-nb-lignes').textContent = state.lignes.length;

    document.querySelectorAll('.btn-edit-ligne').forEach(btn => {
        btn.addEventListener('click', () => editLigne(btn.dataset.id));
    });
    document.querySelectorAll('.btn-delete-ligne').forEach(btn => {
        btn.addEventListener('click', () => confirmDeleteLigne(btn.dataset.id, btn.dataset.designation));
    });
}

function updateRecap() {
    const total = state.lignes.reduce((sum, l) => sum + parseFloat(l.montant || 0), 0);

    document.getElementById('total-lignes').textContent = formatMontant(total);
    document.getElementById('total-piece').textContent = formatMontant(state.montantTotal);

    const progressBar = document.getElementById('progress-bar');
    let percentage = 0;
    if (state.montantTotal > 0) {
        percentage = Math.min(100, (total / state.montantTotal) * 100);
    }
    progressBar.style.width = percentage + '%';

    progressBar.classList.remove('bg-success', 'bg-warning', 'bg-danger', 'bg-info');
    if (state.montantTotal === 0) {
        progressBar.classList.add('bg-info');
    } else if (Math.abs(total - state.montantTotal) < 0.01) {
        progressBar.classList.add('bg-success');
    } else if (total > state.montantTotal) {
        progressBar.classList.add('bg-danger');
    } else {
        progressBar.classList.add('bg-warning');
    }

    const ecart = total - state.montantTotal;
    const ecartValue = document.getElementById('ecart-value');
    const ecartLabel = document.getElementById('ecart-label');

    if (state.montantTotal === 0) {
        ecartLabel.textContent = 'Montant pièce non défini';
        ecartValue.textContent = '';
    } else if (Math.abs(ecart) < 0.01) {
        ecartLabel.textContent = '✅ Cohérent';
        ecartValue.textContent = '';
        ecartValue.className = 'text-success';
    } else {
        ecartLabel.textContent = '⚠️ Écart';
        ecartValue.textContent = formatMontant(Math.abs(ecart));
        ecartValue.className = ecart > 0 ? 'text-danger' : 'text-warning';
    }

    document.getElementById('btn-terminer').disabled = state.lignes.length === 0;
}

// ============ ÉDITION ============
function editLigne(ligneIri) {
    const ligne = state.lignes.find(l => l['@id'] === ligneIri);
    if (!ligne) return;

    $('#edit-ligne-id').val(ligne['@id']);
    $('#edit-designation').val(ligne.designation);
    $('#edit-montant').val(ligne.montant);
    $('#edit-journal').val(ligne.typeJournal?.nom || '-');

    const typeOpIri = ligne.typeOperation?.['@id'] || '';
    $('#edit-type-operation').val(typeOpIri).trigger('change');

    showModal('modal-edition-ligne');
}

async function saveEditLigne() {
    const ligneIri = $('#edit-ligne-id').val();
    const designation = $('#edit-designation').val().trim();
    const montantStr = $('#edit-montant').val().trim();
    const typeOperation = $('#edit-type-operation').val() || null;

    if (!designation) {
        showToast('La désignation est obligatoire.', 'error');
        return;
    }

    const montant = parseMontant(montantStr);
    if (montant === null || montant <= 0) {
        showToast('Le montant doit être un nombre positif.', 'error');
        return;
    }

    try {
        await ligneOperationService.update(ligneIri, { designation, montant, typeOperation });
        await loadLignes();
        hideModal('modal-edition-ligne');
        showToast('Ligne modifiée.', 'success');
    } catch (error) {
        showToast('Erreur : ' + error.message, 'error');
    }
}

// ============ SUPPRESSION ============
function confirmDeleteLigne(ligneIri, designation) {
    $('#delete-ligne-id').val(ligneIri);
    $('#delete-ligne-designation').text(designation);
    showModal('modal-suppression-ligne');
}

async function deleteLigne() {
    const ligneIri = $('#delete-ligne-id').val();

    try {
        await ligneOperationService.delete(ligneIri);
        state.lignes = state.lignes.filter(l => l['@id'] !== ligneIri);
        renderTableLignes();
        updateRecap();
        hideModal('modal-suppression-ligne');
        showToast('Ligne supprimée.', 'success');
    } catch (error) {
        showToast('Erreur : ' + error.message, 'error');
    }
}



// ============ TERMINER ============
async function terminer() {
    const total = state.lignes.reduce((sum, l) => sum + parseFloat(l.montant || 0), 0);

    if (state.montantTotal === 0) {
        try {
            await pieceService.patchMontantTotal(state.pieceId, total);
            state.montantTotal = total;
        } catch (error) {
            showToast('Erreur mise à jour montant : ' + error.message, 'error');
            return;
        }
    } else if (Math.abs(total - state.montantTotal) >= 0.01) {
        showToast('La somme des lignes ne correspond pas au montant de la pièce.', 'error');
        return;
    }

    document.getElementById('recap-terminer').innerHTML = `
        ✅ ${state.lignes.length} ligne(s) saisie(s)<br>
        Total : <strong>${formatMontant(total)}</strong>
    `;

    showModal('modal-terminer');
}

// ============ BIND EVENTS ============
function bindEvents() {
    bindJournalModalEvents();
    $('#form-ligne').on('submit', addLigne);
    $('#btn-save-edit-ligne').on('click', saveEditLigne);
    $('#btn-confirm-delete-ligne').on('click', deleteLigne);
    $('#btn-terminer').on('click', terminer);

    $('#btn-retour-liste').on('click', () => {
        window.location.href = '/pieces';
    });
}