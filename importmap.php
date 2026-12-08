<?php

/**
 * Returns the importmap for this application.
 *
 * - "path" is a path inside the asset mapper system. Use the
 *     "debug:asset-map" command to see the full list of paths.
 *
 * - "entrypoint" (JavaScript only) set to true for any module that will
 *     be used as an "entrypoint" (and passed to the importmap() Twig function).
 *
 * The "importmap:require" command can be used to add new entries to this file.
 */
// return [
//     'app' => [
//         'path' => './assets/app.js',
//         'entrypoint' => true,
//     ],
// ];


// importmap.php
return [
    'app' => [
        'path' => './assets/app.js',
        'entrypoint' => true,
    ],
    'config' => [
        'path' => './assets/js/config.js',
    ],
    'apiClient' => [
        'path' => './assets/js/services/ApiClient.js',
    ],
    'pieceService' => [
        'path' => './assets/js/services/PieceService.js',
    ],
    'ligneOperationService' => [
        'path' => './assets/js/services/LigneOperationService.js',
    ],
    'journalService' => [
        'path' => './assets/js/services/JournalService.js',
    ],
    'typeOperationService' => [
        'path' => './assets/js/services/TypeOperationService.js',
    ],
    'formatUtils' => [
        'path' => './assets/js/utils/format.js',
    ],
    'modalUtils' => [
        'path' => './assets/js/utils/modal.js',
    ],
    'planComptableService' => [
        'path' => './assets/js/services/planComptableService.js',
    ],
    'planComptablePage' => [
        'path' => './assets/js/pages/planComptable.js',
    ],
    'saisieLignesPage' => [
    'path' => './assets/js/pages/saisie-lignes.js',
    ],
    'compteComptaService' => [
    'path' => './assets/js/services/CompteComptaService.js',
    ],
    'mouvementService' => [
        'path' => './assets/js/services/MouvementService.js',
    ],
    'dispatchingPage' => [
        'path' => './assets/js/pages/dispatching.js',
    ],
    'OcrService' => [
        'path' => './assets/js/services/OcrService.js',
    ],
    'extractionPage' => [
        'path' => './assets/js/pages/extraction.js',
    ]
];