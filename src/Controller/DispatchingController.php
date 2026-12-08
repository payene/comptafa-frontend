<?php
// src/Controller/DispatchingController.php

namespace App\Controller;

use App\Service\ApiClient;
use App\Service\JournalService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Request;


class DispatchingController extends AbstractController
{
    public function __construct(
        private ApiClient $apiClient,
        private JournalService $journalService,
    ) {}

    #[Route('/dispatching', name: 'app_dispatching', methods: ['GET'])]
    public function index(Request $request): Response
    {
        $journaux = $this->journalService->listActifs();
        $devise = $request->getSession()->get('devise', 'XOF');

        return $this->render('dispatching/index.html.twig', [
            'journaux' => $journaux['member'] ?? [],
            'devise' => $devise,
            'apiBaseUrl' => $this->getParameter('api_base_url'),
        ]);
    }
}