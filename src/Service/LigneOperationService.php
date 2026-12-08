<?php
// src/Service/LigneOperationService.php

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpFoundation\RequestStack;

class LigneOperationService
{
    
    private HttpClientInterface $httpClient;
    private RequestStack $requestStack;
    private string $apiBaseUrl;

    public function __construct(
        HttpClientInterface $httpClient,
        RequestStack $requestStack,
        string $apiBaseUrl
    ) {
        $this->httpClient = $httpClient;
        $this->requestStack = $requestStack;
        $this->apiBaseUrl = $apiBaseUrl;
    }


    public function listByPiece(int $pieceId, array $options = []): array
    {
        $token = $this->getToken();
        $query = ['piece' => $pieceId];
        if (!empty($options['includeDeleted'])) {
            $query['includeDeleted'] = $options['includeDeleted'];
        }

        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/ligne_operations', [
            'headers' => ['Authorization' => 'Bearer ' . $token],
            'query' => $query,
        ]);
        return $response->toArray();
    }

    public function listForDispatching(array $filters = []): array
    {
        $token = $this->tokenStorage->getToken();

        $query = [];
        if (!empty($filters['dateDebut'])) {
            $query['dateDebut'] = $filters['dateDebut'];  // sera envoyé comme ?dateDebut[gte]=...
        }
        if (!empty($filters['dateFin'])) {
            $query['dateFin'] = $filters['dateFin'];
        }
        if (!empty($filters['typeJournal'])) {
            $query['typeJournal'] = $filters['typeJournal'];
        }
        if (isset($filters['valide'])) {
            $query['valide'] = $filters['valide'];
        }

        // Construire manuellement les paramètres imbriqués
        $queryString = http_build_query([
            'valide' => $query['valide'] ?? null,
            'typeJournal' => $query['typeJournal'] ?? null,
            'dateDebut' => $query['dateDebut'] ?? null,
            'dateFin' => $query['dateFin'] ?? null,
        ]);

        // Convertir dateDebut et dateFin en dateDebut[gte] et dateFin[lte]
        // On le fera côté JS plutôt pour simplifier
        // Ici on peut passer les filtres tels quels et gérer côté JS

        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/ligne_operations', [
            'headers' => ['Authorization' => 'Bearer ' . $token],
            'query' => $query,
        ]);

        return $response->toArray();
    }

    private function getToken(): ?string
    {
        $session = $this->requestStack->getSession();
        return $session->get('jwt_token');
    }
}