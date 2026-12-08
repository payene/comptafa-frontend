<?php
namespace App\Service;

use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use App\Dto\PieceDto;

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

    public function create(PieceDto $pieceDto): array
    {
        $token = $this->getToken();

        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/api/pieces', [
            'headers' => [
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/ld+json',
            ],
            'json' => $pieceDto->toArray(),
        ]);

        return $response->toArray();
    }

    private function getToken(): ?string
    {
        $session = $this->requestStack->getSession();
        return $session->get('jwt_token');
    }


    private function getHeaders(): array
    {
        return [
            'Authorization' => 'Bearer ' . $this->requestStack->getSession()->get('jwt_token'),
            'Content-Type' => 'application/ld+json',
            'Accept' => 'application/ld+json',
        ];
    }

    /**
     * @return PieceDto[]
     */
    public function findAll(): array
    {
        $token = $this->getToken();
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/pieces', [
            'headers' => ['Authorization' => 'Bearer ' . $token]
        ]);

        $data = $response->toArray()['member'] ?? [];
        return array_map(fn(array $item) => PieceDto::fromArray($item), $data);
    }

    

    public function getPieces(array $filters = []): array
    {
        // Debug : afficher les filtres
        // error_log('Filtres : ' . json_encode($filters));

        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/pieces', [
            'headers' => $this->getHeaders(),
            'query' => $filters,
        ]);

        // Debug : afficher l'URL finale
        // error_log('URL : ' . $response->getInfo('url'));

        $data = $response->toArray()['member'] ?? [];
        return array_map(fn(array $item) => PieceDto::fromArray($item), $data);
    }



    public function getPiece(int $id): array
    {
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/pieces/' . $id, [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }

    public function createPiece(array $data): array
    {
        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/api/pieces', [
            'headers' => $this->getHeaders(),
            'json' => $data,
        ]);

        return $response->toArray();
    }

    public function updatePiece(int $id, array $data): array
    {
        $response = $this->httpClient->request('PATCH', $this->apiBaseUrl . '/api/pieces/' . $id, [
            'headers' => $this->getHeaders(),
            'json' => $data,
        ]);

        return $response->toArray();
    }

    public function softDeletePiece(int $id): array
    {
        $response = $this->httpClient->request('PATCH', $this->apiBaseUrl . '/api/pieces/' . $id . '/soft-delete', [
            'headers' => $this->getHeaders(),
        ]);

        return $response->toArray();
    }

    // src/Service/PieceService.php

    public function getOne(int $id): array
    {
        $token = $this->getToken();
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/pieces/' . $id, [
            'headers' => ['Authorization' => 'Bearer ' . $token],
        ]);
        return $response->toArray();
    }
}




