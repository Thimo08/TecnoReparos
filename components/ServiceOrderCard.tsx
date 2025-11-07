import React from 'react';
import { ServiceOrder, ServiceOrderStatus, PaymentMethod } from '../types';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { CurrencyDollarIcon } from './icons/CurrencyDollarIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';

interface ServiceOrderCardProps {
  order: ServiceOrder;
  onEdit: (order: ServiceOrder) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ServiceOrderStatus) => void;
  onPaymentUpdate: (id: string, updates: Partial<Pick<ServiceOrder, 'isPaid' | 'paymentMethod'>>) => void;
}

const statusColors: Record<ServiceOrderStatus, string> = {
  [ServiceOrderStatus.Pending]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [ServiceOrderStatus.InProgress]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  [ServiceOrderStatus.Completed]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  [ServiceOrderStatus.Canceled]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
};

export const ServiceOrderCard: React.FC<ServiceOrderCardProps> = ({ order, onEdit, onDelete, onStatusChange, onPaymentUpdate }) => {
  const handleLocalStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(order.id, e.target.value as ServiceOrderStatus);
  };
  
  const handleMarkAsPaid = () => {
    const updates: Partial<Pick<ServiceOrder, 'isPaid' | 'paymentMethod'>> = { isPaid: true };
    if (order.paymentMethod === PaymentMethod.Pending) {
        updates.paymentMethod = PaymentMethod.Cash; // Default to Cash if not set
    }
    onPaymentUpdate(order.id, updates);
  };

  const totalPartsCost = order.parts?.reduce((acc, part) => acc + (part.cost * part.quantityUsed), 0) || 0;
  const totalRequiredCost = order.requiredParts?.reduce((acc, part) => acc + (part.estimatedCost * part.quantity), 0) || 0;
  const totalCost = totalPartsCost + (order.serviceCost || 0);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 pr-2">{order.clientName}</h3>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[order.status]}`}>
            {order.status}
          </span>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Equipamento: {order.equipment}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-md">
          <strong className="block mb-1">Defeito:</strong> {order.defect}
        </p>

        {order.requiredParts && order.requiredParts.length > 0 && (
             <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Peças Necessárias (Orçamento):</h4>
                <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                    {order.requiredParts.map(part => (
                        <li key={part.id} className="flex justify-between">
                            <span>{part.quantity}x {part.name}</span>
                            <span>{formatCurrency(part.estimatedCost * part.quantity)}</span>
                        </li>
                    ))}
                </ul>
                <div className="flex justify-between text-sm font-medium mt-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-600">
                    <span>Custo Estimado Peças:</span>
                    <span>{formatCurrency(totalRequiredCost)}</span>
                </div>
            </div>
        )}

        {order.parts && order.parts.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Peças Utilizadas (do Estoque):</h4>
                <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                    {order.parts.map(part => (
                        <li key={part.itemId} className="flex justify-between">
                            <span>{part.quantityUsed}x {part.name}</span>
                            <span>{formatCurrency(part.cost * part.quantityUsed)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}

        {/* Financials Section */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 text-sm">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Financeiro (Final):</h4>
            <div className="space-y-2 text-slate-600 dark:text-slate-400">
                <div className="flex justify-between">
                    <span>Custo Peças (Utilizadas):</span>
                    <span className="font-medium">{formatCurrency(totalPartsCost)}</span>
                </div>
                 <div className="flex justify-between">
                    <span>Custo Serviço:</span>
                    <span className="font-medium">{formatCurrency(order.serviceCost || 0)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200 mt-2 pt-2 border-t border-dashed border-slate-300 dark:border-slate-600">
                    <span>Custo Total (Final):</span>
                    <span>{formatCurrency(totalCost)}</span>
                </div>
                 <div className="flex justify-between items-center mt-2">
                    <span className="text-slate-600 dark:text-slate-400">Pagamento:</span>
                    {order.isPaid ? (
                        <span className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            <CheckCircleIcon className="w-4 h-4" />
                            Pago ({order.paymentMethod})
                        </span>
                    ) : (
                        <span className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                           <CurrencyDollarIcon className="w-4 h-4" />
                           Pendente
                        </span>
                    )}
                </div>
            </div>
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-b-lg">
        <div className="flex justify-between items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[120px]">
             <label htmlFor={`status-select-${order.id}`} className="sr-only">Mudar Status</label>
             <select
                id={`status-select-${order.id}`}
                value={order.status}
                onChange={handleLocalStatusChange}
                className="w-full text-sm border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            >
                {Object.values(ServiceOrderStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
             {!order.isPaid && (
                <button 
                    onClick={handleMarkAsPaid}
                    className="p-2 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800 transition-colors"
                >
                    Marcar como Pago
                </button>
             )}
            <button
              onClick={() => onEdit(order)}
              className="p-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full"
              aria-label="Editar"
            >
              <EditIcon />
            </button>
            <button
              onClick={() => onDelete(order.id)}
              className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 rounded-full"
              aria-label="Excluir"
            >
              <TrashIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
