<?php

namespace App\Notifications;

use App\Models\Order;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class OrderStatusUpdatedNotification extends Notification
{
    use Queueable;

    protected $order;
    protected $updatedBy;

    public function __construct(Order $order, ?User $updatedBy = null)
    {
        $this->order = $order;
        $this->updatedBy = $updatedBy;
    }

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        $actor = $this->updatedBy ? $this->updatedBy->name : 'Admin';

        return [
            'type' => 'order_status_updated',
            'title' => 'Order Status Updated',
            'message' => 'Your order ' . $this->order->order_number . ' is now ' . $this->order->status . '.',
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'status' => $this->order->status,
            'updated_by' => $actor,
        ];
    }
}
