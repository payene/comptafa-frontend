// assets/js/utils/modal.js

/**
 * Affiche une modale Bootstrap 4 (AdminLTE)
 */
export function showModal(id) {
    $(`#${id}`).modal('show');
}

/**
 * Ferme une modale Bootstrap 4
 */
export function hideModal(id) {
    $(`#${id}`).modal('hide');
}

/**
 * Affiche un toast de notification (succès, erreur, info)
 */
export function showToast(message, type = 'success') {
    // Utilise le système de toast d'AdminLTE
    const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';
    const color = type === 'error' ? 'danger' : type;

    if (typeof toastr !== 'undefined') {
        // Si toastr est disponible
        toastr[type === 'error' ? 'error' : type](message);
    } else {
        // Fallback : utiliser un alert temporaire
        const alert = $(`
            <div class="alert alert-${color} alert-dismissible fade show"
                 style="position: fixed; top: 70px; right: 20px; z-index: 9999; min-width: 300px;">
                <i class="fas ${icon}"></i> ${message}
                <button type="button" class="close" data-dismiss="alert">&times;</button>
            </div>
        `);
        $('body').append(alert);
        setTimeout(() => alert.fadeOut(500, () => alert.remove()), 5000);
    }
}

/**
 * Affiche une erreur de validation sous un champ
 */
export function showFieldError(inputSelector, message) {
    const input = $(inputSelector);
    input.addClass('is-invalid');
    input.siblings('.invalid-feedback').remove();
    input.after(`<div class="invalid-feedback d-block">${message}</div>`);
}

/**
 * Efface toutes les erreurs de validation d'un formulaire
 */
export function clearFieldErrors(formSelector) {
    const form = $(formSelector);
    form.find('.is-invalid').removeClass('is-invalid');
    form.find('.invalid-feedback').remove();
}