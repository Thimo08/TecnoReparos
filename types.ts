export enum ServiceOrderStatus {
  Pending = 'Pendente',
  InProgress = 'Em Reparo',
  Completed = 'Concluído',
  Canceled = 'Cancelado'
}

export enum PaymentMethod {
  Pending = 'Pendente',
  Cash = 'Dinheiro',
  CreditCard = 'Cartão de Crédito',
  DebitCard = 'Cartão de Débito',
  Pix = 'Pix',
}

export interface ServiceOrderPart {
  itemId: string;
  quantityUsed: number;
  name: string; // Denormalized for display
  cost: number; // Denormalized cost at time of use
}

export interface RequiredPart {
  id: string;
  name: string;
  quantity: number;
  estimatedCost: number;
}

export interface ServiceOrder {
  id: string;
  clientName: string;
  equipment: string;
  defect: string;
  status: ServiceOrderStatus;
  technician: string;
  createdAt: string;
  parts?: ServiceOrderPart[];
  requiredParts?: RequiredPart[];
  serviceCost: number;
  paymentMethod: PaymentMethod;
  isPaid: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  cost: number;
  supplier?: string;
}
