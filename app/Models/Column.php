<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Column extends Model
{
    //
    protected $fillable = ['title', 'project_id', 'position'];

    // Relasi dengan Project
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    // Relasi dengan Task
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class)
        ->orderBy('position'); // Urutkan berdasarkan posisi
    }
}
