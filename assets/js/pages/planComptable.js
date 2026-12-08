// assets/js/pages/planComptable.js

import planComptableService from '../services/planComptableService.js';

/**
 * Affiche le plan comptable dans la page
 */
export async function renderPlanComptable() {
    const container = document.getElementById('plan-comptable-container');
    if (!container) return;

    // Afficher un loader
    container.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Chargement...</span>
            </div>
            <p class="mt-2 text-muted">Chargement du plan comptable...</p>
        </div>
    `;

    try {
        // Charger les données
        await planComptableService.load();
        const classes = planComptableService.getClasses();

        if (!classes || classes.length === 0) {
            container.innerHTML = `
                <div class="alert alert-warning">
                    Aucune classe comptable trouvée.
                </div>
            `;
            return;
        }

        // Construire le HTML
        const html = buildPlanComptableHTML(classes);
        container.innerHTML = html;

        // Activer les onglets Bootstrap
        initializeTabs();

        // Activer les accordéons
        initializeAccordions();

        // Stocker les données dans une variable globale pour les modales
        window.planComptableData = classes;

    } catch (error) {
        container.innerHTML = `
            <div class="alert alert-danger">
                 Erreur lors du chargement du plan comptable. !❌<br>
                ${error.message} {{ dump(error)}} eee
            </div>
        `;
    }
}

/**
 * Construit le HTML du plan comptable
 */
function buildPlanComptableHTML(classes) {
    let tabsHtml = '';
    let contentHtml = '';

    classes.forEach((classe, index) => {
        const isActive = index === 0 ? 'active' : '';
        const classeId = `classe-${classe.numero}`;

        // Onglet
        tabsHtml += `
            <li class="nav-item" role="presentation">
                <a class="nav-link ${isActive}" 
                   id="tab-${classeId}" 
                   data-bs-toggle="pill" 
                   href="#content-${classeId}" 
                   role="tab">
                    <i class="fas fa-folder-open text-warning"></i>
                    ${classe.numero} 
                    <span class="badge bg-primary float-end">${classe.comptes.length}</span>
                </a>
            </li>
        `;

        // Contenu
        contentHtml += `
            <div class="tab-pane fade ${isActive} show" 
                 id="content-${classeId}" 
                 role="tabpanel">
                ${buildClasseContent(classe)}
            </div>
        `;
    });

    return `
        <div class="row">
            <div class="col-md-4 col-lg-3">
                <div class="card">
                    <div class="card-header">
                        <h5 class="card-title mb-0">📂 Classes</h5>
                    </div>
                    <div class="card-body p-0">
                        <ul class="nav nav-pills flex-column" id="classeTabs" role="tablist">
                            ${tabsHtml}
                        </ul>
                    </div>
                </div>
            </div>
            <div class="col-md-8 col-lg-9">
                <div class="tab-content">
                    ${contentHtml}
                </div>
            </div>
        </div>
    `;
}

/**
 * Construit le contenu d'une classe
 */
// function buildClasseContent(classe) {
//     const classeId = `classe-${classe.numero}`;
//     let comptesHtml = '';

//     if (classe.comptes.length === 0) {
//         comptesHtml = `
//             <tr>
//                 <td colspan="4" class="text-center text-muted">Aucun compte dans cette classe</td>
//             </tr>
//         `;
//     } else {
//         classe.comptes.forEach(compte => {
//             const compteId = compte.id.replace(/\//g, '-');
//             const hasChildren = compte.hasChildren && compte.sousComptes.length > 0;

//             comptesHtml += `
//                 <tr>
//                     <td>
//                         <strong>${compte.numero}</strong>
//                         ${hasChildren ? `<span class="badge bg-info">${compte.sousComptes.length}</span>` : ''}
//                     </td>
//                     <td>${compte.libelle}</td>
//                     <td>${compte.nature || '-'}</td>
//                     <td class="text-end">
//                         <button class="btn btn-success btn-sm" 
//                                 onclick="window.openModalAjoutSousCompte('${compte.id}', '${classe.id}', '${compte.nature}')" 
//                                 title="Ajouter un sous-compte">
//                             <i class="fas fa-plus"></i>
//                         </button>
//                         ${hasChildren ? `
//                             <button class="btn btn-info btn-sm toggle-sous-comptes" 
//                                     data-target="#sous-comptes-${compteId}" 
//                                     aria-expanded="false"
//                                     title="Voir les sous-comptes">
//                                 <i class="fas fa-chevron-down"></i>
//                             </button>
//                         ` : ''}
//                     </td>
//                 </tr>
//                 ${hasChildren ? `
//                     <tr>
//                         <td colspan="4" class="p-0">
//                             <div class="collapse" id="sous-comptes-${compteId}">
//                                 <table class="table table-sm table-bordered mb-0 bg-light">
//                                     <tbody>
//                                         ${compte.sousComptes.map(sc => `
//                                             <tr>
//                                                 <td style="padding-left: 30px;">
//                                                     <i class="fas fa-level-down fa-rotate-90 text-muted"></i>
//                                                     <strong>${sc.numero}</strong>
//                                                 </td>
//                                                 <td>${sc.libelle}</td>
//                                                 <td>${sc.nature || '-'}</td>
//                                                 <td class="text-end">
//                                                     <button class="btn btn-success btn-sm" onclick="window.openModalAjoutSousCompte('${compte.id}', '${classe.id}', '${compte.nature}')" title="Ajouter un sous-compte"> <i class="fas fa-plus"></i></button>
//                                                 </td>
//                                             </tr>
//                                         `).join('')}
//                                     </tbody>
//                                 </table>
//                             </div>
//                         </td>
//                     </tr>
//                 ` : ''}
//             `;
//         });
//     }

//     return `
//         <div class="d-flex justify-content-between align-items-center mb-3">
//             <h4 class="mb-0">
//                 <i class="fas fa-folder-open text-warning"></i>
//                 Classe ${classe.numero} - ${classe.libelle}
//                 <span class="badge bg-secondary">${classe.comptes.length}</span>
//             </h4>
//             <button class="btn btn-primary btn-sm" onclick="window.openModalAjoutCompte('${classe.id}')">
//                 <i class="fas fa-plus"></i> Ajouter un compte
//             </button>
//         </div>

//         <div class="card">
//             <div class="card-body p-0">
//                 <table class="table table-hover mb-0">
//                     <thead>
//                         <tr>
//                             <th style="width: 30%">Compte</th>
//                             <th style="width: 40%">Libellé</th>
//                             <th style="width: 15%">Nature</th>
//                             <th style="width: 15%" class="text-end">Actions</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         ${comptesHtml}
//                     </tbody>
//                 </table>
//             </div>
//         </div>
//     `;
// }
function buildClasseContent(classe) {
    let comptesHtml = '';

    if (classe.comptes.length === 0) {
        comptesHtml = `
            <tr>
                <td colspan="4" class="text-center text-muted">Aucun compte dans cette classe</td>
            </tr>
        `;
    } else {
        // Appel récursif pour chaque compte racine
        classe.comptes.forEach(compte => {
            comptesHtml += renderCompteTree(compte, classe.id, 0);
        });
    }

    return `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 class="mb-0">
                <i class="fas fa-folder-open text-warning"></i>
                ${classe.libelle}
                <span class="badge bg-secondary">${classe.comptes.length}</span>
            </h4>
            <button class="btn btn-primary btn-sm" onclick="window.openModalAjoutCompte('${classe.id}')">
                <i class="fas fa-plus"></i> Ajouter un compte
            </button>
        </div>

        <div class="card">
            <div class="card-body p-0">
                <table class="table table-hover mb-0">
                    <thead>
                        <tr>
                            <th style="width: 30%">Compte</th>
                            <th style="width: 40%">Libellé</th>
                            <th style="width: 15%">Nature</th>
                            <th style="width: 15%" class="text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${comptesHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/**
 * Initialise les onglets Bootstrap
 */
function initializeTabs() {
    const triggerEl = document.querySelector('#classeTabs a[data-bs-toggle="pill"]');
    if (triggerEl) {
        new bootstrap.Tab(triggerEl).show();
    }
}

/**
 * Initialise les accordéons Bootstrap
 */
function initializeAccordions() {
    document.querySelectorAll('.toggle-sous-comptes').forEach(btn => {
        btn.addEventListener('click', function() {
            const target = document.querySelector(this.dataset.target);
            if (target) {
                bootstrap.Collapse.getInstance(target)?.dispose();
                new bootstrap.Collapse(target, { toggle: true });
                this.querySelector('i').classList.toggle('fa-chevron-down');
                this.querySelector('i').classList.toggle('fa-chevron-up');
            }
        });
    });
}



/**
 * Rend un compte et ses sous-comptes récursivement avec indentation
 * @param {Object} compte - Le compte à afficher
 * @param {string} classeId - L'ID de la classe parente (pour les modales)
 * @param {number} level - Niveau de profondeur (0 = compte racine)
 * @returns {string} HTML des lignes du compte et de ses descendants
 */
function renderCompteTree(compte, classeId, level) {
    const compteId = compte.id.replace(/\//g, '-');
    const hasChildren = compte.hasChildren && compte.sousComptes.length > 0;
    // const indent = level * 30; // indentation en px
    const indent = (level + 1) * 20;
    // if (indent === 0){
    //     indent = 10;
    // }

    // Ligne du compte courant
    let html = `
        <tr>
            <td style="padding-left: ${indent}px;">
                ${level > 0 ? `<i class="fas fa-level-down fa-rotate-90 text-muted me-2"></i>` : ''}
                <strong>${compte.numero}</strong>
                ${hasChildren ? `<span class="badge bg-info">${compte.sousComptes.length}</span>` : ''}
            </td>
            <td>${compte.libelle}</td>
            <td>${compte.nature || '-'}</td>
            <td class="text-end">
                <button class="btn btn-success btn-sm" 
                        onclick="window.openModalAjoutSousCompte('${compte.id}', '${classeId}', '${compte.nature}')" 
                        title="Ajouter un sous-compte">
                    <i class="fas fa-plus"></i>
                </button>
                ${hasChildren ? `
                    <button class="btn btn-info btn-sm toggle-sous-comptes" 
                            data-target="#sous-comptes-${compteId}" 
                            aria-expanded="false"
                            title="Voir les sous-comptes">
                        <i class="fas fa-chevron-down"></i>
                    </button>
                ` : ''}
            </td>
        </tr>
    `;

    // Ligne d'accordéon pour les sous-comptes (si enfants)
    if (hasChildren) {
        let sousComptesHtml = '';
        // Appel récursif pour chaque sous-compte avec level+1
        compte.sousComptes.forEach(sc => {
            sousComptesHtml += renderCompteTree(sc, classeId, level + 1);
        });

        html += `
            <tr>
                <td colspan="4" class="p-0">
                    <div class="collapse" id="sous-comptes-${compteId}">
                        <table class="table table-sm table-bordered mb-0 bg-light">
                            <tbody>
                                ${sousComptesHtml}
                            </tbody>
                        </table>
                    </div>
                </td>
            </tr>
        `;
    }

    return html;
}