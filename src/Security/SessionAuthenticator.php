<?php
// src/Security/SessionAuthenticator.php

namespace App\Security;

use App\Service\ApiClient;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\User\InMemoryUser;
use Symfony\Component\Security\Http\Authenticator\AbstractAuthenticator;
use Symfony\Component\Security\Http\Authenticator\Passport\Badge\UserBadge;
use Symfony\Component\Security\Http\Authenticator\Passport\Passport;
use Symfony\Component\Security\Http\Authenticator\Passport\SelfValidatingPassport;

class SessionAuthenticator extends AbstractAuthenticator
{
    public function __construct(private ApiClient $apiClient)
    {
    }

    public function supports(Request $request): ?bool
    {
        return $this->apiClient->getToken() !== null;
    }

    public function authenticate(Request $request): Passport
    {
        // ✅ UserBadge avec loader callable
        $userBadge = new UserBadge(
            'session_user',
            fn() => new InMemoryUser('session_user', null, ['ROLE_USER'])
        );

        return new SelfValidatingPassport($userBadge);
    }

    public function onAuthenticationSuccess(Request $request, TokenInterface $token, string $firewallName): ?Response
    {
        return null;
    }

    public function onAuthenticationFailure(Request $request, AuthenticationException $exception): ?Response
    {
        return null;
    }
}