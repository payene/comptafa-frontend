<?php
// src/Service/ExerciceService.php

namespace App\Service;

use App\Dto\ExerciceDto;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class ExerciceService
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

    /**
     * @return ExerciceDto[]
     */
    public function findAll(): array
    {
        $token = $this->getToken();

        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/exercices', [
            'headers' => ['Authorization' => 'Bearer ' . $token],
        ]);

        $data = $response->toArray()['member'] ?? [];

        return array_map(fn(array $item) => ExerciceDto::fromArray($item), $data);
    }

    public function findOne(int $id): ?ExerciceDto
    {
        $token = $this->getToken();

        try {
            $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/exercices/' . $id, [
                'headers' => ['Authorization' => 'Bearer ' . $token],
            ]);

            return ExerciceDto::fromArray($response->toArray());
        } catch (\Exception $e) {
            return null;
        }
    }

    public function findActif(): ?array
    {
        $token = $this->getToken();
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/exercices', [
            'headers' => ['Authorization' => 'Bearer ' . $token],
            'query' => ['estActif' => 1],
        ]);

        $data = $response->toArray();
        $member = $data['member'] ?? [];

        return $member[0] ?? null;
    }
}