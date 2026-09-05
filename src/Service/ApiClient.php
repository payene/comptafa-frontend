<?php
// // src/Service/ApiClient.php

// namespace App\Service;

// use Symfony\Contracts\HttpClient\HttpClientInterface;
// use Symfony\Component\HttpFoundation\Session\SessionInterface;

// class ApiClient
// {
//     private string $apiBaseUrl;

//     public function __construct(
//         private HttpClientInterface $httpClient,
//         private SessionInterface $session,
//         string $apiBaseUrl
//     ) {
//         $this->apiBaseUrl = rtrim($apiBaseUrl, '/');
//     }

//     public function login(string $email, string $password): array
//     {
//         $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/auth/login', [
//             'json' => [
//                 'email' => $email,
//                 'password' => $password
//             ]
//         ]);

//         return $response->toArray();
//     }

//     public function getToken(): ?string
//     {
//         return $this->session->get('jwt_token');
//     }

//     public function setToken(string $token): void
//     {
//         $this->session->set('jwt_token', $token);
//         $this->session->set('authenticated', true);
//     }

//     public function isAuthenticated(): bool
//     {
//         return $this->session->get('authenticated', false) && $this->getToken() !== null;
//     }

//     public function logout(): void
//     {
//         $this->session->clear();
//     }
// }





// src/Service/ApiClient.php

namespace App\Service;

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

    public function login(string $email, string $password): array
    {
        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/auth/login', [
            'json' => [
                'email' => $email,
                'password' => $password
            ]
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
}