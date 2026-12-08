<?php
// src/Controller/AuthController.php

namespace App\Controller;

use App\Service\ApiClient;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class AuthController extends AbstractController
{
    #[Route('/login', name: 'app_login')]
    public function login(Request $request, ApiClient $apiClient): Response
    {
        if ($apiClient->isAuthenticated()) {
            return $this->redirectToRoute('app_dashboard');
        }

        $error = null;

        if ($request->isMethod('POST')) {
            $email = $request->request->get('email');
            $password = $request->request->get('password');

            try {
                $result = $apiClient->login($email, $password);
                $apiClient->setToken($result['token']);
                return $this->redirectToRoute('app_dashboard');
            } catch (\Exception $e) {
                $error = 'Identifiants incorrects. Veuillez réessayer.';
            }
        }

        return $this->render('auth/login.html.twig', [
            'error' => $error
        ]);
    }

    #[Route('/logout', name: 'app_logout')]
    public function logout(ApiClient $apiClient): Response
    {
        $apiClient->logout();
        return $this->redirectToRoute('app_login');
    }

    #[Route('/dashboard', name: 'app_dashboard')]
    public function dashboard(): Response
    {
        return $this->render('dashboard/index.html.twig');
    }

    #[Route('/api/test', name: 'app_test')]
    public function apitest(): Response
    {
        return $this->render('test_api.html.twig');
    }

    #[Route('/api/services/test', name: 'app_test_services')]
    public function apitestservices(): Response
    {
        return $this->render('test_services.html.twig');
    }
}