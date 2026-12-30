<?php
declare(strict_types=1);

// Page « Mon compte » : changer de mot de passe, supprimer son compte.
class ControllerCompte extends Controller
{
    public function compte(): void
    {
        $utilisateur = $this->exigerConnexion();
        $erreur = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->verifierCsrf();
            $erreur = $this->traiter($utilisateur);
        }
        $this->afficher(new ViewCompte((new ModelSysteme())->compter($utilisateur['id_utilisateur']), $erreur));
    }

    private function traiter(array $utilisateur): string
    {
        // Les deux actions demandent le mot de passe actuel : une session laissée ouverte ne suffit pas.
        $essais = new ModelEssai();
        $qui = (string) $utilisateur['id_utilisateur'];
        if ($essais->trop('compte', $qui, 5, 15)) {
            return tr('Trop d’essais. Attends 15 minutes.');
        }
        if (!password_verify($this->champ('actuel'), $utilisateur['mot_de_passe'])) {
            $essais->noter('compte', $qui);
            return tr('Le mot de passe actuel est incorrect.');
        }
        $modele = new ModelUtilisateur();
        if ($this->champ('action') === 'supprimer') {
            $modele->supprimer($utilisateur['id_utilisateur']);
            $this->fermerSession();
            flash(tr('Ton compte et tes systèmes ont été supprimés du site.'));
            $this->rediriger('connexion');
        }
        $mdp = $this->champ('mot_de_passe');
        if ($erreur = ControllerAuth::erreurMotDePasse($mdp, $this->champ('confirmation'))) {
            return $erreur;
        }
        $modele->changerMotDePasse($utilisateur['id_utilisateur'], $mdp);
        $this->ouvrirSession($modele->parId($utilisateur['id_utilisateur']));
        flash(tr('Ton mot de passe a été changé. Tes autres appareils sont déconnectés.'));
        $this->rediriger('compte');
    }
}
