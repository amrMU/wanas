<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'index')->name('home');
Route::inertia('/prayers', 'prayers')->name('prayers');
Route::inertia('/quran', 'quran')->name('quran');
Route::inertia('/radio', 'radio')->name('radio');
Route::inertia('/settings', 'settings')->name('settings');
Route::inertia('/wird', 'wird')->name('wird');
