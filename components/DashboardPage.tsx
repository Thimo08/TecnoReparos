import React, { useState, useEffect } from 'react';
import { ServiceOrder, ServiceOrderStatus, InventoryItem, ServiceOrderPart, PaymentMethod } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Header } from './Header';
import { ServiceOrderList } from './ServiceOrderList';
import { ServiceOrderModal } from './ServiceOrderModal';
import { InventoryList } from './InventoryList';
import { InventoryModal } from './InventoryModal';
import { PlusIcon } from './icons/PlusIcon';
import { WrenchScrewdriverIcon } from './icons/WrenchScrewdriverIcon';
import { BoxIcon } from './icons/BoxIcon';
import type { Theme } from '../App';

interface DashboardPageProps {
  onLogout: () => void;
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
}

const initialServiceOrders: ServiceOrder[] = [
    {
        id: '1',
        clientName: 'João Silva',
        equipment: 'Notebook Dell Inspiron 15',
        defect: 'Não liga, sem sinal de vida.',
        status: ServiceOrderStatus.InProgress,
        technician: 'Carlos',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        parts: [
            { itemId: 'inv1', name: 'SSD 240GB Kingston', cost: 150.00, quantityUsed: 1 }
        ],
        requiredParts: [],
        serviceCost: 120.00,
        paymentMethod: PaymentMethod.Pix,
        isPaid: true
    },
    {
        id: '2',
        clientName: 'Maria Oliveira',
        equipment: 'PC Gamer (Custom)',
        defect: 'Placa de vídeo não dá vídeo, coolers giram no máximo.',
        status: ServiceOrderStatus.Pending,
        technician: 'Ana',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        parts: [],
        requiredParts: [
          { id: 'rp1', name: 'Placa de Vídeo RTX 3060', quantity: 1, estimatedCost: 1800 }
        ],
        serviceCost: 250.00,
        paymentMethod: PaymentMethod.Pending,
        isPaid: false
    },
    {
        id: '3',
        clientName: 'Pedro Santos',
        equipment: 'MacBook Pro 13"',
        defect: 'Teclado com algumas teclas sem funcionar.',
        status: ServiceOrderStatus.Completed,
        technician: 'Carlos',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        parts: [],
        requiredParts: [
            { id: 'rp2', name: 'Top Case com Teclado MacBook Pro', quantity: 1, estimatedCost: 650 }
        ],
        serviceCost: 350.00,
        paymentMethod: PaymentMethod.CreditCard,
        isPaid: true
    }
];

const initialInventory: InventoryItem[] = [
    {
        id: 'inv1',
        name: 'SSD 240GB Kingston',
        description: 'SSD Sata III para notebooks e desktops.',
        quantity: 11, // Initial 12, but one is used in OS #1
        cost: 150.00,
        supplier: 'Fornecedor Tech'
    },
    {
        id: 'inv2',
        name: 'Memória RAM 8GB DDR4',
        description: 'HyperX Fury, 2666MHz, para desktop.',
        quantity: 4,
        cost: 220.50,
        supplier: 'Importados PC'
    },
    {
        id: 'inv3',
        name: 'Tela 15.6" LED Slim',
        description: 'Tela de reposição para notebooks Dell, HP, etc.',
        quantity: 7,
        cost: 350.00,
        supplier: 'Telas & Cia'
    }
];


