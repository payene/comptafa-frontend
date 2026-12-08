<?php
// frontend/src/Service/UploadService.php

namespace App\Service;

use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpFoundation\RequestStack;

class UploadService
{
    private HttpClientInterface $httpClient;
    private RequestStack $requestStack;   // ou TokenStorage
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

    public function uploadFichier(UploadedFile $fichier): array
    {
        $token = $this->getToken();

        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/api/upload', [
            'headers' => [
                'Authorization' => 'Bearer ' . $token,
            ],
            'body' => [
                'file' => fopen($fichier->getPathname(), 'r'),
            ],
        ]);

        return $response->toArray();
    }

    private function getToken(): ?string
    {
        $session = $this->requestStack->getSession();
        return $session->get('jwt_token');
    }
}