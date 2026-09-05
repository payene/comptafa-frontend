<?php
// src/Controller/PlanComptableController.php
namespace App\Controller;

use App\Service\PlanComptableService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class PlanComptableController extends AbstractController
{
    public function __construct(private PlanComptableService $planService) {}

    #[Route('/plan-comptable', name: 'app_plan_comptable')]
    public function index(): Response
    {
        $classes = $this->planService->getPlanComptable();
        return $this->render('plan_comptable/index.html.twig', [
            'classes' => $classes
        ]);
    }

    #[Route('/plan-comptable/compte/ajouter', name: 'app_compte_ajouter', methods: ['POST'])]
    public function ajouterCompte(Request $request): Response
    {
        $data = json_decode($request->getContent(), true);
        $this->planService->createCompte($data);
        return $this->json(['success' => true]);
    }
}