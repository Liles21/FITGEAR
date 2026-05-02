<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // Create admin user
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@fitgear.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'phone' => '123-456-7890',
            'address' => '123 Admin Street, Admin City',
        ])->cart()->create();

        // Create sample customers
        for ($i = 1; $i <= 5; $i++) {
            User::create([
                'name' => "Customer $i",
                'email' => "customer{$i}@fitgear.com",
                'password' => Hash::make('password123'),
                'role' => 'customer',
                'phone' => "555-123-456{$i}",
                'address' => "{$i}00 Customer St, Customer City",
            ])->cart()->create();
        }
    }
}
