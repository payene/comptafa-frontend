<?php
// src/Controller/PieceController.php

namespace App\Controller;

use App\Service\ApiClient;
use App\Service\PieceService;
use App\Service\ExerciceService;
use App\Service\JournalService;
use App\Service\TypeOperationService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class PieceController extends AbstractController
{

    #[Route('/pieces', name: 'app_pieces_list')]
    public function list(Request $request, ApiClient $apiClient, PieceService $pieceService, ExerciceService $exerciceService): Response
    {   
        $exercices = $exerciceService->findAll();
        // 1. Récupération des filtres depuis l'URL
        $dateDebut = $request->query->get('dateDebut');
        $dateFin = $request->query->get('dateFin');
        $numero = $request->query->get('numero');
        $exerciceId = $request->query->get('exercice');


        // ✅ Détecter si une recherche a été lancée
        $hasSearch = $request->query->has('search') || $dateDebut || $dateFin || $numero || $exerciceId;

        $pieces = [];
        $filters = [];
        if ($hasSearch) {
            $filters = [];

            if ($dateDebut) {
                $filters['datePiece']['after'] = $dateDebut;
            }
            if ($dateFin) {
                $filters['datePiece']['before'] = $dateFin;
            }
            if ($numero) {
                $filters['numero'] = $numero;
            }
            if ($exerciceId) {
                if (preg_match('#(\d+)$#', (string) $exerciceId, $m)) {
                    $filters['exercice'] = $m[1];
                }
            }

            // $pieces = $pieceService->getPieces($filters);
        }
        else {
            // ✅ Affichage par défaut : mes dernières pièces en attente
            $userIri = $apiClient->getCurrentUserIri(); // À ajouter
            // if ($userIri) {
            //     $filters['createdBy'] = $userIri;
            // }

            if ($userIri && preg_match('#(\d+)$#', $userIri, $m)) {
                $filters['createdBy'] = $m[1];  // ✅ "1" au lieu de "/api/users/1"
            }
            $filters['valide'] = false;
            $filters['order'] = 'desc'; // Tri par dateSaisie DESC
        }


        
        
        $pieces = $pieceService->getPieces($filters);

        // ✅ Calculer la pièce suivante pour chaque pièce
        $piecesAvecNext = [];
        foreach ($pieces as $i => $piece) {
            $numericId = null;
            if ($piece->id && preg_match('#/pieces/(\d+)$#', $piece->id, $m)) {
                $numericId = (int) $m[1];
            }

            $nextNumericId = null;
            if (isset($pieces[$i + 1]) && $pieces[$i + 1]->id && preg_match('#/pieces/(\d+)$#', $pieces[$i + 1]->id, $m)) {
                $nextNumericId = (int) $m[1];
            }

            $piecesAvecNext[] = [
                'piece' => $piece,
                'id' => $numericId,
                'next' => $nextNumericId,
            ];
        }
        

        return $this->render('piece/index.html.twig', [
            'pieces' => $piecesAvecNext,
            'filters' => $filters,
            'exercices' => $exercices,
            'apiClient' => $apiClient, // Permet d'accéder au token dans le template
            'hasSearch' => $hasSearch,
        ]);
    }

    #[Route('/numerisation', name: 'app_pieces_numerisation')]
    public function numerisation(Request $request, ApiClient $apiClient, PieceService $pieceService): Response
    {


        return $this->render('piece/numerisation.html.twig', [
            
        ]);
    }
    // #[Route('/new', name: 'app_piece_new', methods: ['GET', 'POST'])]
    // public function new(Request $request): Response
    // {
    //     $form = $this->createForm(PieceType::class);
    //     $form->handleRequest($request);

    //     if ($form->isSubmitted() && $form->isValid()) {
    //         $data = $form->getData();
    //         $this->pieceService->create($data);
    //         return $this->redirectToRoute('app_piece_index');
    //     }

    //     return $this->render('piece/new.html.twig', ['form' => $form]);
    // }
}