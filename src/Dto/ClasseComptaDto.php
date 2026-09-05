<?php
namespace App\Dto;

class ClasseComptaDto
{
    public string $id;
    public string $numero;
    public string $libelle;
    public string $nature;
    /** @var CompteComptaDto[] */
    public array $comptes = [];
}