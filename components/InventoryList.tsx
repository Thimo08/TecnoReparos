import React from 'react';
import { InventoryItem } from '../types';
import { InventoryItemCard } from './InventoryItemCard';

interface InventoryListProps {
  items: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

export const InventoryList: React.FC<InventoryListProps> = ({ items, onEdit, onDelete }) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <h3 className="text-lg font-medium text-slate-600 dark:text-slate-400">Nenhum item no estoque.</h3>
        <p className="text-slate-500 dark:text-slate-500 mt-1">Clique em "Novo Item" para adicionar ao inventário.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map(item => (
        <InventoryItemCard
          key={item.id}
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
