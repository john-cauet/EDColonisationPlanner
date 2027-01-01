<?php
declare(strict_types=1);

// Inscription, connexion, déconnexion, mot de passe oublié.
class ControllerAuth extends Controller
{
    public const PASSWORD_MIN = 10;
    public const PASSWORD_MAX = 72; // au-delà, bcrypt ignore la fin (en octets)

    public const PASSWORD_RULE = 'Mélange au moins 3 types parmi : minuscules, majuscules, chiffres, symboles. Ou écris une phrase d’au moins 16 caractères.';

    // Exemple de la CNIL quand les essais sont limités : 3 types de caractères. Une longue phrase convient aussi.
    private static function isStrongPassword(string $password): bool
    {
        $types = 0;
        foreach (['/\p{Ll}/u', '/\p{Lu}/u', '/\d/', '/[^\p{L}\d]/u'] as $type) {
            $types += preg_match($type, $password);
        }
        $distinct = count(array_unique(mb_str_split($password))); // refuse « Aa1Aa1Aa1Aa1 »
        return $distinct >= 5 && ($types >= 3 || mb_strlen($password) >= 16);
    }

    // Renvoie un message d'erreur, ou '' si le mot de passe convient.
    public static function passwordError(string $password, string $confirmation): string
    {
        return match (true) {
            mb_strlen($password) < self::PASSWORD_MIN => tr('Le mot de passe doit faire au moins {n} caractères.', ['n' => self::PASSWORD_MIN]),
            strlen($password) > self::PASSWORD_MAX => tr('Le mot de passe est trop long.'),
            !self::isStrongPassword($password) => tr('Ce mot de passe est trop simple.') . ' ' . tr(self::PASSWORD_RULE),
            $password !== $confirmation => tr('Les deux mots de passe sont différents.'),
            default => '',
        };
    }

    public function login(): void
    {
        if ($this->user()) {
            $this->redirect('');
        }
        $email = '';
        $error = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->checkCsrf();
            $email = normalizeEmail($this->field('email'));
            $error = $this->tryLogin($email, $this->field('password'));
        }
        $this->render(new ViewAuth('login', $error, $email));
    }

    private function tryLogin(string $email, string $password): string
    {
        $attempts = new ModelAttempt();
        $who = $this->ip() . '|' . $email;
        if ($attempts->tooMany('login', $who, 5, 15) || $attempts->tooMany('login-ip', $this->ip(), 30, 15)) {
            return tr('Trop d’essais. Attends 15 minutes, ou utilise « Mot de passe oublié ».');
        }
        $user = (new ModelUser())->byEmail($email);
        // On vérifie toujours un mot de passe, même si l'email n'existe pas : le temps de réponse ne révèle rien.
        $dummy = '$2y$10$ce.myeJYknoQ76fh9muO.u8dSn7UJBg4Jp8vIP9TYHXUkvEYB3Sj.';
        $valid = password_verify($password, $user['password'] ?? $dummy);
        if (!$user || !$valid) {
            $attempts->record('login', $who);
            $attempts->record('login-ip', $this->ip());
            return tr('Email ou mot de passe incorrect.');
        }
        $attempts->clear('login', $who);
        $this->openSession($user);
        $this->redirect('');
    }

    public function register(): void
    {
        if ($this->user()) {
            $this->redirect('');
        }
        $email = '';
        $error = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->checkCsrf();
            $email = normalizeEmail($this->field('email'));
            $error = $this->tryRegister($email, $this->field('password'), $this->field('confirmation'));
        }
        $this->render(new ViewAuth('register', $error, $email));
    }

    private function tryRegister(string $email, string $password, string $confirmation): string
    {
        $attempts = new ModelAttempt();
        if ($attempts->tooMany('register', $this->ip(), 10, 60)) {
            return tr('Trop d’inscriptions depuis cette connexion. Réessaie dans une heure.');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
            return tr('Cette adresse email n’est pas valide.');
        }
        if ($error = self::passwordError($password, $confirmation)) {
            return $error;
        }
        $attempts->record('register', $this->ip());
        $model = new ModelUser();
        $id = $model->create($email, $password);
        if ($id === null) {
            return tr('Un compte existe déjà avec cet email.');
        }
        $this->openSession($model->byId($id));
        $this->redirect('');
    }

    public function logout(): void
    {
        $this->checkCsrf();
        $this->closeSession();
        $this->redirect('');
    }

    public function forgotPassword(): void
    {
        $message = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->checkCsrf();
            $this->sendLink(normalizeEmail($this->field('email')));
            // Même réponse dans tous les cas : on ne dit pas si l'email existe.
            $message = tr('Si un compte existe avec cet email, un lien vient d’être envoyé. Il est valable une heure.');
        }
        $this->render(new ViewAuth('forgot', '', '', $message));
    }

    private function sendLink(string $email): void
    {
        $attempts = new ModelAttempt();
        if ($attempts->tooMany('forgot', $this->ip(), 5, 60) || $attempts->tooMany('forgot-email', $email, 3, 60)) {
            return;
        }
        $attempts->record('forgot', $this->ip());
        $attempts->record('forgot-email', $email);
        $model = new ModelUser();
        if ($user = $model->byEmail($email)) {
            $link = SITE_URL . url('reset-password') . '?token=' . $model->createToken($user['id_user']);
            sendMail(
                $email,
                tr('Nouveau mot de passe pour {site}', ['site' => SITE_NAME]),
                implode("

", [
                    tr('Bonjour,'),
                    tr('Pour choisir un nouveau mot de passe, ouvre ce lien dans l’heure :') . "
" . $link,
                    tr('Si tu n’as rien demandé, ignore ce message : ton mot de passe ne change pas.'),
                ]),
            );
        }
    }

    public function resetPassword(): void
    {
        $token = $_SERVER['REQUEST_METHOD'] === 'POST' ? $this->field('token') : $_GET['token'] ?? '';
        $model = new ModelUser();
        $id = is_string($token) ? $model->idByToken($token) : null;
        if ($id === null) {
            flash(tr('Ce lien n’est plus valable. Demandes-en un nouveau.'));
            $this->redirect('forgot-password');
        }
        $error = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->checkCsrf();
            $password = $this->field('password');
            $error = self::passwordError($password, $this->field('confirmation'));
            if ($error === '') {
                $model->changePassword($id, $password);
                $this->openSession($model->byId($id));
                flash(tr('Ton mot de passe a été changé.'));
                $this->redirect('account');
            }
        }
        $this->render(new ViewAuth('reset-password', $error, '', '', $token));
    }
}
