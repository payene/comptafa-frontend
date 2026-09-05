<?php
// src/Dto/CompteComptaDto.php
namespace App\Dto;

class CompteComptaDto
{
    public string $id;
    public string $numero;
    public string $libelle;
    public ?string $nature;
    public bool $estActif;
    /** @var CompteComptaDto[] */
    public array $sousComptes = [];
}