import React, { useState, useEffect, useRef } from 'react';
import { ServiceOrder, ServiceOrderStatus, ServiceOrderPart, InventoryItem, PaymentMethod, RequiredPart } from '../types';
import { XIcon } from './icons/XIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ServiceOrderModalProps {
  order: ServiceOrder | null;
  onClose: () => void;
  onSave: (order: Omit<ServiceOrder, 'id' | 'createdAt' | 'technician'>) => void;
  inventory: InventoryItem[];
}

export const ServiceOrderModal: React.FC<ServiceOrderModalProps> = ({ order, onClose, onSave, inventory }) => {
  const [clientName, setClientName] = useState('');
  const [equipment, setEquipment] = useState('');
  const [defect, setDefect] = useState('');
  const [status, setStatus] = useState<ServiceOrderStatus>(ServiceOrderStatus.Pending);
  
  // State for parts used from inventory
  const [parts, setParts] = useState<ServiceOrderPart[]>([]);
  
  // State for required parts (quote)
  const [requiredParts, setRequiredParts] = useState<RequiredPart[]>([]);
  const [newRequiredPartName, setNewRequiredPartName] = useState('');
  const [newRequiredPartQty, setNewRequiredPartQty] = useState(1);
  const [newRequiredPartCost, setNewRequiredPartCost] = useState(0);


  // Financial State
  const [serviceCost, setServiceCost] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.Pending);
  const [isPaid, setIsPaid] = useState(false);

  // State for adding new parts from inventory
  const [partToAdd, setPartToAdd] = useState<string>('');
  const [quantityToAdd, setQuantityToAdd] = useState<number>(1);
  
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (order) {
      setClientName(order.clientName);
      setEquipment(order.equipment);
      setDefect(order.defect);
      setStatus(order.status);
      setParts(order.parts || []);
      setRequiredParts(order.requiredParts || []);
      setServiceCost(order.serviceCost || 0);
      setPaymentMethod(order.paymentMethod || PaymentMethod.Pending);
      setIsPaid(order.isPaid || false);
    } else {
      // Reset form for new order
      setClientName('');
      setEquipment('');
      setDefect('');
      setStatus(ServiceOrderStatus.Pending);
      setParts([]);
      setRequiredParts([]);
      setServiceCost(0);
      setPaymentMethod(PaymentMethod.Pending);
      setIsPaid(false);
    }
    setPartToAdd('');
    setQuantityToAdd(1);
    setNewRequiredPartName('');
    setNewRequiredPartQty(1);
    setNewRequiredPartCost(0);
  }, [order]);
  
  // Close modal on escape key press
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Close modal on outside click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && e.target === modalRef.current) {
        onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !equipment || !defect) return;
    onSave({ clientName, equipment, defect, status, parts, requiredParts, serviceCost, paymentMethod, isPaid });
  };

  const handleAddPart = () => {
    if (!partToAdd || quantityToAdd <= 0) return;

    const inventoryItem = inventory.find(i => i.id === partToAdd);
    if (!inventoryItem) return;

    const existingPart = parts.find(p => p.itemId === partToAdd);
    const currentUsed = existingPart ? existingPart.quantityUsed : 0;
    
    // Fix: Cannot find name 'editingOrder'. Changed to 'order' which is passed as a prop.
    const availableStock = inventoryItem.quantity + (order?.parts?.find(p => p.itemId === partToAdd)?.quantityUsed || 0);

    if (quantityToAdd > (availableStock - currentUsed)) {
        alert(`Estoque insuficiente. Quantidade disponível de "${inventoryItem.name}" para esta O.S.: ${availableStock - currentUsed}`);
        return;
    }

    if (existingPart) {
      setParts(parts.map(p => p.itemId === partToAdd ? {...p, quantityUsed: p.quantityUsed + quantityToAdd } : p));
    } else {
      const newPart: ServiceOrderPart = {
        itemId: inventoryItem.id,
        name: inventoryItem.name,
        cost: inventoryItem.cost,
        quantityUsed: quantityToAdd,
      };
      setParts([...parts, newPart]);
    }
    setPartToAdd('');
    setQuantityToAdd(1);
  };

  const handleRemovePart = (itemId: string) => {
    setParts(parts.filter(p => p.itemId !== itemId));
  };

  const handleAddRequiredPart = () => {
    if (!newRequiredPartName.trim() || newRequiredPartQty <= 0) return;
    const newPart: RequiredPart = {
      id: `req-${new Date().getTime()}`,
      name: newRequiredPartName.trim(),
      quantity: newRequiredPartQty,
      estimatedCost: newRequiredPartCost,
    };
    setRequiredParts([...requiredParts, newPart]);
    setNewRequiredPartName('');
    setNewRequiredPartQty(1);
    setNewRequiredPartCost(0);
  };

  const handleRemoveRequiredPart = (id: string) => {
    setRequiredParts(requiredParts.filter(p => p.id !== id));
  };
  
  const FormInput: React.FC<{id: string, label: string, value: string | number, onChange: (val: any) => void, required?: boolean, type?: string, step?: string, min?: string}> = 
  ({id, label, value, onChange, required=false, type="text", step, min}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={(e) => onChange(type === 'number' ? e.target.valueAsNumber || 0 : e.target.value)}
            required={required}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            step={step}
            min={min}
        />
    </div>
  );

  const totalPartsCost = parts.reduce((acc, part) => acc + part.cost * part.quantityUsed, 0);
  const totalCost = totalPartsCost + serviceCost;

  return (
    <div
      ref={modalRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {order ? 'Editar Ordem de Serviço' : 'Nova Ordem de Serviço'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto">
          <div className="p-6 space-y-4">
            <h3 className="font-medium text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700 pb-2">Dados do Cliente e Equipamento</h3>
            <FormInput id="clientName" label="Nome do Cliente" value={clientName} onChange={setClientName} required />
            <FormInput id="equipment" label="Equipamento" value={equipment} onChange={setEquipment} required />
            <div>
              <label htmlFor="defect" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Defeito</label>
              <textarea
                id="defect"
                rows={3}
                value={defect}
                onChange={(e) => setDefect(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
             <div>
                <label htmlFor="status" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Status do Serviço</label>
                <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ServiceOrderStatus)}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white dark:bg-slate-700"
                >
                    {Object.values(ServiceOrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            
            {/* Required Parts (Quote) Section */}
            <div className="space-y-4 rounded-md border border-slate-200 dark:border-slate-700 p-4">
                <h3 className="font-medium text-slate-800 dark:text-slate-200">Peças Necessárias (Orçamento)</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 items-end gap-2">
                    <div className="md:col-span-2">
                        <label htmlFor="req-part-name" className="text-sm font-medium text-slate-700 dark:text-slate-300">Nome da Peça</label>
                        <input id="req-part-name" type="text" value={newRequiredPartName} onChange={e => setNewRequiredPartName(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm" />
                    </div>
                     <div>
                        <label htmlFor="req-part-qty" className="text-sm font-medium text-slate-700 dark:text-slate-300">Qtd.</label>
                        <input id="req-part-qty" type="number" min="1" value={newRequiredPartQty} onChange={e => setNewRequiredPartQty(parseInt(e.target.value, 10) || 1)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="req-part-cost" className="text-sm font-medium text-slate-700 dark:text-slate-300">Custo Est.</label>
                        <input id="req-part-cost" type="number" min="0" step="0.01" value={newRequiredPartCost} onChange={e => setNewRequiredPartCost(parseFloat(e.target.value) || 0)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm" />
                    </div>
                </div>
                <button type="button" onClick={handleAddRequiredPart} className="w-full px-3 py-2 text-sm font-medium text-white bg-primary-600 rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-offset-slate-800 disabled:opacity-50" disabled={!newRequiredPartName.trim()}>
                    Adicionar à Lista de Orçamento
                </button>
                {requiredParts.length > 0 && (
                  <ul className="divide-y divide-slate-200 dark:divide-slate-700 pt-2">
                    {requiredParts.map(part => (
                      <li key={part.id} className="flex justify-between items-center py-2 text-sm">
                        <span className="text-slate-700 dark:text-slate-300">{part.quantity}x {part.name} ({new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(part.estimatedCost)}/un)</span>
                        <button type="button" onClick={() => handleRemoveRequiredPart(part.id)} className="p-1 text-slate-400 hover:text-red-500 rounded-full">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
            </div>

            {/* Used Parts from Inventory Section */}
            <div className="space-y-4 rounded-md border border-slate-200 dark:border-slate-700 p-4">
              <h3 className="font-medium text-slate-800 dark:text-slate-200">Peças Utilizadas (do Estoque)</h3>
              <div className="flex items-end gap-2">
                <div className="flex-grow">
                  <label htmlFor="part-select" className="text-sm font-medium text-slate-700 dark:text-slate-300">Peça</label>
                  <select 
                      id="part-select"
                      value={partToAdd}
                      onChange={(e) => setPartToAdd(e.target.value)}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white dark:bg-slate-700"
                  >
                      <option value="">Selecione...</option>
                      {inventory.map(item => {
                          const originalStock = item.quantity + (order?.parts?.find(p => p.itemId === item.id)?.quantityUsed || 0);
                          const currentUsed = parts.find(p => p.itemId === item.id)?.quantityUsed || 0;
                          const available = originalStock - currentUsed;
                          if (available <= 0 && item.id !== partToAdd) return null;
                          return (
                            <option key={item.id} value={item.id}>
                              {item.name} ({available} disp.)
                            </option>
                          );
                      })}
                  </select>
                </div>
                <div>
                  <label htmlFor="part-quantity" className="text-sm font-medium text-slate-700 dark:text-slate-300">Qtd.</label>
                  <input 
                      type="number"
                      id="part-quantity"
                      value={quantityToAdd}
                      onChange={(e) => setQuantityToAdd(parseInt(e.target.value, 10) || 1)}
                      min="1"
                      className="mt-1 block w-20 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
                <button 
                  type="button" 
                  onClick={handleAddPart} 
                  className="px-3 py-2 text-sm font-medium text-white bg-primary-600 rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:focus:ring-offset-slate-800 disabled:opacity-50"
                  disabled={!partToAdd}
                >
                  Usar do Estoque
                </button>
              </div>
              
              <div className="space-y-2 pt-2">
                {parts.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-2">Nenhuma peça do estoque utilizada.</p>
                ) : (
                  <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                    {parts.map((part) => (
                      <li key={part.itemId} className="flex justify-between items-center py-2 text-sm">
                        <span className="text-slate-700 dark:text-slate-300">{part.quantityUsed}x {part.name}</span>
                        <button type="button" onClick={() => handleRemovePart(part.itemId)} className="p-1 text-slate-400 hover:text-red-500 rounded-full">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

             {/* Financials Section */}
            <div className="space-y-4 rounded-md border border-slate-200 dark:border-slate-700 p-4">
                 <h3 className="font-medium text-slate-800 dark:text-slate-200">Financeiro</h3>
                 <FormInput id="serviceCost" label="Custo do Serviço (R$)" value={serviceCost} onChange={setServiceCost} required type="number" step="0.01" min="0" />
                 <div>
                    <label htmlFor="paymentMethod" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Método de Pagamento</label>
                    <select
                        id="paymentMethod"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-white dark:bg-slate-700"
                    >
                        {Object.values(PaymentMethod).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="flex items-center justify-between">
                     <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Total (Final): <span className="font-bold text-lg text-slate-800 dark:text-slate-100">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalCost)}</span></span>
                    <div className="flex items-center">
                        <input
                            id="isPaid"
                            type="checkbox"
                            checked={isPaid}
                            onChange={(e) => setIsPaid(e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                        />
                        <label htmlFor="isPaid" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">
                           Pago
                        </label>
                    </div>
                </div>
            </div>
          </div>
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-700/50 flex justify-end gap-3 rounded-b-lg sticky bottom-0">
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
