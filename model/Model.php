<?php
declare(strict_types=1);

// Classe mère des modèles : une seule connexion à la base, partagée par tous.
abstract class Model
{
    private static ?PDO $connection = null;

    protected function db(): PDO
    {
        return self::$connection ??= new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASSWORD,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ],
        );
    }

    // Toutes les requêtes passent par ici : toujours préparées (faille d'injection SQL).
    protected function query(string $sql, array $values = []): PDOStatement
    {
        $statement = $this->db()->prepare($sql);
        $statement->execute($values);
        return $statement;
    }
}
