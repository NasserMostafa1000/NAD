<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Tests\Support\InteractsWithNadDatabase;

abstract class TestCase extends BaseTestCase
{
    use InteractsWithNadDatabase;

    protected function setUp(): void
    {
        // Create nad_testing before Laravel opens the default connection.
        if (($_ENV['APP_ENV'] ?? getenv('APP_ENV')) === 'testing'
            && (($_ENV['DB_CONNECTION'] ?? getenv('DB_CONNECTION')) === 'mysql')) {
            $this->ensureTestingDatabaseExistsFromEnv();
        }

        parent::setUp();

        if ($this->app->environment('testing') && config('database.default') === 'mysql') {
            $this->setUpNadDatabase();
        }
    }

    protected function ensureTestingDatabaseExistsFromEnv(): void
    {
        $host = $_ENV['DB_HOST'] ?? getenv('DB_HOST') ?: '127.0.0.1';
        $port = (int) ($_ENV['DB_PORT'] ?? getenv('DB_PORT') ?: 3306);
        $user = $_ENV['DB_USERNAME'] ?? getenv('DB_USERNAME') ?: 'root';
        $pass = $_ENV['DB_PASSWORD'] ?? getenv('DB_PASSWORD') ?: '';
        $database = $_ENV['DB_DATABASE'] ?? getenv('DB_DATABASE') ?: 'nad_testing';

        $pdo = new \PDO(
            "mysql:host={$host};port={$port}",
            (string) $user,
            (string) $pass,
            [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]
        );
        $pdo->exec(
            'CREATE DATABASE IF NOT EXISTS `'.str_replace('`', '``', (string) $database).'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
        );
    }
}
