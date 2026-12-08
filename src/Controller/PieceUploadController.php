<?php
// frontend/src/Controller/PieceUploadController.php

namespace App\Controller;

use App\Form\PieceUploadType;
use App\Service\UploadService;
use App\Service\PieceService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class PieceUploadController extends AbstractController
{
    public function __construct(
        private UploadService $uploadService,
        private PieceService $pieceService
    ) {}

    #[Route('/pieces/upload', name: 'app_piece_upload', methods: ['GET', 'POST'])]
    public function upload(Request $request): Response
    {
        $form = $this->createForm(PieceUploadType::class);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $fichier = $form->get('fichier')->getData();

            // 1. Uploader le fichier
            $uploadResult = $this->uploadService->uploadFichier($fichier);

            // 2. Créer la pièce avec le chemin du fichier
            $pieceData = [
                'numero' => $form->get('numero')->getData(),
                'datePiece' => $form->get('datePiece')->getData(),
                'montantTotal' => (float) $form->get('montantTotal')->getData(),
                'cheminFichier' => $uploadResult['cheminFichier'],
                'exercice' => '/api/exercices/1', // À adapter
                // 'typeJournal' => '/api/type_journals/15', // À adapter
            ];

            try {
                $this->pieceService->createPiece($pieceData);
                $this->addFlash('success', 'Pièce créée avec succès.');
            } catch (\Exception $e) {
                $this->addFlash('error', $e->getMessage());
                die($e->getMessage());
            }

            

            $this->addFlash('success', 'Pièce uploadée avec succès !');
            return $this->redirectToRoute('app_pieces_list');
        }

        return $this->render('piece/upload.html.twig', [
            'form' => $form->createView(),
        ]);
    }
}