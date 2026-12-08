<?php

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\HttpKernel\Exception\HttpException;

class OcrService
{
    public function __construct(
        private HttpClientInterface $httpClient,
        private string $ocrApiUrl,
        private string $ocrApiKey,
        private string $projectDir // Pour trouver le dossier public
    ) {
    }

    public function extractFromPiece(string $cheminFichierRelatif): array
    {
        // Construire le chemin absolu vers le fichier (ex: public/uploads/pieces/fichier.pdf)
        $cheminAbsolu = $this->projectDir . '/public/' . ltrim($cheminFichierRelatif);

        if (!file_exists($cheminAbsolu)) {
            throw new HttpException(404, "Le fichier de la pièce est introuvable sur le serveur.");
        }

        try {
            $response = $this->httpClient->request('POST', $this->ocrApiUrl . '/extract', [
                'headers' => [
                    'X-API-Key' => $this->ocrApiKey,
                ],
                'body' => [
                    'file' => fopen($cheminAbsolu, 'r'),
                ],
                'timeout' => 180, 
            ]);

            if ($response->getStatusCode() !== 200) {
                throw new \Exception('L\'API OCR a renvoyé une erreur : ' . $response->getContent(false));
            }

            return $response->toArray();

        } catch (\Exception $e) {
            throw new HttpException(500, 'Erreur lors de l\'extraction OCR : ' . $e->getMessage());
        }
    }
}