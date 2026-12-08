/*
 * Welcome to your app's main JavaScript file!
 *
 * This file will be included onto the page via the importmap() Twig function,
 * which should already be in your base.html.twig.
 */
import './styles/app.css';

console.log('This log comes from assets/app.js - welcome to AssetMapper! 🎉');


// Exposer les fonctions pour les modales AdminLTE
window.openModalAjoutCompte = function(classeId) {
    document.getElementById('classeComptaInput').value = classeId;
    $('#modalAjoutCompte').modal('show');
};

window.openModalAjoutSousCompte = function(compteId, classeId, compteParentNature) {
    document.getElementById('compteParentInput').value = compteId;
    document.getElementById('classeSousComptaInput').value = classeId;
    document.getElementById('compteParentNatureInput').value = compteParentNature;
    $('#modalAjoutSousCompte').modal('show');
};

// window.submitAjoutCompte = function(event) {
// 	event.preventDefault();
//     const data = {
//         numero: document.getElementById('compteNumero').value,
//         libelle: document.getElementById('compteLibelle').value,
//         nature: document.getElementById('compteNature').value || null,
//         classeCompta: document.getElementById('classeComptaInput').value,
//         estActif: true
//     };

//     fetch('{{ path('app_compte_ajouter') }}', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data)
//     })
//     .then(r => r.json())
//     .then(res => {
//         if (res.success) {
//             location.reload();
//         } else {
//             alert('Erreur lors de l\'ajout');
//         }
// 	});
// };

// window.submitAjoutSousCompte = function(event) {
// 	event.preventDefault();
//     const data = {
//         numero: document.getElementById('sousCompteNumero').value,
//         libelle: document.getElementById('sousCompteLibelle').value,
//         compteParent: document.getElementById('compteParentInput').value,
//         classeCompta: document.getElementById('classeSousComptaInput').value,
//         estActif: true
//     };

//     fetch('{{ path('app_compte_ajouter') }}', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data)
//     })
//     .then(r => r.json())
//     .then(res => {
//         if (res.success) {
//             location.reload();
//         } else {
//             alert('Erreur lors de l\'ajout du sous-compte');
//         }
//     });
// };
