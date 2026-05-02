<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use App\Notifications\OrderStatusUpdatedNotification;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct()
    {
        $this->middleware('admin');
    }

    public function index(Request $request)
    {
        $query = Order::query();

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where('order_number', 'like', "%{$search}%")
                ->orWhereHas('user', function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
        }

        $orders = $query->with('user', 'items.product')
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json($orders);
    }

    public function show($id)
    {
        $order = Order::with('user', 'items.product')->find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Order not found',
            ], 404);
        }

        return response()->json([
            'order' => $order,
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $order = Order::find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Order not found',
            ], 404);
        }

        $validated = $request->validate([
            'status' => 'required|in:pending,processing,completed,cancelled',
        ]);

        $order->update(['status' => $validated['status']]);

        if ($validated['status'] === 'completed') {
            $order->update(['completed_at' => now()]);
        }

        $order->loadMissing('user');
        if ($order->user) {
            $order->user->notify(new OrderStatusUpdatedNotification($order, $request->user()));
        }

        return response()->json([
            'message' => 'Order status updated',
            'order' => $order,
        ]);
    }

    public function getDashboardStats()
    {
        $totalOrders = Order::count();
        $totalRevenue = Order::where('payment_status', 'completed')->sum('total_amount');
        $pendingOrders = Order::where('status', 'pending')->count();
        $completedOrders = Order::where('status', 'completed')->count();
        $totalUsers = User::where(function ($query) {
            $query->whereNull('role')->orWhere('role', '!=', 'admin');
        })->count();

        // Monthly sales
        $monthlySales = Order::selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, COUNT(*) as count, SUM(total_amount) as revenue')
            ->where('payment_status', 'completed')
            ->groupBy('month')
            ->orderBy('month', 'desc')
            ->limit(12)
            ->get();

        return response()->json([
            'totalOrders' => $totalOrders,
            'totalRevenue' => $totalRevenue,
            'pendingOrders' => $pendingOrders,
            'completedOrders' => $completedOrders,
            'totalUsers' => $totalUsers,
            'monthlySales' => $monthlySales,
        ]);
    }

    public function getUsers()
    {
        $users = User::where(function ($query) {
            $query->whereNull('role')->orWhere('role', '!=', 'admin');
        })->with(['orders' => function ($query) {
            $query->select('id', 'user_id', 'total_amount');
        }])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                $ordersCount = $user->orders->count();
                $totalSpent = $user->orders->sum(function ($order) {
                    return (float) ($order->total_amount ?? 0);
                });

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role ?? 'Customer',
                    'ordersCount' => $ordersCount,
                    'totalSpent' => $totalSpent,
                ];
            });

        return response()->json([
            'data' => $users,
            'total' => $users->count(),
        ]);
    }

    public function deleteUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User not found',
            ], 404);
        }

        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'Admin users cannot be deleted',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'message' => 'User deleted successfully',
        ]);
    }
}
