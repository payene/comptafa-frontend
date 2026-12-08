// assets/js/pages/dispatching.js

import ligneOperationService from 'ligneOperationService';
import mouvementService from 'mouvementService';
import compteComptaService from 'compteComptaService';
import { formatMontant } from 'formatUtils';
import { showModal, hideModal, showToast, showFieldError } from 'modalUtils';

// ============ ÉTAT GLOBAL ============
const state = {
    devise: 'XOF',
    lignes: [],
    ligneSelectionnee: null,
    ligneSuivante: null,
    mouvements: [],
    page: 1,
    parPage: 20,
    totalItems: 0,
    totalPages: 1,
    filtres: {},
    comptes: [],
};

// ============ INITIALISATION ============
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Dispatching - initialisation');

    const pageDataEl = document.getElementById('page-data');
    if (!pageDataEl) {
        console.error('❌ #page-data introuvable');
        return;
    }
    const pageData = JSON.parse(pageDataEl.textContent);
    state.devise = pageData.devise || 'XOF';

    initSelect2();
    await chargerComptes();
    bindEvents();

    $('#modal-criteres').modal('show');
    console.log('✅ Prêt, modal ouvert');
});

// ============ SELECT2 ============
function initSelect2() {
    if (typeof $.fn.select2 === 'undefined') {
        console.warn('⚠️ Select2 non chargé');
        return;
    }

    $('#critere-journal').select2({
        dropdownParent: $('#modal-criteres'),
        placeholder: 'Tous les journaux',
        allowClear: true,
        width: '100%',
    });

    // Select compte unique (formulaire simplifié)
    $('#select-compte').select2({
        placeholder: 'Rechercher un compte...',
        allowClear: true,
        width: '100%',
    });

    $('#new-compte-classe').select2({
        dropdownParent: $('#modal-create-compte'),
        placeholder: 'Choisir une classe...',
        width: '100%',
    });
}

// ============ ÉVÉNEMENTS ============
function bindEvents() {
    // Critères
    document.getElementById('btn-charger-lignes').addEventListener('click', chargerLignes);
    document.getElementById('btn-recharger-criteres').addEventListener('click', () => {
        $('#modal-criteres').modal('show');
    });

    // Formulaire de dispatching
    document.getElementById('select-compte').addEventListener('change', verifierFormulaireSimple);
    document.getElementById('input-montant').addEventListener('input', verifierFormulaireSimple);
    document.querySelectorAll('input[name="mouvement-sens"]').forEach(r => {
        r.addEventListener('change', verifierFormulaireSimple);
    });
    document.getElementById('btn-ajouter-mouvement').addEventListener('click', ajouterMouvement);

    // Créer compte
    document.getElementById('btn-create-compte-inline').addEventListener('click', (e) => {
        e.preventDefault();
        ouvrirModalCreateCompte();
    });
    document.getElementById('btn-create-compte').addEventListener('click', creerCompte);

    // Terminer / navigation
    document.getElementById('btn-terminer-ligne').addEventListener('click', terminerLigne);
    document.getElementById('btn-rester-liste').addEventListener('click', resterSurListe);
    document.getElementById('btn-passer-suivante').addEventListener('click', passerSuivante);

    // Pagination
    document.getElementById('btn-prev-page').addEventListener('click', () => changerPage(-1));
    document.getElementById('btn-next-page').addEventListener('click', () => changerPage(1));
}

// ============ CHARGEMENT DES LIGNES ============
async function chargerLignes() {
    const dateDebut = document.getElementById('critere-date-debut').value;
    const dateFin = document.getElementById('critere-date-fin').value;
    const journalIri = document.getElementById('critere-journal').value;
    const typeAffichage = document.querySelector('input[name="critere-type"]:checked').value;

    if (!dateDebut || !dateFin) {
        showToast('Les dates de début et de fin sont obligatoires.', 'error');
        return;
    }
    if (dateDebut > dateFin) {
        showToast('La date de début doit être antérieure à la date de fin.', 'error');
        return;
    }

    state.filtres = {
        dateDebut: { gte: dateDebut },
        dateFin: { lte: dateFin },
    };
    if (journalIri) state.filtres.typeJournal = journalIri;
    if (typeAffichage === '0') state.filtres.valide = 0;

    state.page = 1;
    $('#modal-criteres').modal('hide');

    await chargerPageCourante();
}

