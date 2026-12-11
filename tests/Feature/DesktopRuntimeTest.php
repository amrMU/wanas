<?php

use Illuminate\Console\Events\CommandStarting;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\File;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;

it('blocks desktop launch in Docker before the command installs dependencies', function () {
    File::shouldReceive('exists')->once()->with('/.dockerenv')->andReturn(true);

    expect(fn () => Event::dispatch(new CommandStarting('native:run', new ArrayInput([]), new BufferedOutput)))
        ->toThrow(RuntimeException::class, 'Run NativePHP on your desktop host, not inside Docker/Sail.');
});

it('allows desktop launch on the host without invoking Electron during the test', function () {
    File::shouldReceive('exists')->once()->with('/.dockerenv')->andReturn(false);

    Event::dispatch(new CommandStarting('native:run', new ArrayInput([]), new BufferedOutput));
});

it('does not restrict builds or ordinary Sail commands', function (string $command) {
    File::shouldReceive('exists')->never();

    Event::dispatch(new CommandStarting($command, new ArrayInput([]), new BufferedOutput));
})->with(['native:build', 'migrate', 'serve']);
