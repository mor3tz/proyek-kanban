<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Task extends Model
{
    protected $fillable = [
        'title',
        'description',
        'column_id',
        'position',
        'due_date',
        'label',
        'label_color',
        'status',
        'priority',
        // 'task_count'
    ];


    // Mengubah tipe data 'due_date' menjadi datetime   
    protected $casts = [
        'due_date' => 'datetime',
    ];

    // Relasi dengan Column
    public function column(): BelongsTo
    {
        return $this->belongsTo(Column::class);
    }

    // Relasi Many-to-Many dengan User (assigned users)
    public function assignees(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'task_user');
    }


    // public function user(): BelongsTo
    // {
    //     return $this->belongsTo(User::class);
    // }
}
