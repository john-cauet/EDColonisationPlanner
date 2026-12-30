<?php
declare(strict_types=1);

// Inscription, connexion, déconnexion, mot de passe oublié.
class ControllerAuth extends Controller
{
    public const MDP_MINIMUM = 10;
    public const MDP_MAXIMUM = 72; // au-delà, bcrypt ignore la fin (en octets)

    public const MDP_REGLE = 'Mélange au moins 3 types parmi : minuscules, majuscules, chiffres, symboles. Ou écris une phrase d’au moins 16 caractères.';

    // Exemple de la CNIL quand les essais sont limités : 3 types de caractères. Une longue phrase convient aussi.
    private static function motDePasseSolide(string $mdp): bool
    {
        $types = 0;
        foreach (['/\p{Ll}/u', '/\p{Lu}/u', '/\d/', '/[^\p{L}\d]/u'] as $type) {
            $types += preg_match($type, $mdp);
        }
        $differents = count(array_unique(mb_str_split($mdp))); // refuse « Aa1Aa1Aa1Aa1 »
        return $differents >= 5 && ($types >= 3 || mb_strlen($mdp) >= 16);
    }

    // Renvoie un message d'erreur, ou '' si le mot de passe convient.
    public static function erreurMotDePasse(string $mdp, string $confirmation): string
    {
        return match (true) {
            mb_strlen($mdp) < self::MDP_MINIMUM => tr('Le mot de passe doit faire au moins {n} caractères.', ['n' => self::MDP_MINIMUM]),
            strlen($mdp) > self::MDP_MAXIMUM => tr('Le mot de passe est trop long.'),
            !self::motDePasseSolide($mdp) => tr('Ce mot de passe est trop simple.') . ' ' . tr(self::MDP_REGLE),
            $mdp !== $confirmation => tr('Les deux mots de passe sont différents.'),
            default => '',
        };
    }

    public function connexion(): void
    {
        if ($this->utilisateur()) {
            $this->rediriger('');
        }
        $email = '';
        $erreur = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->verifierCsrf();
            $email = normaliserEmail($this->champ('email'));
            $erreur = $this->tenterConnexion($email, $this->champ('mot_de_passe'));
        }
        $this->afficher(new ViewAuth('connexion', $erreur, $email));
    }

    private function tenterConnexion(string $email, string $mdp): string
    {
        $essais = new ModelEssai();
        $qui = $this->ip() . '|' . $email;
        if ($essais->trop('connexion', $qui, 5, 15) || $essais->trop('connexion-ip', $this->ip(), 30, 15)) {
            return tr('Trop d’essais. Attends 15 minutes, ou utilise « Mot de passe oublié ».');
        }
        $utilisateur = (new ModelUtilisateur())->parEmail($email);
        // On vérifie toujours un mot de passe, même si l'email n'existe pas : le temps de réponse ne révèle rien.
        $factice = '$2y$10$ce.myeJYknoQ76fh9muO.u8dSn7UJBg4Jp8vIP9TYHXUkvEYB3Sj.';
        $bon = password_verify($mdp, $utilisateur['mot_de_passe'] ?? $factice);
        if (!$utilisateur || !$bon) {
            $essais->noter('connexion', $qui);
            $essais->noter('connexion-ip', $this->ip());
            return tr('Email ou mot de passe incorrect.');
        }
        $essais->effacer('connexion', $qui);
        $this->ouvrirSession($utilisateur);
        $this->rediriger('');
    }

    public function inscription(): void
    {
        if ($this->utilisateur()) {
            $this->rediriger('');
        }
        $email = '';
        $erreur = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->verifierCsrf();
            $email = normaliserEmail($this->champ('email'));
            $erreur = $this->tenterInscription($email, $this->champ('mot_de_passe'), $this->champ('confirmation'));
        }
        $this->afficher(new ViewAuth('inscription', $erreur, $email));
    }

    private function tenterInscription(string $email, string $mdp, string $confirmation): string
    {
        $essais = new ModelEssai();
        if ($essais->trop('inscription', $this->ip(), 10, 60)) {
            return tr('Trop d’inscriptions depuis cette connexion. Réessaie dans une heure.');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
            return tr('Cette adresse email n’est pas valide.');
        }
        if ($erreur = self::erreurMotDePasse($mdp, $confirmation)) {
            return $erreur;
        }
        $essais->noter('inscription', $this->ip());
        $modele = new ModelUtilisateur();
        $id = $modele->creer($email, $mdp);
        if ($id === null) {
            return tr('Un compte existe déjà avec cet email.');
        }
        $this->ouvrirSession($modele->parId($id));
        $this->rediriger('');
    }

    public function deconnexion(): void
    {
        $this->verifierCsrf();
        $this->fermerSession();
        $this->rediriger('');
    }

    public function motDePasseOublie(): void
    {
        $message = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->verifierCsrf();
            $this->envoyerLien(normaliserEmail($this->champ('email')));
            // Même réponse dans tous les cas : on ne dit pas si l'email existe.
            $message = tr('Si un compte existe avec cet email, un lien vient d’être envoyé. Il est valable une heure.');
        }
        $this->afficher(new ViewAuth('oublie', '', '', $message));
    }

    private function envoyerLien(string $email): void
    {
        $essais = new ModelEssai();
        if ($essais->trop('oublie', $this->ip(), 5, 60) || $essais->trop('oublie-email', $email, 3, 60)) {
            return;
        }
        $essais->noter('oublie', $this->ip());
        $essais->noter('oublie-email', $email);
        $modele = new ModelUtilisateur();
        if ($utilisateur = $modele->parEmail($email)) {
            $lien = SITE_URL . url('reinitialiser') . '?jeton=' . $modele->creerJeton($utilisateur['id_utilisateur']);
            envoyerMail(
                $email,
                tr('Nouveau mot de passe pour {site}', ['site' => SITE_NOM]),
                implode("

", [
                    tr('Bonjour,'),
                    tr('Pour choisir un nouveau mot de passe, ouvre ce lien dans l’heure :') . "
" . $lien,
                    tr('Si tu n’as rien demandé, ignore ce message : ton mot de passe ne change pas.'),
                ]),
            );
        }
    }

    public function reinitialiser(): void
    {
        $jeton = $_SERVER['REQUEST_METHOD'] === 'POST' ? $this->champ('jeton') : $_GET['jeton'] ?? '';
        $modele = new ModelUtilisateur();
        $id = is_string($jeton) ? $modele->idParJeton($jeton) : null;
        if ($id === null) {
            flash(tr('Ce lien n’est plus valable. Demandes-en un nouveau.'));
            $this->rediriger('mot-de-passe-oublie');
        }
        $erreur = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->verifierCsrf();
            $mdp = $this->champ('mot_de_passe');
            $erreur = self::erreurMotDePasse($mdp, $this->champ('confirmation'));
            if ($erreur === '') {
                $modele->changerMotDePasse($id, $mdp);
                $this->ouvrirSession($modele->parId($id));
                flash(tr('Ton mot de passe a été changé.'));
                $this->rediriger('compte');
            }
        }
        $this->afficher(new ViewAuth('reinitialiser', $erreur, '', '', $jeton));
    }
}
