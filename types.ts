export enum TransactionType {
  IN = 'in',
  OUT = 'out',
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: TransactionType;
  quantity: number;
  unitCost: number;
  totalCost: number;
  supplier?: string;
  invoiceNumber?: string;
  productName?: string;
  customerName?: string;
}

export interface KardexEntry {
  id:string;
  date: string;
  description: string;
  
  inQuantity: number | null;
  inUnitCost: number | null;
  inTotalCost: number | null;

  outQuantity: number | null;
  outUnitCost: number | null;
  outTotalCost: number | null;

  balanceQuantity: number;
  balanceUnitCost: number;
  balanceTotalCost: number;
}

export interface Supplier {
  id: string;
  nit: string;
  name: string;
  phone?: string;
}

export interface Client {
  id: string;
  name: string;
  phone?: string;
}