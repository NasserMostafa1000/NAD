<?php

namespace Tests\Support;

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use PDO;

trait InteractsWithNadDatabase
{
    protected static bool $nadSchemaReady = false;

    protected function setUpNadDatabase(): void
    {
        if (! static::$nadSchemaReady) {
            $this->ensureTestingDatabaseExists();
            $this->importNadSchema();
            static::$nadSchemaReady = true;
        }

        Artisan::call('db:seed', [
            '--class' => 'Database\\Seeders\\DemoSeeder',
            '--force' => true,
        ]);
    }

    protected function ensureTestingDatabaseExists(): void
    {
        $database = (string) config('database.connections.mysql.database');
        $host = (string) config('database.connections.mysql.host');
        $port = (int) config('database.connections.mysql.port');
        $user = (string) config('database.connections.mysql.username');
        $pass = (string) config('database.connections.mysql.password');

        $pdo = new PDO(
            "mysql:host={$host};port={$port}",
            $user,
            $pass,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $pdo->exec(
            'CREATE DATABASE IF NOT EXISTS `'.str_replace('`', '``', $database).'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
        );
    }

    protected function importNadSchema(): void
    {
        $path = database_path('schema/schema.sql');
        if (! is_file($path)) {
            $this->fail('Missing database/schema/schema.sql');
        }

        Schema::disableForeignKeyConstraints();
        $tables = DB::select('SHOW FULL TABLES WHERE Table_type = \'BASE TABLE\'');
        $key = 'Tables_in_'.DB::getDatabaseName();
        foreach ($tables as $row) {
            $name = $row->{$key} ?? null;
            if ($name) {
                Schema::drop($name);
            }
        }
        Schema::enableForeignKeyConstraints();

        DB::unprepared(file_get_contents($path));
    }
}