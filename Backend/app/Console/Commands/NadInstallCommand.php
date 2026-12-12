<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class NadInstallCommand extends Command
{
    protected $signature = 'nad:install {--fresh : Drop and recreate the nad schema tables from schema.sql}';

    protected $description = 'Import database/schema/schema.sql and seed demo owner/admin data';

    public function handle(): int
    {
        $path = database_path('schema/schema.sql');
        if (! file_exists($path)) {
            $this->error("Missing {$path}");

            return self::FAILURE;
        }

        $this->info('Importing schema.sql ...');
        $sql = file_get_contents($path);
        DB::unprepared($sql);
        $this->info('Schema imported.');

        $this->call('db:seed', ['--class' => 'Database\\Seeders\\DemoSeeder', '--force' => true]);
        $this->info('Demo data ready.');
        $this->call('nad:demo');

        return self::SUCCESS;
    }
}
