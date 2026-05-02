<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserAddress;
use Illuminate\Http\Request;

class UserAddressController extends Controller
{
    public function index(Request $request)
    {
        $addresses = $request->user()
            ->addresses()
            ->orderByDesc('is_default')
            ->latest()
            ->get();

        return response()->json([
            'addresses' => $addresses,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'phone' => 'required|string|max:50',
            'region' => 'required|string|max:255',
            'province' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'barangay' => 'required|string|max:255',
            'details' => 'nullable|string',
            'is_default' => 'sometimes|boolean',
        ]);

        $user = $request->user();
        $shouldBeDefault = ($validated['is_default'] ?? false) || !$user->addresses()->exists();

        if ($shouldBeDefault) {
            $user->addresses()->update(['is_default' => false]);
        }

        $address = $user->addresses()->create(array_merge(
            $validated,
            ['is_default' => $shouldBeDefault]
        ));

        return response()->json([
            'message' => 'Address added successfully',
            'address' => $address,
        ], 201);
    }

    public function update(Request $request, UserAddress $address)
    {
        $this->authorizeAddress($request, $address);

        $validated = $request->validate([
            'full_name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|required|string|max:50',
            'region' => 'sometimes|required|string|max:255',
            'province' => 'sometimes|required|string|max:255',
            'city' => 'sometimes|required|string|max:255',
            'barangay' => 'sometimes|required|string|max:255',
            'details' => 'nullable|string',
            'is_default' => 'sometimes|boolean',
        ]);

        if (($validated['is_default'] ?? false) === true) {
            $request->user()->addresses()->update(['is_default' => false]);
        }

        $address->update($validated);

        return response()->json([
            'message' => 'Address updated successfully',
            'address' => $address->fresh(),
        ]);
    }

    public function destroy(Request $request, UserAddress $address)
    {
        $this->authorizeAddress($request, $address);

        $wasDefault = $address->is_default;
        $address->delete();

        if ($wasDefault) {
            $nextAddress = $request->user()->addresses()->latest()->first();
            if ($nextAddress) {
                $nextAddress->update(['is_default' => true]);
            }
        }

        return response()->json([
            'message' => 'Address deleted successfully',
        ]);
    }

    public function setDefault(Request $request, UserAddress $address)
    {
        $this->authorizeAddress($request, $address);

        $user = $request->user();
        $user->addresses()->update(['is_default' => false]);
        $address->update(['is_default' => true]);

        return response()->json([
            'message' => 'Default address updated successfully',
            'address' => $address->fresh(),
        ]);
    }

    private function authorizeAddress(Request $request, UserAddress $address)
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403, 'You are not allowed to access this address.');
        }
    }
}
