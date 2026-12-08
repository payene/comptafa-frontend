<?php
// src/Dto/CompteComptaDto.php
namespace App\Dto;

class CompteComptaDto
{
    public string $id;
    public string $numero;
    public string $libelle;
    public ?string $natureCompte;
    public bool $estActif;
    /** @var CompteComptaDto[] */
    public array $sousComptes = [];
}