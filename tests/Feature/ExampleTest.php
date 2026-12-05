<?php

test('returns a successful response', function () {
    $response = $this->get(route('home'));

    $response->assertOk();
});

test('renders each static Wanas page', function (string $routeName) {
    $response = $this->get(route($routeName));

    $response->assertOk();
})->with([
    'prayers' => 'prayers',
    'quran' => 'quran',
    'radio' => 'radio',
    'settings' => 'settings',
    'wird' => 'wird',
]);
