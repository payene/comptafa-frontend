<?php
// src/EventListener/TokenExpiredListener.php

namespace App\EventListener;

use App\Exception\TokenExpiredException;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\Routing\RouterInterface;

#[AsEventListener(event: KernelEvents::EXCEPTION)]
class TokenExpiredListener
{
    public function __construct(
        private RouterInterface $router,
        private RequestStack $requestStack,
    ) {
    }

    public function onKernelException(ExceptionEvent $event): void
    {
        $exception = $event->getThrowable();

        // Vérifier la chaîne d'exceptions
        $isTokenExpired = $exception instanceof TokenExpiredException;
        if (!$isTokenExpired && $exception->getPrevious() instanceof TokenExpiredException) {
            $isTokenExpired = true;
        }

        if (!$isTokenExpired) {
            return;
        }

        // ✅ Récupérer la session via RequestStack
        $session = $this->requestStack->getSession();
        $session->remove('jwt_token');
        $session->remove('authenticated');
        $session->getFlashBag()->add(
            'error',
            'Votre session a expiré. Veuillez vous reconnecter.'
        );

        // Rediriger vers le login
        $response = new RedirectResponse($this->router->generate('app_login'));
        $event->setResponse($response);
    }
}