<?php
// src/Security/AuthenticationEntryPoint.php

namespace App\Security;

use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\RouterInterface;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Http\EntryPoint\AuthenticationEntryPointInterface;

class AuthenticationEntryPoint implements AuthenticationEntryPointInterface
{
    public function __construct(private RouterInterface $router) {}

    public function start(Request $request, ?AuthenticationException $authException = null): Response
    {
        // Rediriger vers la page de connexion
        return new RedirectResponse($this->router->generate('app_login'));
    }
}