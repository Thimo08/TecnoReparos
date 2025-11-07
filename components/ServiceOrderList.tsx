
import React from 'react';
import { ServiceOrder, ServiceOrderStatus, PaymentMethod } from '../types';
import { ServiceOrderCard } from './ServiceOrderCard';

interface ServiceOrderListProps {
  orders: ServiceOrder[];
  onEdit: (order: ServiceOrder) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ServiceOrderStatus) => void;
  onPaymentUpdate: (id: string, updates: Partial<Pick<ServiceOrder, 'isPaid' | 'paymentMethod'>>) => void;
}

export const ServiceOrderList: React.FC<ServiceOrderListProps> = ({ orders, onEdit, onDelete, onStatusChange, onPaymentUpdate }) => {
  if (orders.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400">Nenhuma Ordem de Serviço encontrada.</h3>
        <p className="text-slate-500 dark:text-slate-500 mt-1">Clique em "Nova O.S." para cadastrar a primeira.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {orders.map(order => (
        <ServiceOrderCard
          key={order.id}
          order={order}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onPaymentUpdate={onPaymentUpdate}
        />
      ))}
    </div>
  );
};