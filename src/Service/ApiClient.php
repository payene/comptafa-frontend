<?php
// src/Service/ApiClient.php

namespace App\Service;

use App\Exception\TokenExpiredException;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Session\SessionInterface;

class ApiClient
{
    private SessionInterface $session;
    private string $apiBaseUrl;

    public function __construct(
        private HttpClientInterface $httpClient,
        RequestStack $requestStack,
        string $apiBaseUrl
    ) {
        $this->session = $requestStack->getSession();
        $this->apiBaseUrl = rtrim($apiBaseUrl, '/');
    }

    // ============ AUTH ============

    public function login(string $email, string $password): array
    {
        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/api/auth/login', [
            'json' => ['email' => $email, 'password' => $password]
        ]);
        return $response->toArray();
    }

    public function setToken(string $token): void
    {
        $this->session->set('jwt_token', $token);
        $this->session->set('authenticated', true);
    }

    public function getToken(): ?string
    {
        return $this->session->get('jwt_token');
    }

    public function isAuthenticated(): bool
    {
        return $this->session->get('authenticated', false) && $this->getToken() !== null;
    }

    public function logout(): void
    {
        $this->session->clear();
    }

    // ============ REQUÊTES GÉNÉRIQUES (avec gestion 401) ============

    public function get(string $endpoint, array $options = []): array
    {
        return $this->request('GET', $endpoint, $options);
    }

    public function post(string $endpoint, array $options = []): array
    {
        return $this->request('POST', $endpoint, $options);
    }

    public function patch(string $endpoint, array $options = []): array
    {
        return $this->request('PATCH', $endpoint, $options);
    }

    public function put(string $endpoint, array $options = []): array
    {
        return $this->request('PUT', $endpoint, $options);
    }

    public function delete(string $endpoint, array $options = []): array
    {
        return $this->request('DELETE', $endpoint, $options);
    }

    private function request(string $method, string $endpoint, array $options = []): array
    {
        $token = $this->getToken();
        if (!$token) {
            throw new TokenExpiredException('Aucun token en session');
        }

        $options['headers'] = array_merge(
            $options['headers'] ?? [],
            ['Authorization' => 'Bearer ' . $token]
        );

        try {
            $response = $this->httpClient->request($method, $this->apiBaseUrl . $endpoint, $options);

            // ✅ Détection 401 → exception dédiée
            if ($response->getStatusCode() === 401) {
                $this->logout();
                throw new TokenExpiredException('Token JWT expiré ou invalide');
            }

            // ✅ Gérer les 204 (No Content) qui n'ont pas de corps
            if ($response->getStatusCode() === 204) {
                return [];
            }

            return $response->toArray();
        } catch (TokenExpiredException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new \RuntimeException('Erreur API : ' . $e->getMessage(), 0, $e);
        }
    }

    // ============ UTILISATEUR CONNECTÉ ============

    public function getCurrentUserIri(): ?string
    {
        try {
            $data = $this->get('/me');
            return $data['@id'] ?? null;
        } catch (TokenExpiredException $e) {
            throw $e;  // ⚠️ On propage l'exception pour rediriger vers login
        } catch (\Exception $e) {
            return null;
        }
    }
}