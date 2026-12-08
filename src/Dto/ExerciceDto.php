<?php
// src/Dto/ExerciceDto.php

namespace App\Dto;

class ExerciceDto
{
    public ?string $id = null;
    public ?string $nom = null;
    public ?string $dateDebut = null;
    public ?string $dateFin = null;
    public ?bool $estActif = null;
    public ?bool $estClos = null;

    public static function fromArray(array $data): self
    {
        $dto = new self();
        $dto->id = $data['@id'] ?? null;
        $dto->nom = $data['nom'] ?? null;
        $dto->dateDebut = $data['dateDebut'] ?? null;
        $dto->dateFin = $data['dateFin'] ?? null;
        $dto->estActif = $data['estActif'] ?? null;
        $dto->estClos = $data['estClos'] ?? null;

        return $dto;
    }

    public function __toString(): string
    {
        return $this->nom ?? '';
    }
}