<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $products = [
            // Strength Equipment
            [
                'category_id' => 1,
                'name' => 'Adjustable Dumbbell Set',
                'slug' => 'adjustable-dumbbell-set',
                'description' => 'Complete adjustable dumbbell set from 10-50 lbs with easy adjustment mechanism',
                'specifications' => 'Weight range: 10-50 lbs, Adjustable in 5 lb increments, Includes carrying case',
                'price' => 199.99,
                'stock' => 15,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Adjustable+Dumbbell+Set',
            ],
            [
                'category_id' => 1,
                'name' => 'Olympic Weight Barbell',
                'slug' => 'olympic-weight-barbell',
                'description' => 'Professional grade Olympic barbell for heavy lifting',
                'specifications' => 'Weight: 45 lbs, Length: 7.2 ft, Load capacity: 1000 lbs',
                'price' => 129.99,
                'stock' => 20,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Olympic+Barbell',
            ],
            [
                'category_id' => 1,
                'name' => 'Weight Plates Set (100 lbs)',
                'slug' => 'weight-plates-set-100lbs',
                'description' => '100 lbs of quality weight plates for strength training',
                'specifications' => 'Total weight: 100 lbs, Multiple plate sizes, Cast iron construction',
                'price' => 89.99,
                'stock' => 25,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Weight+Plates+Set',
            ],
            [
                'category_id' => 1,
                'name' => 'Adjustable Weight Bench',
                'slug' => 'adjustable-weight-bench',
                'description' => 'Multifunctional weight bench with adjustable back and seat',
                'specifications' => 'Incline/Decline/Flat positions, Weight capacity: 400 lbs',
                'price' => 179.99,
                'stock' => 12,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Weight+Bench',
            ],

            // Cardio Equipment
            [
                'category_id' => 2,
                'name' => 'Electric Treadmill Pro',
                'slug' => 'electric-treadmill-pro',
                'description' => 'Commercial grade electric treadmill with advanced features',
                'specifications' => 'Max speed: 12 mph, Incline: 0-15%, Display: Digital console',
                'price' => 799.99,
                'stock' => 5,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Treadmill+Pro',
            ],
            [
                'category_id' => 2,
                'name' => 'Stationary Exercise Bike',
                'slug' => 'stationary-exercise-bike',
                'description' => 'Magnetic resistance stationary bike for smooth cycling',
                'specifications' => 'Resistance levels: 16, Seat adjustable, Weight capacity: 300 lbs',
                'price' => 349.99,
                'stock' => 8,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Exercise+Bike',
            ],
            [
                'category_id' => 2,
                'name' => 'Rowing Machine',
                'slug' => 'rowing-machine',
                'description' => 'Full body rowing machine for complete cardio workout',
                'specifications' => 'Resistance: Air, Dual rail system, Display: Metrics console',
                'price' => 599.99,
                'stock' => 6,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Rowing+Machine',
            ],

            // Fitness Accessories
            [
                'category_id' => 3,
                'name' => 'Premium Yoga Mat',
                'slug' => 'premium-yoga-mat',
                'description' => 'Non-slip premium yoga mat with carrying strap',
                'specifications' => 'Material: Natural rubber, Thickness: 6mm, Length: 72 inches',
                'price' => 49.99,
                'stock' => 50,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Yoga+Mat',
            ],
            [
                'category_id' => 3,
                'name' => 'Resistance Band Set',
                'slug' => 'resistance-band-set',
                'description' => 'Set of 5 resistance bands for all fitness levels',
                'specifications' => 'Band resistance: Light to Heavy, Includes carrying bag',
                'price' => 29.99,
                'stock' => 60,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Resistance+Bands',
            ],
            [
                'category_id' => 3,
                'name' => 'Cast Iron Kettlebell (20kg)',
                'slug' => 'cast-iron-kettlebell-20kg',
                'description' => 'Heavy duty cast iron kettlebell for strength training',
                'specifications' => 'Weight: 20 kg, Handle type: Welded, Material: Cast iron',
                'price' => 59.99,
                'stock' => 40,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Kettlebell+20kg',
            ],
            [
                'category_id' => 3,
                'name' => 'Jump Rope Professional',
                'slug' => 'jump-rope-professional',
                'description' => 'Speed jump rope for cardio and coordination training',
                'specifications' => 'Material: Steel cable with foam handles, Adjustable length',
                'price' => 19.99,
                'stock' => 100,
                'is_active' => true,
                'image' => 'https://via.placeholder.com/800x600.png?text=Jump+Rope',
            ],
        ];

        foreach ($products as $product) {
            Product::updateOrCreate(
                ['slug' => $product['slug']],
                $product
            );
        }
    }
}
