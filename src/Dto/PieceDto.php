<?php
// src/Dto/PieceDto.php

namespace App\Dto;

class PieceDto
{
    public ?string $id = null;              // IRI (ex: /api/pieces/1)
    public ?string $numero = null;
    public ?string $datePiece = null;       // Format YYYY-MM-DD
    public ?float $montantTotal = null;
    public ?string $cheminFichier = null;

    // Relations (IRI)
    public ?string $exercice = null;         // IRI (ex: /api/exercices/5)
    public ?string $exerciceNom = null;      // ✅ Nouveau : nom de l'exercice

    /** @var LigneOperationDto[] */
    public array $lignes = [];

    public function __construct()
    {
        $this->lignes = [];
    }

    /**
     * Convertit le DTO en tableau pour l'API
     */
    public function toArray(): array
    {
        return [
            'numero' => $this->numero,
            'datePiece' => $this->datePiece,
            'montantTotal' => $this->montantTotal,
            'cheminFichier' => $this->cheminFichier,
            'exercice' => $this->exercice,
            'lignes' => array_map(fn(LigneOperationDto $l) => $l->toArray(), $this->lignes),
        ];
    }

    /**
     * Construit un DTO depuis la réponse API
     */
    public static function fromArray(array $data): self
    {
        // $dto = new self();
        // $dto->id = $data['@id'] ?? null;
        // $dto->numero = $data['numero'] ?? null;
        // $dto->datePiece = $data['datePiece'] ?? null;
        // $dto->montantTotal = $data['montantTotal'] ?? null;
        // $dto->cheminFichier = $data['cheminFichier'] ?? null;
        // $dto->exercice = is_array($data['exercice'] ?? null)
        //     ? ($data['exercice']['@id'] ?? null)
        //     : ($data['exercice'] ?? null);

        // foreach ($data['lignes'] ?? [] as $ligneData) {
        //     $dto->lignes[] = LigneOperationDto::fromArray($ligneData);
        // }

        // return $dto;
        $dto = new self();
        $dto->id = $data['@id'] ?? null;
        $dto->numero = $data['numero'] ?? null;
        $dto->datePiece = $data['datePiece'] ?? null;
        $dto->montantTotal = $data['montantTotal'] ?? null;
        $dto->cheminFichier = $data['cheminFichier'] ?? null;

        // ✅ Gérer les deux cas : IRI (string) ou objet (array)
        $exerciceData = $data['exercice'] ?? null;
        if (is_array($exerciceData)) {
            $dto->exercice = $exerciceData['@id'] ?? null;
            $dto->exerciceNom = $exerciceData['nom'] ?? null;
        } elseif (is_string($exerciceData)) {
            $dto->exercice = $exerciceData;
            $dto->exerciceNom = null; // Pas d'info sur le nom
        }

        foreach ($data['lignes'] ?? [] as $ligneData) {
            $dto->lignes[] = LigneOperationDto::fromArray($ligneData);
        }

        return $dto;
    }
}