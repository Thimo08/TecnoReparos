import React, { useState, useEffect, useRef } from 'react';
import { InventoryItem } from '../types';
import { XIcon } from './icons/XIcon';

interface InventoryModalProps {
  item: InventoryItem | null;
  onClose: () => void;
  onSave: (item: Omit<InventoryItem, 'id'>) => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({ item, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [cost, setCost] = useState(0);
  const [supplier, setSupplier] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (item) {
      setName(item.name);
      setDescription(item.description);
      setQuantity(item.quantity);
      setCost(item.cost);
      setSupplier(item.supplier || '');
    } else {
        // Reset form for new item
        setName('');
        setDescription('');
        setQuantity(0);
        setCost(0);
        setSupplier('');
    }
  }, [item]);
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && e.target === modalRef.current) onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || quantity < 0 || cost < 0) return;
    onSave({ name, description, quantity, cost, supplier });
  };
  
  const FormInput: React.FC<{id: string, label: string, value: string | number, onChange: (val: any) => void, required?: boolean, type?: string, step?: string}> = 
  ({id, label, value, onChange, required=false, type="text", step}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={(e) => onChange(type === 'number' ? e.target.valueAsNumber || 0 : e.target.value)}
            required={required}
            step={step}
            min="0"
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
        />
    </div>
  );

  return (
    <div
      ref={modalRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg m-4 transform transition-all">
        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {item ? 'Editar Item do Estoque' : 'Novo Item no Estoque'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <FormInput id="name" label="Nome do Item" value={name} onChange={setName} required />
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Descrição</label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormInput id="quantity" label="Quantidade" value={quantity} onChange={setQuantity} required type="number" />
                 <FormInput id="cost" label="Custo (R$)" value={cost} onChange={setCost} required type="number" step="0.01" />
            </div>
            <FormInput id="supplier" label="Fornecedor (Opcional)" value={supplier} onChange={setSupplier} />
          </div>
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-700/50 flex justify-end gap-3 rounded-b-lg">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-offset-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-offset-slate-800"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
