<?php

namespace Tests;

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\CachedState;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Foundation\Testing\WithCachedConfig;
use Illuminate\Foundation\Testing\WithCachedRoutes;
use Illuminate\Support\Env;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    private static ?string $fallbackEnvDirectory = null;

    /**
     * Create the application cleanly even when no .env file exists (e.g. CI),
     * preventing phpdotenv's suppressed file_get_contents() call from emitting
     * PHPUnit 13 warnings for every Laravel-booting test.
     *
     * @return Application
     */
    public function createApplication()
    {
        $app = require Application::inferBasePath().'/bootstrap/app.php';

        $this->traitsUsedByTest = class_uses_recursive(static::class);

        if (isset(CachedState::$cachedConfig, $this->traitsUsedByTest[WithCachedConfig::class])) {
            $markConfigCached = [$this, 'markConfigCached'];
            if (is_callable($markConfigCached)) {
                $markConfigCached($app);
            }
        }

        if (isset(CachedState::$cachedRoutes, $this->traitsUsedByTest[WithCachedRoutes::class])) {
            $markRoutesCached = [$this, 'markRoutesCached'];
            if (is_callable($markRoutesCached)) {
                $markRoutesCached($app);
            }
        }

        $envPath = $app->environmentPath();
        $envFile = $app->environmentFile();
        $environment = Env::get('APP_ENV');
        $hasEnvFile = is_file($envPath.DIRECTORY_SEPARATOR.$envFile)
            || (is_string($environment) && $environment !== '' && is_file($envPath.DIRECTORY_SEPARATOR.$envFile.'.'.$environment));

        $usedFallbackEnvPath = false;

        if (! $hasEnvFile) {
            $app->useEnvironmentPath(self::ensureFallbackEnvDirectory());
            $usedFallbackEnvPath = true;
        }

        try {
            $app->make(Kernel::class)->bootstrap();
        } finally {
            if ($usedFallbackEnvPath) {
                $app->useEnvironmentPath($app->basePath());
            }
        }

        return $app;
    }

    private static function ensureFallbackEnvDirectory(): string
    {
        if (self::$fallbackEnvDirectory !== null && is_file(self::$fallbackEnvDirectory.DIRECTORY_SEPARATOR.'.env')) {
            return self::$fallbackEnvDirectory;
        }

        $dir = sys_get_temp_dir().DIRECTORY_SEPARATOR.'thikana_test_env_'.getmypid();
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        file_put_contents($dir.DIRECTORY_SEPARATOR.'.env', "# Empty test environment fallback\n");
        self::$fallbackEnvDirectory = $dir;

        register_shutdown_function(static function () use ($dir): void {
            $envFile = $dir.DIRECTORY_SEPARATOR.'.env';
            if (is_file($envFile)) {
                @unlink($envFile);
            }
            if (is_dir($dir)) {
                @rmdir($dir);
            }
        });

        return $dir;
    }

    /**
     * Safety Guard Hook: Called by RefreshDatabase before any migration, rollback, or transaction occurs.
     * Note: Signature intentionally omits return type to remain strictly compatible with RefreshDatabase trait.
     */
    protected function beforeRefreshingDatabase()
    {
        $this->assertSafeTestDatabase();
    }

    /**
     * Safety Guard Hook: Runs during setUp after application initialization.
     */
    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSafeTestDatabase();
    }

    /**
     * Assert that the active database connection is strictly thikana_test.
     * Throws a RuntimeException immediately if pointing to development or production.
     */
    protected function assertSafeTestDatabase(): void
    {
        $connection = config('database.default');
        $database = config("database.connections.{$connection}.database");

        if ($database !== 'thikana_test') {
            throw new RuntimeException(
                "CRITICAL SAFETY VIOLATION: Test suite attempted to execute against database '{$database}' on connection '{$connection}'. ".
                "Tests may ONLY execute against dedicated test database 'thikana_test'. Execution terminated to protect data integrity."
            );
        }
    }
}
