<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class NadDemoCommand extends Command
{
    protected $signature = 'nad:demo
                            {--reseed : Re-run DemoSeeder so .env NAD_DEMO_* changes apply to the database}';

    protected $description = 'Show (and optionally reseed) configurable demo credentials';

    public function handle(): int
    {
        $demo = config('nad.demo');

        if ($this->option('reseed')) {
            $this->call('db:seed', [
                '--class' => 'Database\\Seeders\\DemoSeeder',
                '--force' => true,
            ]);
            $this->info('Demo database reseeded from config/nad.php (.env NAD_DEMO_*).');
            $this->newLine();
        }

        $this->table(
            ['Key', 'Value'],
            [
                ['Owner email', $demo['owner']['email']],
                ['Owner password', $demo['owner']['password']],
                ['Owner name', $demo['owner']['name']],
                ['Admin email', $demo['admin']['email']],
                ['Admin password', $demo['admin']['password']],
                ['Venue', $demo['venue']['name_en'].' / '.$demo['venue']['name_ar']],
                ['Staff PIN', $demo['staff_pin']],
                ['Manager', $demo['staff_manager_name']],
                ['Barista', $demo['staff_barista_name']],
                ['Pairing code', $demo['pairing_code']],
                ['Expose GET /api/v1/demo', $demo['expose'] ? 'yes' : 'no'],
            ]
        );

        $this->line('Edit Backend/.env → NAD_DEMO_* then: php artisan nad:demo --reseed');
        $this->line('API docs: '.url('/docs').'  |  Backend/docs/API.md');

        return self::SUCCESS;
    }
}
