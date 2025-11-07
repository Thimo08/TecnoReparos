import React from 'react';
import { InventoryItem } from '../types';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';

interface InventoryItemCardProps {
  item: InventoryItem;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

export const InventoryItemCard: React.FC<InventoryItemCardProps> = ({ item, onEdit, onDelete }) => {
  const isLowStock = item.quantity <= 5;

  const quantityColor = isLowStock
    ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 pr-2">{item.name}</h3>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${quantityColor}`}>
            Qtd: {item.quantity}
          </span>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Custo: {formatCurrency(item.cost)} / un.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-md min-h-[6rem]">
          {item.description}
        </p>
        {item.supplier && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">
            Fornecedor: {item.supplier}
          </p>
        )}
      </div>
      <div className="border-t border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-b-lg">
        <div className="flex justify-end items-center gap-2">
          <button
            onClick={() => onEdit(item)}
            className="p-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full"
            aria-label="Editar"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 rounded-full"
            aria-label="Excluir"
          >
            <TrashIcon />
          </button>
        </div>
      </div>
    </div>
  );
};