async function chargerPageCourante() {
    document.getElementById('table-lignes-body').innerHTML = `
        <tr><td colspan="5" class="text-center text-muted p-4">
            <i class="fas fa-spinner fa-spin"></i> Chargement...
        </td></tr>
    `;

    try {
        const data = await ligneOperationService.listForDispatching(
            state.filtres, state.page, state.parPage
        );

        state.lignes = data.member || [];
        state.totalItems = data.totalItems || 0;
        state.totalPages = Math.max(1, Math.ceil(state.totalItems / state.parPage));

        console.log(`📄 Page ${state.page}/${state.totalPages} — ${state.lignes.length}/${state.totalItems}`);

        renderTableLignes();
        updateBadgeCount();
        updatePagination();
    } catch (error) {
        console.error('❌ Erreur chargement :', error);
        document.getElementById('table-lignes-body').innerHTML = `
            <tr><td colspan="5" class="text-center text-danger p-4">
                <i class="fas fa-exclamation-triangle"></i> Erreur : ${error.message}
            </td></tr>
        `;
        showToast('Erreur de chargement : ' + error.message, 'error');
    }
}

// ============ TABLEAU LIGNES ============
function renderTableLignes() {
    const tbody = document.getElementById('table-lignes-body');

    if (state.lignes.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="5" class="text-center p-4">
                <i class="fas fa-inbox fa-3x mb-3 d-block text-muted"></i>
                <p class="text-muted mb-3">Aucune ligne ne correspond aux critères.</p>
                <button class="btn btn-primary btn-sm" id="btn-modifier-criteres-vide">
                    <i class="fas fa-filter"></i> Modifier les critères
                </button>
            </td></tr>
        `;
        document.getElementById('btn-modifier-criteres-vide')
            ?.addEventListener('click', () => $('#modal-criteres').modal('show'));
        return;
    }

    tbody.innerHTML = state.lignes.map(ligne => {
        const ligneId = extractId(ligne['@id']);
        const designation = ligne.designation || '-';
        const montant = formatMontant(ligne.montant);
        const journalNom = ligne.typeJournal?.nom || '-';
        const numeroPiece = ligne.piece?.numero || '-';
        const estValide = ligne.valide === true || ligne.mouvements?.length > 0;

        const badge = estValide
            ? '<i class="fas fa-check-circle text-success"></i>'
            : '<i class="fas fa-hourglass-half text-warning"></i>';

        return `
            <tr class="ligne-row" data-ligne-id="${ligneId}" data-ligne-iri="${ligne['@id']}" style="cursor: pointer;">
                <td class="text-center">${badge}</td>
                <td title="${designation}">${truncate(designation, 25)}</td>
                <td class="text-right">${montant}</td>
                <td>${journalNom}</td>
                <td>${numeroPiece}</td>
            </tr>
        `;
    }).join('');

    document.querySelectorAll('.ligne-row').forEach(row => {
        row.addEventListener('click', () => {
            selectionnerLigne(row.dataset.ligneId, row.dataset.ligneIri);
        });
    });
}

// ============ SÉLECTION LIGNE ============
async function selectionnerLigne(ligneId, ligneIri) {
    document.querySelectorAll('.ligne-row').forEach(r => r.classList.remove('table-active'));
    document.querySelector(`.ligne-row[data-ligne-id="${ligneId}"]`)?.classList.add('table-active');

    const ligne = state.lignes.find(l => l['@id'] === ligneIri);
    if (!ligne) {
        console.error('Ligne introuvable :', ligneIri);
        return;
    }

    state.ligneSelectionnee = ligne;

    document.getElementById('etat-vide').style.display = 'none';
    document.getElementById('zone-dispatching').style.display = 'block';

    document.getElementById('detail-designation').textContent = ligne.designation || '-';
    document.getElementById('detail-numero-piece').textContent = ligne.piece?.numero || '-';
    document.getElementById('detail-date-piece').textContent = formatDate(ligne.piece?.datePiece);
    document.getElementById('detail-journal').textContent = ligne.typeJournal?.nom || '-';
    document.getElementById('detail-montant').textContent = formatMontant(ligne.montant);

    await chargerMouvementsLigne(ligneIri);
    resetFormulaireMouvement();

    console.log('📍 Ligne sélectionnée :', ligne);
}

async function chargerMouvementsLigne(ligneIri) {
    document.getElementById('table-mouvements-body').innerHTML = `
        <tr><td colspan="4" class="text-center text-muted py-3">
            <i class="fas fa-spinner fa-spin"></i> Chargement...
        </td></tr>
    `;

    try {
        const data = await mouvementService.listByLigne(ligneIri);
        const mouvementsBruts = data.member || [];

        state.mouvements = mouvementsBruts.map(m => {
            let compteIri = null;
            let compteObj = null;

            if (typeof m.compteCompta === 'object' && m.compteCompta !== null) {
                compteIri = m.compteCompta['@id'];
                compteObj = m.compteCompta;
            } else if (typeof m.compteCompta === 'string') {
                compteIri = m.compteCompta;
            }

            if (!compteObj && compteIri) {
                compteObj = state.comptes.find(c => c['@id'] === compteIri);
            }

            return {
                ...m,
                compte: compteObj || { numero: '?', libelle: '' },
            };
        });

        renderMouvements();
        updateRecapEquilibre();
    } catch (error) {
        console.error('❌ Erreur chargement mouvements :', error);
        state.mouvements = [];
        renderMouvements();
        showToast('Erreur chargement des mouvements : ' + error.message, 'error');
    }

    // Désactiver le formulaire si la ligne est déjà validée
    const estValide = state.ligneSelectionnee?.valide === true;
    ['select-compte', 'input-montant', 'sens-debit', 'sens-credit', 'btn-ajouter-mouvement', 'btn-create-compte-inline']
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) el.disabled = estValide;
        });

    if (estValide) {
        showToast('Cette ligne est déjà validée. Aucun mouvement ne peut être ajouté.', 'info');
    }
}

// ============ TABLEAU MOUVEMENTS ============
function renderMouvements() {
    const tbody = document.getElementById('table-mouvements-body');
    const badge = document.getElementById('badge-nb-mouvements');

    if (state.mouvements.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-3">Aucun mouvement saisi.</td></tr>`;
        badge.textContent = '0';
        return;
    }

    tbody.innerHTML = state.mouvements.map((m, index) => {
        const montantFormat = formatMontant(m.montant);
        const numeroCompte = m.compte?.numero || '-';
        const libelleCompte = m.compte?.libelle || '';
        const estDebit = m.sens === 'debit';

        return `
            <tr>
                <td class="text-danger text-right font-weight-bold">${estDebit ? montantFormat : '-'}</td>
                <td class="text-success text-right font-weight-bold">${!estDebit ? montantFormat : '-'}</td>
                <td><strong>${numeroCompte}</strong><br><small class="text-muted">${libelleCompte}</small></td>
                <td class="text-center">
                    <button class="btn btn-sm btn-danger btn-delete-mouvement" data-index="${index}" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    badge.textContent = state.mouvements.length;

    document.querySelectorAll('.btn-delete-mouvement').forEach(btn => {
        btn.addEventListener('click', () => supprimerMouvement(parseInt(btn.dataset.index)));
    });
}

// ============ CHARGEMENT COMPTES ============
async function chargerComptes() {
    try {
        const data = await compteComptaService.listActifs();
        state.comptes = data.member || [];
        console.log(`✅ ${state.comptes.length} comptes chargés`);
        peuplerSelectComptes();
    } catch (error) {
        console.error('❌ Erreur chargement comptes :', error);
        showToast('Erreur chargement des comptes : ' + error.message, 'error');
    }
}

function peuplerSelectComptes() {
    const select = document.getElementById('select-compte');
    if (!select) return;

    select.innerHTML = '<option value="">-- Rechercher un compte --</option>';

    state.comptes.forEach(compte => {
        const opt = document.createElement('option');
        opt.value = compte['@id'];
        opt.textContent = `${compte.numero} - ${compte.libelle}`;
        opt.dataset.numero = compte.numero;
        opt.dataset.libelle = compte.libelle;
        select.appendChild(opt);
    });
    $(select).trigger('change');
}

// ============ FORMULAIRE (validation simple) ============
function verifierFormulaireSimple() {
    const compte = document.getElementById('select-compte').value;
    const montant = parseFloat(document.getElementById('input-montant').value);
    const btn = document.getElementById('btn-ajouter-mouvement');

    if (compte && !isNaN(montant) && montant > 0) {
        btn.disabled = false;
    } else {
        btn.disabled = true;
    }
}

// ============ AJOUT MOUVEMENT ============
async function ajouterMouvement() {
    if (!state.ligneSelectionnee) {
        showToast('Aucune ligne sélectionnée.', 'error');
        return;
    }

    const compteIri = document.getElementById('select-compte').value;
    const montant = parseFloat(document.getElementById('input-montant').value);
    const sens = document.querySelector('input[name="mouvement-sens"]:checked').value;

    if (!compteIri || !montant || montant <= 0) {
        showToast('Veuillez remplir tous les champs.', 'error');
        return;
    }

    const payload = {
        ligneOperation: state.ligneSelectionnee['@id'],
        compteCompta: compteIri,
        sens: sens,
        montant: montant,
        valide: false,
    };

    const btn = document.getElementById('btn-ajouter-mouvement');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

    try {
        const nouveauMouvement = await mouvementService.create(payload);
        const compte = state.comptes.find(c => c['@id'] === compteIri);

        state.mouvements.push({
            ...nouveauMouvement,
            sens: sens,
            compte: compte,
        });

        renderMouvements();
        updateRecapEquilibre();
        resetFormulaireMouvement();
        showToast('Mouvement ajouté.', 'success');
    } catch (error) {
        console.error('Erreur ajout mouvement :', error);
        showToast('Erreur : ' + error.message, 'error');
        verifierFormulaireSimple();
    } finally {
        btn.innerHTML = '<i class="fas fa-plus"></i> Ajouter';
    }
}

function resetFormulaireMouvement() {
    $('#select-compte').val('').trigger('change');
    document.getElementById('input-montant').value = '';
    document.getElementById('sens-debit').checked = true;
    document.getElementById('sens-credit').checked = false;
    document.querySelectorAll('input[name="mouvement-sens"]').forEach(r => {
        r.closest('label').classList.toggle('active', r.checked);
    });
    verifierFormulaireSimple();
}

// ============ SUPPRESSION MOUVEMENT ============
async function supprimerMouvement(index) {
    const mouvement = state.mouvements[index];
    if (!mouvement) return;
    if (!confirm('Supprimer ce mouvement ?')) return;

    try {
        const mouvementId = extractId(mouvement['@id']);
        await mouvementService.delete(mouvementId);
        state.mouvements.splice(index, 1);
        renderMouvements();
        updateRecapEquilibre();
        showToast('Mouvement supprimé.', 'success');
    } catch (error) {
        showToast('Erreur : ' + error.message, 'error');
    }
}

// ============ RÉCAP ÉQUILIBRE ============
function updateRecapEquilibre() {
    const ligne = state.ligneSelectionnee;
    if (!ligne) return;

    const montantLigne = parseFloat(ligne.montant) || 0;
    let totalDebit = 0, totalCredit = 0;

    state.mouvements.forEach(m => {
        if (m.sens === 'debit') totalDebit += parseFloat(m.montant) || 0;
        if (m.sens === 'credit') totalCredit += parseFloat(m.montant) || 0;
    });

    const resteADispatcher = montantLigne - totalDebit;

    document.getElementById('recap-montant-ligne').textContent = formatMontant(montantLigne);
    document.getElementById('recap-total-debit').textContent = formatMontant(totalDebit);
    document.getElementById('recap-total-credit').textContent = formatMontant(totalCredit);

    const recapResteEl = document.getElementById('recap-reste');
    if (recapResteEl) {
        recapResteEl.textContent = formatMontant(resteADispatcher);
        recapResteEl.className = Math.abs(resteADispatcher) < 0.01
            ? 'text-success font-weight-bold'
            : 'text-warning font-weight-bold';
    }

    const ecart = totalDebit - totalCredit;
    const ecartEl = document.getElementById('recap-ecart');
    const progressBar = document.getElementById('recap-progress');
    const btnTerminer = document.getElementById('btn-terminer-ligne');

    const equilibre = Math.abs(ecart) < 0.01 && Math.abs(resteADispatcher) < 0.01;

    if (equilibre) {
        ecartEl.className = 'badge badge-success';
        ecartEl.textContent = 'Équilibré ✅';
        progressBar.style.width = '100%';
        progressBar.className = 'progress-bar bg-success';
        btnTerminer.disabled = false;
    } else if (Math.abs(ecart) < 0.01) {
        ecartEl.className = 'badge badge-warning';
        ecartEl.textContent = `Reste : ${formatMontant(resteADispatcher)}`;
        const pct = montantLigne > 0 ? (totalDebit / montantLigne) * 100 : 0;
        progressBar.style.width = `${Math.min(100, pct)}%`;
        progressBar.className = 'progress-bar bg-warning';
        btnTerminer.disabled = true;
    } else {
        ecartEl.className = 'badge badge-danger';
        ecartEl.textContent = `Écart : ${formatMontant(Math.abs(ecart))}`;
        progressBar.style.width = '50%';
        progressBar.className = 'progress-bar bg-danger';
        btnTerminer.disabled = true;
    }
}

// ============ TERMINER LIGNE ============
async function terminerLigne() {
    if (!state.ligneSelectionnee) return;

    const montantLigne = parseFloat(state.ligneSelectionnee.montant) || 0;
    const totalDebit = state.mouvements
        .filter(m => m.sens === 'debit')
        .reduce((s, m) => s + (parseFloat(m.montant) || 0), 0);
    const totalCredit = state.mouvements
        .filter(m => m.sens === 'credit')
        .reduce((s, m) => s + (parseFloat(m.montant) || 0), 0);

    if (Math.abs(totalDebit - montantLigne) > 0.01 || Math.abs(totalCredit - montantLigne) > 0.01) {
        showToast('Impossible de terminer : la ligne n\'est pas équilibrée.', 'error');
        return;
    }

    const btn = document.getElementById('btn-terminer-ligne');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validation...';

    try {
        await Promise.all(
            state.mouvements.map(m => {
                const mvtId = extractId(m['@id']);
                return mouvementService.update(mvtId, { valide: true });
            })
        );

        const ligneId = extractId(state.ligneSelectionnee['@id']);
        await ligneOperationService.update(ligneId, { valide: true });

        state.ligneSelectionnee.valide = true;
        state.mouvements.forEach(m => { m.valide = true; });

        const indexCourant = state.lignes.findIndex(
            l => l['@id'] === state.ligneSelectionnee['@id']
        );
        const ligneSuivante = state.lignes[indexCourant + 1] || null;

        afficherModalLigneSuivante(ligneSuivante);
        showToast('Ligne validée avec succès.', 'success');

        await chargerPageCourante();
    } catch (error) {
        console.error('❌ Erreur validation :', error);
        showToast('Erreur : ' + error.message, 'error');
        btn.disabled = false;
    } finally {
        btn.innerHTML = '<i class="fas fa-check-double"></i> Terminer le traitement de cette ligne';
    }
}

// ============ MODAL LIGNE SUIVANTE ============
function afficherModalLigneSuivante(ligneSuivante) {
    remplirRecapLigneValidee();

    const cardEl = document.getElementById('card-ligne-suivante');
    const btnPasserEl = document.getElementById('btn-passer-suivante');
    const texteEl = document.getElementById('texte-suivante');

    if (ligneSuivante && !ligneSuivante.valide) {
        cardEl.style.display = 'block';
        btnPasserEl.style.display = 'inline-block';
        texteEl.textContent = 'Voulez-vous passer à la ligne suivante ?';

        document.getElementById('suivante-designation').textContent = ligneSuivante.designation || '-';
        document.getElementById('suivante-numero').textContent = ligneSuivante.piece?.numero || '-';
        document.getElementById('suivante-date').textContent = formatDate(ligneSuivante.piece?.datePiece);
        document.getElementById('suivante-journal').textContent = ligneSuivante.typeJournal?.nom || '-';
        document.getElementById('suivante-montant').textContent = formatMontant(ligneSuivante.montant);
        state.ligneSuivante = ligneSuivante;
    } else {
        cardEl.style.display = 'none';
        btnPasserEl.style.display = 'none';
        texteEl.textContent = ligneSuivante
            ? 'Toutes les lignes de cette page sont traitées.'
            : 'Vous avez traité la dernière ligne de cette page.';
        state.ligneSuivante = null;
    }

    $('#modal-ligne-suivante').modal('show');
}

function remplirRecapLigneValidee() {
    const ligne = state.ligneSelectionnee;
    if (!ligne) return;

    document.getElementById('recap-designation').textContent = ligne.designation || '-';
    document.getElementById('recap-montant-valide').textContent = formatMontant(ligne.montant);

    const tbody = document.getElementById('recap-mouvements-body');

    if (state.mouvements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-2">Aucun mouvement.</td></tr>';
        return;
    }

    const sorted = [...state.mouvements].sort((a, b) => {
        if (a.sens === b.sens) return 0;
        return a.sens === 'debit' ? -1 : 1;
    });

    tbody.innerHTML = sorted.map(m => {
        const estDebit = m.sens === 'debit';
        return `
            <tr>
                <td class="text-danger text-right">${estDebit ? formatMontant(m.montant) : '-'}</td>
                <td class="text-success text-right">${!estDebit ? formatMontant(m.montant) : '-'}</td>
                <td><small><strong>${m.compte?.numero || '-'}</strong> ${m.compte?.libelle || ''}</small></td>
            </tr>
        `;
    }).join('');

    const totalDebit = state.mouvements
        .filter(m => m.sens === 'debit')
        .reduce((s, m) => s + (parseFloat(m.montant) || 0), 0);
    const totalCredit = state.mouvements
        .filter(m => m.sens === 'credit')
        .reduce((s, m) => s + (parseFloat(m.montant) || 0), 0);

    document.getElementById('recap-total-debit-modal').textContent = formatMontant(totalDebit);
    document.getElementById('recap-total-credit-modal').textContent = formatMontant(totalCredit);

    const badge = document.getElementById('recap-badge-equilibre');
    const montantLigne = parseFloat(ligne.montant) || 0;

    if (Math.abs(totalDebit - totalCredit) < 0.01 && Math.abs(totalDebit - montantLigne) < 0.01) {
        badge.className = 'badge badge-success';
        badge.innerHTML = '<i class="fas fa-check"></i> Équilibré';
    } else {
        badge.className = 'badge badge-warning';
        badge.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Vérifier';
    }
}

function passerSuivante() {
    $('#modal-ligne-suivante').modal('hide');
    if (state.ligneSuivante) {
        const ligneId = extractId(state.ligneSuivante['@id']);
        selectionnerLigne(ligneId, state.ligneSuivante['@id']);
    }
}

function resterSurListe() {
    $('#modal-ligne-suivante').modal('hide');
    state.ligneSelectionnee = null;
    state.mouvements = [];
    state.ligneSuivante = null;
    document.getElementById('zone-dispatching').style.display = 'none';
    document.getElementById('etat-vide').style.display = 'block';
}

// ============ CRÉATION COMPTE ============
async function ouvrirModalCreateCompte() {
    const sens = document.querySelector('input[name="mouvement-sens"]:checked').value;
    document.getElementById('create-compte-sens').value = sens;
    document.getElementById('new-compte-numero').value = '';
    document.getElementById('new-compte-libelle').value = '';
    document.getElementById('new-compte-classe').value = '';

    document.querySelectorAll('#modal-create-compte .is-invalid').forEach(el => el.classList.remove('is-invalid'));
    document.querySelectorAll('#modal-create-compte .invalid-feedback').forEach(el => el.textContent = '');

    await chargerClasses();
    $('#modal-create-compte').modal('show');
}

async function chargerClasses() {
    const select = document.getElementById('new-compte-classe');
    if (select.options.length > 1) return;

    try {
        const data = await compteComptaService.listClasses();
        const classes = data.member || [];
        select.innerHTML = '<option value="">-- Choisir une classe --</option>';
        classes.forEach(classe => {
            const opt = document.createElement('option');
            opt.value = classe['@id'];
            opt.textContent = `${classe.numero} - ${classe.libelle}`;
            select.appendChild(opt);
        });
    } catch (error) {
        console.error('Erreur chargement classes :', error);
    }
}

async function creerCompte() {
    const sens = document.getElementById('create-compte-sens').value;
    const numero = document.getElementById('new-compte-numero').value.trim();
    const libelle = document.getElementById('new-compte-libelle').value.trim();
    const classeIri = document.getElementById('new-compte-classe').value;

    let hasError = false;
    if (!numero) { showFieldError('#new-compte-numero', 'Obligatoire.'); hasError = true; }
    if (!libelle) { showFieldError('#new-compte-libelle', 'Obligatoire.'); hasError = true; }
    if (!classeIri) { showFieldError('#new-compte-classe', 'Obligatoire.'); hasError = true; }
    if (hasError) return;

    try {
        const classes = await compteComptaService.listClasses();
        const classeData = classes.member?.find(c => c['@id'] === classeIri);

        const payload = {
            numero: numero,
            libelle: libelle,
            natureCompte: classeData?.nature || null,
            classeCompta: classeIri,
            estActif: true,
        };

        const newCompte = await compteComptaService.create(payload);
        state.comptes.push(newCompte);

        // Ajouter au select
        const select = document.getElementById('select-compte');
        const opt = document.createElement('option');
        opt.value = newCompte['@id'];
        opt.textContent = `${newCompte.numero} - ${newCompte.libelle}`;
        opt.dataset.numero = newCompte.numero;
        opt.dataset.libelle = newCompte.libelle;
        select.appendChild(opt);

        // Sélectionner
        $(select).val(newCompte['@id']).trigger('change');

        // Sélectionner le sens correspondant
        document.getElementById(sens === 'debit' ? 'sens-debit' : 'sens-credit').checked = true;
        document.querySelectorAll('input[name="mouvement-sens"]').forEach(r => {
            r.closest('label').classList.toggle('active', r.checked);
        });

        $('#modal-create-compte').modal('hide');
        showToast('Compte créé.', 'success');
        verifierFormulaireSimple();
    } catch (error) {
        console.error('Erreur création compte :', error);
        if (error.violations) {
            const fieldMap = {
                numero: '#new-compte-numero',
                libelle: '#new-compte-libelle',
                classeCompta: '#new-compte-classe',
            };
            error.violations.forEach(v => {
                const fieldId = fieldMap[v.propertyPath];
                if (fieldId) showFieldError(fieldId, v.message);
            });
        } else {
            showToast('Erreur : ' + error.message, 'error');
        }
    }
}

// ============ UTILS ============
function extractId(iri) {
    if (!iri) return null;
    const m = iri.match(/(\d+)$/);
    return m ? m[1] : null;
}

function truncate(str, max) {
    if (!str) return '';
    return str.length > max ? str.substring(0, max) + '…' : str;
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('fr-FR');
}

function updateBadgeCount() {
    const badge = document.getElementById('badge-nb-lignes-gauche');
    badge.textContent = state.totalItems;
    badge.className = 'badge badge-secondary ml-1';
}

function updatePagination() {
    document.getElementById('pagination-info').textContent =
        `Page ${state.page} / ${state.totalPages} — ${state.totalItems} ligne(s)`;
    document.getElementById('btn-prev-page').disabled = state.page <= 1;
    document.getElementById('btn-next-page').disabled = state.page >= state.totalPages;
}

async function changerPage(delta) {
    const nouvellePage = state.page + delta;
    if (nouvellePage < 1 || nouvellePage > state.totalPages) return;
    state.page = nouvellePage;
    await chargerPageCourante();
    document.querySelector('#table-lignes-body')?.parentElement?.scrollTo?.({ top: 0, behavior: 'smooth' });
}