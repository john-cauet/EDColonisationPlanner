<?php
declare(strict_types=1);

// L'outil et les pages d'information.
class ControllerAccueil extends Controller
{
    public function outil(): void
    {
        $this->afficher(new ViewOutil());
    }

    public function information(string $page): void
    {
        $this->afficher(new ViewInformation($page));
    }

    public function introuvable(): void
    {
        http_response_code(404);
        $this->afficher(new ViewInformation('introuvable'));
    }
}