export const DashboardPage: React.FC<DashboardPageProps> = ({ onLogout, theme, setTheme }) => {
  // Service Orders State
  const [orders, setOrders] = useLocalStorage<ServiceOrder[]>('serviceOrders', []);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ServiceOrder | null>(null);

  // Inventory State
  const [inventory, setInventory] = useLocalStorage<InventoryItem[]>('inventoryItems', []);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // View State
  const [activeView, setActiveView] = useState<'orders' | 'inventory'>('orders');


  useEffect(() => {
    // Populate with initial data only if localStorage is empty
    const storedOrders = localStorage.getItem('serviceOrders');
    if (!storedOrders || JSON.parse(storedOrders).length === 0) {
      setOrders(initialServiceOrders);
    }
    const storedInventory = localStorage.getItem('inventoryItems');
    if(!storedInventory || JSON.parse(storedInventory).length === 0) {
        setInventory(initialInventory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Service Order Handlers ---
  const handleOpenOrderModal = (order: ServiceOrder | null = null) => {
    setEditingOrder(order);
    setIsOrderModalOpen(true);
  };

  const handleCloseOrderModal = () => {
    setIsOrderModalOpen(false);
    setEditingOrder(null);
  };

  const handleSaveOrder = (orderData: Omit<ServiceOrder, 'id' | 'createdAt' | 'technician'>) => {
    // --- Inventory Update Logic ---
    const newInventory = [...inventory];
    const oldParts = editingOrder?.parts ?? [];
    const newParts = orderData.parts ?? [];

    const partChanges = new Map<string, number>();

    // Credit back old parts to stock
    oldParts.forEach(part => {
        partChanges.set(part.itemId, (partChanges.get(part.itemId) || 0) + part.quantityUsed);
    });

    // Debit new parts from stock
    newParts.forEach(part => {
        partChanges.set(part.itemId, (partChanges.get(part.itemId) || 0) - part.quantityUsed);
    });
    
    // Apply the delta to inventory
    partChanges.forEach((quantityChange, itemId) => {
        const itemIndex = newInventory.findIndex(i => i.id === itemId);
        if (itemIndex !== -1) {
            newInventory[itemIndex] = {
                ...newInventory[itemIndex],
                quantity: newInventory[itemIndex].quantity + quantityChange
            };
        }
    });
    
    setInventory(newInventory);
    // --- End Inventory Update Logic ---

    if (editingOrder) {
      setOrders(orders.map(o => o.id === editingOrder.id ? { ...editingOrder, ...orderData } : o));
    } else {
      const newOrder: ServiceOrder = {
        ...orderData,
        id: new Date().getTime().toString(),
        createdAt: new Date().toISOString(),
        technician: 'Técnico Logado'
      };
      setOrders([...orders, newOrder]);
    }
    handleCloseOrderModal();
  };

  const handleDeleteOrder = (id: string) => {
    const orderToDelete = orders.find(o => o.id === id);
    if (!orderToDelete) return;

    if (window.confirm('Tem certeza que deseja excluir esta Ordem de Serviço?')) {
        // Return parts to inventory
        if (orderToDelete.parts && orderToDelete.parts.length > 0) {
            const newInventory = [...inventory];
            orderToDelete.parts.forEach(part => {
                const itemIndex = newInventory.findIndex(i => i.id === part.itemId);
                if(itemIndex !== -1) {
                    newInventory[itemIndex].quantity += part.quantityUsed;
                }
            });
            setInventory(newInventory);
        }
        setOrders(orders.filter(o => o.id !== id));
    }
  };

  const handleStatusChange = (id: string, newStatus: ServiceOrderStatus) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
  };

  const handlePaymentUpdate = (id: string, updates: Partial<Pick<ServiceOrder, 'isPaid' | 'paymentMethod'>>) => {
    setOrders(orders.map(o => o.id === id ? { ...o, ...updates } : o));
  };
  
  // --- Inventory Handlers ---
  const handleOpenInventoryModal = (item: InventoryItem | null = null) => {
    setEditingItem(item);
    setIsInventoryModalOpen(true);
  };

  const handleCloseInventoryModal = () => {
    setIsInventoryModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveItem = (item: Omit<InventoryItem, 'id'>) => {
    if (editingItem) {
        setInventory(inventory.map(i => i.id === editingItem.id ? {...editingItem, ...item} : i));
    } else {
        const newItem: InventoryItem = {
            ...item,
            id: `inv-${new Date().getTime().toString()}`,
        };
        setInventory([...inventory, newItem]);
    }
    handleCloseInventoryModal();
  };
  
  const handleDeleteItem = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este item do estoque?')) {
        setInventory(inventory.filter(i => i.id !== id));
    }
  };


  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const sortedInventory = [...inventory].sort((a,b) => a.name.localeCompare(b.name));

  const TabButton: React.FC<{
    isActive: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
  }> = ({ isActive, onClick, icon, label }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        isActive
          ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300'
          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="min-h-screen w-full">
      <Header onLogout={onLogout} theme={theme} setTheme={setTheme} />
      <main className="container mx-auto p-4 md:p-8">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <div className="flex items-center bg-slate-200 dark:bg-slate-800 p-1 rounded-lg">
            <TabButton
                isActive={activeView === 'orders'}
                onClick={() => setActiveView('orders')}
                icon={<WrenchScrewdriverIcon className="w-5 h-5" />}
                label="Ordens de Serviço"
            />
            <TabButton
                isActive={activeView === 'inventory'}
                onClick={() => setActiveView('inventory')}
                icon={<BoxIcon className="w-5 h-5" />}
                label="Estoque"
            />
          </div>
          {activeView === 'orders' ? (
              <button
                onClick={() => handleOpenOrderModal()}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
                <span className="hidden md:inline">Nova O.S.</span>
              </button>
          ) : (
             <button
                onClick={() => handleOpenInventoryModal()}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
                <span className="hidden md:inline">Novo Item</span>
              </button>
          )}
        </div>

        {activeView === 'orders' ? (
            <ServiceOrderList 
                orders={sortedOrders}
                onEdit={handleOpenOrderModal}
                onDelete={handleDeleteOrder}
                onStatusChange={handleStatusChange}
                onPaymentUpdate={handlePaymentUpdate}
            />
        ) : (
            <InventoryList
                items={sortedInventory}
                onEdit={handleOpenInventoryModal}
                onDelete={handleDeleteItem}
            />
        )}
      </main>

      {isOrderModalOpen && (
        <ServiceOrderModal
          order={editingOrder}
          onClose={handleCloseOrderModal}
          onSave={handleSaveOrder}
          inventory={inventory}
        />
      )}
      {isInventoryModalOpen && (
        <InventoryModal
          item={editingItem}
          onClose={handleCloseInventoryModal}
          onSave={handleSaveItem}
        />
      )}
    </div>
  );
};
