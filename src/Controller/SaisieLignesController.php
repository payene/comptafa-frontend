<?php
// src/Controller/SaisieLignesController.php

namespace App\Controller;

use App\Service\ApiClient;
use App\Service\PieceService;
use App\Service\LigneOperationService;
use App\Service\JournalService;
use App\Service\TypeOperationService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class SaisieLignesController extends AbstractController
{
    public function __construct(
        private ApiClient $apiClient,
        private PieceService $pieceService,
        private LigneOperationService $ligneService,
        private JournalService $journalService,
        private TypeOperationService $typeOperationService,
    ) {}

    #[Route('/pieces/{id}/saisie', name: 'app_saisie_lignes', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function saisie(int $id, Request $request): Response
    {
       

        // 1. Charger la pièce
        try {
            $piece = $this->pieceService->getOne($id);
        } catch (\Exception $e) {
            $this->addFlash('error', 'Pièce introuvable : ' . $e->getMessage());
            return $this->redirectToRoute('app_pieces_list');
        }

        // ✅ Extraire l'ID numérique depuis l'IRI (@id = /api/pieces/1)
        $pieceId = null;
        if (isset($piece['@id']) && preg_match('#/pieces/(\d+)$#', $piece['@id'], $m)) {
            $pieceId = (int) $m[1];
        }
        
        // 2. Charger les lignes d'opération existantes
        $lignes = $this->ligneService->listByPiece($id);

        // 3. Charger les journaux actifs et les types d'opération actifs
        $journaux = $this->journalService->listActifs();
        $typesOperations = $this->typeOperationService->listActifs();

        // 4. Pièce suivante (passée en query string)
        $nextPieceId = $request->query->get('next');
        $nextPieceId = $nextPieceId !== null && is_numeric($nextPieceId)
            ? (int) $nextPieceId
            : null;

        // 5. Devise (récupérée depuis la session ou valeur par défaut)
        $devise = $request->getSession()->get('devise', 'XOF');

        return $this->render('piece/saisie_lignes.html.twig', [
            'piece' => $piece,
            'pieceId' => $pieceId, 
            'lignes' => $lignes['member'] ?? [],
            'journaux' => $journaux['member'] ?? [],
            'typesOperations' => $typesOperations['member'] ?? [],
            'nextPieceId' => $nextPieceId,
            'devise' => $devise,
            'apiBaseUrl' => $this->getParameter('api_base_url'),
        ]);
    }
}