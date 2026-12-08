<?php
// src/Dto/LigneOperationDto.php

namespace App\Dto;

class LigneOperationDto
{
    public ?string $id = null;              // IRI (ex: /api/ligne_operations/1)
    public ?string $designation = null;
    public ?float $montant = null;
    public ?int $ordre = null;
    public ?string $typeJournal = null;     // IRI (ex: /api/type_journals/15)
    public ?string $typeOperation = null;   // IRI (ex: /api/type_operations/1)

    public function toArray(): array
    {
        return [
            'designation' => $this->designation,
            'montant' => $this->montant,
            'ordre' => $this->ordre,
            'typeJournal' => $this->typeJournal,
            'typeOperation' => $this->typeOperation,
        ];
    }

    public static function fromArray(array $data): self
    {
        $dto = new self();
        $dto->id = $data['@id'] ?? null;
        $dto->designation = $data['designation'] ?? null;
        $dto->montant = $data['montant'] ?? null;
        $dto->ordre = $data['ordre'] ?? null;
        $dto->typeJournal = is_array($data['typeJournal'] ?? null)
            ? ($data['typeJournal']['@id'] ?? null)
            : ($data['typeJournal'] ?? null);
        $dto->typeOperation = is_array($data['typeOperation'] ?? null)
            ? ($data['typeOperation']['@id'] ?? null)
            : ($data['typeOperation'] ?? null);

        return $dto;
    }
}