<?php
// src/Service/PlanComptableService.php
namespace App\Service;

use App\Dto\ClasseComptaDto;
use App\Dto\CompteComptaDto;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpFoundation\RequestStack;

class PlanComptableService
{
    // public function __construct(
    //     private HttpClientInterface $httpClient,
    //     private TokenStorage $tokenStorage,
    //     private string $apiBaseUrl
    // ) {}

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


    private function getHeaders(): array
    {
        return [
            'Authorization' => 'Bearer ' . $this->requestStack->getSession()->get('jwt_token'),
            'Content-Type' => 'application/ld+json',
            'Accept' => 'application/ld+json',
        ];
    }
    /*
    public function getPlanComptable(): array
    {
        $token = $this->getToken();

        // 1. Récupérer toutes les classes
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/classe_comptas', [
            'headers' => ['Authorization' => 'Bearer ' . $token]
        ]);
        $classesData = $response->toArray()['member'] ?? [];

        // 2. Récupérer tous les comptes
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/compte_comptas', [
            'headers' => ['Authorization' => 'Bearer ' . $token]
        ]);
        $comptesData = $response->toArray()['member'] ?? [];

        // 3. Indexer les comptes par leur IRI pour accès rapide
        $comptesParIri = [];
        foreach ($comptesData as $compte) {
            $iri = $compte['@id'] ?? null;
            if ($iri) {
                $comptesParIri[$iri] = $compte;
            }
        }

        // 4. Organiser les comptes par classe, en séparant les racines et les sous-comptes
        $comptesParClasse = [];
        foreach ($comptesData as $compte) {
            // Extraire la classe parente
            $classeIri = null;
            if (isset($compte['classeCompta'])) {
                if (is_array($compte['classeCompta']) && isset($compte['classeCompta']['@id'])) {
                    $classeIri = $compte['classeCompta']['@id'];
                } elseif (is_string($compte['classeCompta'])) {
                    $classeIri = $compte['classeCompta'];
                }
            }

            if (!$classeIri) continue;

            // Vérifier si le compte a un parent
            $compteParentIri = null;
            if (isset($compte['compteParent'])) {
                if (is_array($compte['compteParent']) && isset($compte['compteParent']['@id'])) {
                    $compteParentIri = $compte['compteParent']['@id'];
                } elseif (is_string($compte['compteParent'])) {
                    $compteParentIri = $compte['compteParent'];
                }
            }

            // Si le compte a un parent, on ne l'ajoute PAS à la liste principale
            if ($compteParentIri) {
                // On le stocke dans les sous-comptes de son parent (plus tard)
                continue;
            }

            // Compte racine : on l'ajoute à la classe
            $comptesParClasse[$classeIri][] = $compte;
        }

        // 5. Enrichir chaque compte racine avec ses sous-comptes
        foreach ($comptesParClasse as $classeIri => &$comptesRacines) {
            foreach ($comptesRacines as &$compteRacine) {
                $sousComptes = array_filter($comptesData, function($c) use ($compteRacine) {
                    $parent = $c['compteParent'] ?? null;
                    if (!$parent) return false;
                    if (is_array($parent) && isset($parent['@id'])) {
                        return $parent['@id'] === $compteRacine['@id'];
                    }
                    if (is_string($parent)) {
                        return $parent === $compteRacine['@id'];
                    }
                    return false;
                });
                $compteRacine['sousComptes'] = array_values($sousComptes);
            }
        }
    }
    */

