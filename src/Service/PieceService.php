<?php
namespace App\Service;

use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class PieceService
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

    private function getToken(): ?string
    {
        $session = $this->requestStack->getSession();
        return $session->get('jwt_token');
    }

    public function findAll(): array
    {
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/pieces', [
            'headers' => ['Authorization' => 'Bearer ' . $this->getToken()]
        ]);
        return $response->toArray()['member'] ?? [];
    }

    private function getHeaders(): array
    {
        return [
            'Authorization' => 'Bearer ' . $this->requestStack->getSession()->get('jwt_token'),
            'Content-Type' => 'application/ld+json',
            'Accept' => 'application/ld+json',
        ];
    }


    public function getPieces(array $filters = []): array
    {
        $url = $this->apiBaseUrl . '/pieces?' . http_build_query($filters);
        $response = $this->httpClient->request('GET', $url, [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }

    public function getPiece(int $id): array
    {
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/pieces/' . $id, [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }

    public function createPiece(array $data): array
    {
        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/pieces', [
            'headers' => $this->getHeaders(),
            'json' => $data,
        ]);

        return $response->toArray();
    }

    public function updatePiece(int $id, array $data): array
    {
        $response = $this->httpClient->request('PATCH', $this->apiBaseUrl . '/pieces/' . $id, [
            'headers' => $this->getHeaders(),
            'json' => $data,
        ]);

        return $response->toArray();
    }

    public function softDeletePiece(int $id): array
    {
        $response = $this->httpClient->request('PATCH', $this->apiBaseUrl . '/pieces/' . $id . '/soft-delete', [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }
}











/*
namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpFoundation\Session\SessionInterface;
use Symfony\Component\HttpFoundation\RequestStack;


class PieceService
{
    private string $apiBaseUrl;

    // public function __construct(
    //     private HttpClientInterface $httpClient,
    //     private SessionInterface $session,
    //     string $apiBaseUrl
    // ) {
    //     $this->apiBaseUrl = rtrim($apiBaseUrl, '/');
    // }

    public function __construct(
        RequestStack $requestStack,
        HttpClientInterface $httpClient,
        string $apiUrl
    ) {
        $this->session = $requestStack->getSession();
        $this->httpClient = $httpClient;
        $this->apiBaseUrl = $apiUrl;
        // die('(');
    }

    private function getHeaders(): array
    {
        return [
            'Authorization' => 'Bearer ' . $this->session->get('jwt_token'),
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ];
    }


    public function getPieces(array $filters = []): array
    {
        $url = $this->apiBaseUrl . '/pieces?' . http_build_query($filters);
        $response = $this->httpClient->request('GET', $url, [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }

    public function getPiece(int $id): array
    {
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/pieces/' . $id, [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }

    public function createPiece(array $data): array
    {
        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/pieces', [
            'headers' => $this->getHeaders(),
            'json' => $data,
        ]);

        return $response->toArray();
    }

    public function updatePiece(int $id, array $data): array
    {
        $response = $this->httpClient->request('PATCH', $this->apiBaseUrl . '/pieces/' . $id, [
            'headers' => $this->getHeaders(),
            'json' => $data,
        ]);

        return $response->toArray();
    }

    public function softDeletePiece(int $id): array
    {
        $response = $this->httpClient->request('PATCH', $this->apiBaseUrl . '/pieces/' . $id . '/soft-delete', [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }
}
*/