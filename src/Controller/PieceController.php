<?php
// src/Controller/PieceController.php

namespace App\Controller;

use App\Service\ApiClient;
use App\Service\PieceService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class PieceController extends AbstractController
{
    #[Route('/pieces', name: 'app_pieces_list')]
    public function list(Request $request, ApiClient $apiClient, PieceService $pieceService): Response
    {
        if (!$apiClient->isAuthenticated()) {
            return $this->redirectToRoute('app_login');
        }

        $filters = $request->query->all();
        // dump($pieceService); die();
        $pieces = $pieceService->getPieces($filters);

        // return $this->render('piece/index.html.twig', [
        //     'pieces' => $pieces,
        //     'filters' => $filters,
        // ]);
        // src/Controller/PieceController.php

        return $this->render('piece/index.html.twig', [
            'pieces' => $pieces,
            'filters' => $filters,
            'apiClient' => $apiClient, // Permet d'accéder au token dans le template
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