    public function getPlanComptable(): array
    {
        $token = $this->getToken();

        // 1. Récupérer toutes les classes
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/classe_comptas', [
            'headers' => ['Authorization' => 'Bearer ' . $token]
        ]);
        $classesData = $response->toArray()['member'] ?? [];

        // 2. Récupérer tous les comptes
        $response = $this->httpClient->request('GET', $this->apiBaseUrl . '/api/compte_comptas', [
            'headers' => ['Authorization' => 'Bearer ' . $token]
        ]);
        $comptesData = $response->toArray()['member'] ?? [];

        // 3. Indexer les comptes par leur IRI pour accès rapide
        $comptesParIri = [];
        foreach ($comptesData as $compte) {
            $iri = $compte['@id'] ?? null;
            if ($iri) {
                $comptesParIri[$iri] = $compte;
            }
        }

        // 4. Organiser les comptes par classe, en séparant les racines et les sous-comptes
        $comptesParClasse = [];
        foreach ($comptesData as $compte) {
            // Extraire la classe parente
            $classeIri = null;
            if (isset($compte['classeCompta'])) {
                if (is_array($compte['classeCompta']) && isset($compte['classeCompta']['@id'])) {
                    $classeIri = $compte['classeCompta']['@id'];
                } elseif (is_string($compte['classeCompta'])) {
                    $classeIri = $compte['classeCompta'];
                }
            }

            if (!$classeIri) continue;

            // Vérifier si le compte a un parent (sous-compte)
            $compteParentIri = null;
            if (isset($compte['compteParent'])) {
                if (is_array($compte['compteParent']) && isset($compte['compteParent']['@id'])) {
                    $compteParentIri = $compte['compteParent']['@id'];
                } elseif (is_string($compte['compteParent'])) {
                    $compteParentIri = $compte['compteParent'];
                }
            }

            // Si le compte a un parent, on ne l'ajoute PAS à la liste principale
            if ($compteParentIri) {
                continue;
            }

            // Compte racine : on l'ajoute à la classe
            if (!isset($comptesParClasse[$classeIri])) {
                $comptesParClasse[$classeIri] = [];
            }
            $comptesParClasse[$classeIri][] = $compte;
        }

        // 5. Enrichir chaque compte racine avec ses sous-comptes
        foreach ($comptesParClasse as $classeIri => &$comptesRacines) {
            foreach ($comptesRacines as &$compteRacine) {
                $sousComptes = array_filter($comptesData, function($c) use ($compteRacine) {
                    $parent = $c['compteParent'] ?? null;
                    if (!$parent) return false;
                    if (is_array($parent) && isset($parent['@id'])) {
                        return $parent['@id'] === $compteRacine['@id'];
                    }
                    if (is_string($parent)) {
                        return $parent === $compteRacine['@id'];
                    }
                    return false;
                });
                $compteRacine['sousComptes'] = array_values($sousComptes);
            }
        }

        // var_dump($classesData);die();
        // 6. Construire le tableau final de DTOs
        $result = [];
        foreach ($classesData as $classe) {
            $classeIri = $classe['@id'] ?? null;
            if (!$classeIri) continue;

            $dto = new ClasseComptaDto();
            $dto->id = $classeIri;
            $dto->numero = $classe['numero'] ?? '';
            $dto->libelle = $classe['libelle'] ?? '';
            $dto->nature = $classe['nature'] ?? '';

            // Récupérer les comptes racines de cette classe
            $comptesRacines = $comptesParClasse[$classeIri] ?? [];

            foreach ($comptesRacines as $compteData) {
                $compteDto = new CompteComptaDto();
                $compteDto->id = $compteData['@id'] ?? '';
                $compteDto->numero = $compteData['numero'] ?? '';
                $compteDto->libelle = $compteData['libelle'] ?? '';
                $compteDto->natureCompte = $compteData['natureCompte'] ?? null;
                $compteDto->estActif = $compteData['estActif'] ?? true;

                // Transformer les sous-comptes en DTOs
                $sousComptesData = $compteData['sousComptes'] ?? [];
                foreach ($sousComptesData as $scData) {
                    $scDto = new CompteComptaDto();
                    $scDto->id = $scData['@id'] ?? '';
                    $scDto->numero = $scData['numero'] ?? '';
                    $scDto->libelle = $scData['libelle'] ?? '';
                    $scDto->natureCompte = $scData['natureCompte'] ?? null;
                    $scDto->estActif = $scData['estActif'] ?? true;
                    $compteDto->sousComptes[] = $scDto;
                }

                $dto->comptes[] = $compteDto;
            }

            $result[] = $dto;
        }

        return $result;
    }

    public function createCompte(array $data): array
    {
        $token = $this->getToken();
        $response = $this->httpClient->request('POST', $this->apiBaseUrl . '/api/compte_comptas', [
            'headers' => ['Authorization' => 'Bearer ' . $token,'Content-Type' => 'application/ld+json',],
            'json' => $data
        ]);
        return $response->toArray();
    }
}