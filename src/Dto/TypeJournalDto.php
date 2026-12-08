<?php
// src/Dto/TypeJournalDto.php

namespace App\Dto;

class TypeJournalDto
{
    public ?string $id = null;
    public ?string $nom = null;
    public ?string $description = null;
    public ?string $code = null;

    public static function fromArray(array $data): self
    {
        $dto = new self();
        $dto->id = $data['@id'] ?? null;
        $dto->nom = $data['nom'] ?? null;
        $dto->description = $data['description'] ?? null;
        $dto->code = $data['code'] ?? null;

        return $dto;
    }

    public function __toString(): string
    {
        return $this->nom ?? '';
    }
}