<?php
declare(strict_types=1);

// Page « Mon compte » : changer de mot de passe, supprimer son compte.
class ControllerAccount extends Controller
{
    public function account(): void
    {
        $user = $this->requireLogin();
        $error = '';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->checkCsrf();
            $error = $this->handle($user);
        }
        $this->render(new ViewAccount((new ModelSystem())->count($user['id_user']), $error));
    }

    private function handle(array $user): string
    {
        // Les deux actions demandent le mot de passe actuel : une session laissée ouverte ne suffit pas.
        $attempts = new ModelAttempt();
        $who = (string) $user['id_user'];
        if ($attempts->tooMany('account', $who, 5, 15)) {
            return tr('Trop d’essais. Attends 15 minutes.');
        }
        if (!password_verify($this->field('current_password'), $user['password'])) {
            $attempts->record('account', $who);
            return tr('Le mot de passe actuel est incorrect.');
        }
        $model = new ModelUser();
        if ($this->field('action') === 'delete') {
            $model->delete($user['id_user']);
            $this->closeSession();
            flash(tr('Ton compte et tes systèmes ont été supprimés du site.'));
            $this->redirect('login');
        }
        $password = $this->field('password');
        if ($error = ControllerAuth::passwordError($password, $this->field('confirmation'))) {
            return $error;
        }
        $model->changePassword($user['id_user'], $password);
        $this->openSession($model->byId($user['id_user']));
        flash(tr('Ton mot de passe a été changé. Tes autres appareils sont déconnectés.'));
        $this->redirect('account');
    }
}
