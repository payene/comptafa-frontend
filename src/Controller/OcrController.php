<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use App\Service\PieceService;
use App\Service\JournalService;
use App\Service\TypeOperationService;
use App\Service\ApiClient;

class OcrController extends AbstractController
{
    
    public function __construct(
        private ApiClient $apiClient,
        private JournalService $journalService,
        private TypeOperationService $typeOperationService,
        private PieceService $pieceService,
    ) {}


    #[Route('/pieces/extraction/{id}', name: 'app_piece_extraction', methods: ['GET'])]
    public function index(int $id, Request $request): Response
    {
        $pieceId = null;
        try {
            // On récupère juste la pièce (pour le numéro et le montant total à afficher dans l'en-tête)
            $piece = $this->pieceService->getOne($id);
            if (isset($piece['@id']) && preg_match('#/pieces/(\d+)$#', $piece['@id'], $m)) {
                $pieceId = (int) $m[1];
            }

            // 2. Récupérer les journaux et types d'opérations
            $journaux = $this->journalService->listActifs();
            $typesOperations = $this->typeOperationService->listActifs();
        } catch (\Exception $e) {
            $this->addFlash('error', 'Impossible de charger la pièce : ' . $e->getMessage());
            return $this->redirectToRoute('app_pieces_list');
        }

        return $this->render('piece/extraction.html.twig', [
            'piece' => $piece,
            'pieceId' => $pieceId,
            'journaux' => $journaux['member'] ?? [],
            'typesOperations' => $typesOperations['member'] ?? [],
        ]);
    }
}