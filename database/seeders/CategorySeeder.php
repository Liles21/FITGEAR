<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $categories = [
            [
                'name' => 'Strength Equipment',
                'slug' => 'strength-equipment',
                'description' => 'Heavy lifting equipment including dumbbells, barbells, weight plates, and benches',
            ],
            [
                'name' => 'Cardio Equipment',
                'slug' => 'cardio-equipment',
                'description' => 'Treadmills, stationary bikes, ellipticals, and rowing machines for cardio workouts',
            ],
            [
                'name' => 'Fitness Accessories',
                'slug' => 'fitness-accessories',
                'description' => 'Yoga mats, resistance bands, kettlebells, and other training accessories',
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
