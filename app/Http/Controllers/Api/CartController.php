<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $cart = $user->cart;

        if (!$cart) {
            $cart = $user->cart()->create();
        }

        $cart->load('items.product');

        return response()->json([
            'cart' => $cart,
        ]);
    }

    public function addItem(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $user = $request->user();
        $cart = $user->cart;

        if (!$cart) {
            $cart = $user->cart()->create();
        }

        $product = Product::find($validated['product_id']);

        if (!$product || !$product->is_active) {
            return response()->json([
                'message' => 'Product not found or inactive',
            ], 404);
        }

        if ($product->stock < $validated['quantity']) {
            return response()->json([
                'message' => 'Insufficient stock',
            ], 400);
        }

        $cartItem = $cart->items()->where('product_id', $validated['product_id'])->first();

        if ($cartItem) {
            $cartItem->quantity += $validated['quantity'];
            $cartItem->save();
        } else {
            $cart->items()->create([
                'product_id' => $validated['product_id'],
                'quantity' => $validated['quantity'],
                'price' => $product->price,
            ]);
        }

        $this->updateCartTotal($cart);

        return response()->json([
            'message' => 'Item added to cart',
            'cart' => $cart->load('items.product'),
        ]);
    }

    public function updateItem(Request $request, $itemId)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $user = $request->user();
        $cart = $user->cart;

        if (!$cart) {
            return response()->json([
                'message' => 'Cart not found',
            ], 404);
        }

        $cartItem = $cart->items()->find($itemId);

        if (!$cartItem) {
            return response()->json([
                'message' => 'Cart item not found',
            ], 404);
        }

        $cartItem->quantity = $validated['quantity'];
        $cartItem->save();

        $this->updateCartTotal($cart);

        return response()->json([
            'message' => 'Cart item updated',
            'cart' => $cart->load('items.product'),
        ]);
    }

    public function removeItem(Request $request, $itemId)
    {
        $user = $request->user();
        $cart = $user->cart;

        if (!$cart) {
            return response()->json([
                'message' => 'Cart not found',
            ], 404);
        }

        $cartItem = $cart->items()->find($itemId);

        if (!$cartItem) {
            return response()->json([
                'message' => 'Cart item not found',
            ], 404);
        }

        $cartItem->delete();

        $this->updateCartTotal($cart);

        return response()->json([
            'message' => 'Item removed from cart',
            'cart' => $cart->load('items.product'),
        ]);
    }

    public function clearCart(Request $request)
    {
        $user = $request->user();
        $cart = $user->cart;

        if (!$cart) {
            $cart = $user->cart()->create();
        }

        $cart->items()->delete();
        $cart->update(['total_amount' => 0]);

        return response()->json([
            'message' => 'Cart cleared',
            'cart' => $cart->load('items.product'),
        ]);
    }

    private function updateCartTotal(Cart $cart)
    {
        $total = $cart->items()->sum(DB::raw('quantity * price'));
        $cart->update(['total_amount' => $total]);
    }
}
