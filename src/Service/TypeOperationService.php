<?php
// src/Service/TypeOperationService.php

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpFoundation\RequestStack;

class TypeOperationService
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


    public function listActifs(): array
    {
        $token = $this->getToken();
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/type_operations', [
            'headers' => ['Authorization' => 'Bearer ' . $token],
            'query' => ['estActif' => 1],
        ]);
        return $response->toArray();
    }

    private function getToken(): ?string
    {
        $session = $this->requestStack->getSession();
        return $session->get('jwt_token');
    }
}