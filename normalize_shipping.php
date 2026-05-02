<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Order;

// Update all orders with the new shipping rule:
// 2+ total quantity: FREE shipping
// 1 quantity: ₱50 shipping

$orders = Order::with('items')->get();

foreach ($orders as $order) {
    $totalQuantity = $order->items->sum('quantity');
    $oldShipping = $order->shipping_cost;
    
    // Determine new shipping cost
    $newShipping = ($totalQuantity >= 2) ? 0 : 50;
    
    // Only update if shipping changed
    if ($oldShipping != $newShipping) {
        $newTotal = $order->subtotal + $order->tax + $newShipping;
        $order->update([
            'shipping_cost' => $newShipping,
            'total_amount' => $newTotal,
        ]);
        echo "Order #{$order->order_number}: {$totalQuantity} total quantity → Shipping: ₱{$newShipping} (was ₱{$oldShipping}), Total: ₱{$newTotal}\n";
    }
}

echo "\nAll orders normalized.\n";
