<?php
// frontend/src/Controller/DocumentsController.php

namespace App\Controller;

use App\Service\ApiClient;
use App\Service\ExerciceService;
use App\Service\JournalService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class DocumentsController extends AbstractController
{
    public function __construct(
        private ApiClient $apiClient,
        private ExerciceService $exerciceService,
        private JournalService $journalService,
    ) {}

    #[Route('/documents', name: 'app_documents_index', methods: ['GET'])]
    public function index(): Response
    {
        if (!$this->apiClient->isAuthenticated()) {
            return $this->redirectToRoute('app_login');
        }

        try {
            $docs = $this->apiClient->get('/api/document_generes');
        } catch (\Exception $e) {
            $docs = ['member' => []];
        }

        return $this->render('documents/index.html.twig', [
            'documents' => $docs['member'] ?? [],
        ]);
    }

    #[Route('/documents/{id}', name: 'app_documents_show', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function show(int $id): Response
    {
        if (!$this->apiClient->isAuthenticated()) {
            return $this->redirectToRoute('app_login');
        }

        try {
            $doc = $this->apiClient->get('/api/document_generes/' . $id);
        } catch (\Exception $e) {
            $this->addFlash('error', 'Document introuvable');
            return $this->redirectToRoute('app_documents_index');
        }

        if ($doc['statut'] !== 'ready') {
            $this->addFlash('info', 'Ce document est en cours de génération.');
            return $this->redirectToRoute('app_documents_index');
        }

        return $this->render('documents/show.html.twig', [
            'document' => $doc,
        ]);
    }

    #[Route('/documents/demande', name: 'app_documents_request', methods: ['POST'])]
    public function request(Request $request): Response
    {
        if (!$this->apiClient->isAuthenticated()) {
            return $this->json(['error' => 'Non authentifié'], 401);
        }

        $payload = [
            'type' => $request->request->get('type'),
            'exercice' => $request->request->get('exercice'),
            'dateDebut' => $request->request->get('dateDebut'),
            'dateFin' => $request->request->get('dateFin'),
        ];

        if ($journalIri = $request->request->get('journal')) {
            $payload['journal'] = $journalIri;
        }

        try {
            $result = $this->apiClient->post('/api/documents', ['json' => $payload]);
            return $this->json($result);
        } catch (\Exception $e) {
            return $this->json(['error' => $e->getMessage()], 500);
        }
    }

    #[Route('/documents/nouveau', name: 'app_documents_new', methods: ['GET'])]
    public function new(): Response
    {
        $exerciceActif = $this->exerciceService->findActif();
        $journaux = $this->journalService->listActifs();

        return $this->render('documents/_modal_new.html.twig', [
            'exerciceActif' => $exerciceActif,
            'journaux' => $journaux['member'] ?? [],
        ]);
    }
}