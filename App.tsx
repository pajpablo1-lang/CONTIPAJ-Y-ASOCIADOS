import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Transaction, TransactionType, KardexEntry, Supplier, Client } from './types';
import { InventorySummary } from './components/InventorySummary';
import { TransactionForm } from './components/TransactionForm';
import { KardexTable } from './components/KardexTable';
import { ConfirmationDialog } from './components/ConfirmationDialog';
import { Toast } from './components/Toast';
import { PurchasesModule } from './components/PurchasesModule';
import { SalesModule } from './components/SalesModule';
import { SuppliersModule } from './components/SuppliersModule';
import { ClientsModule } from './components/ClientsModule';

type View = 'kardex' | 'purchases' | 'sales' | 'suppliers' | 'clients';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedTransactions = localStorage.getItem('inventoryTransactions');
    return savedTransactions ? JSON.parse(savedTransactions) : [];
  });
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const savedSuppliers = localStorage.getItem('inventorySuppliers');
    return savedSuppliers ? JSON.parse(savedSuppliers) : [];
  });
  const [clients, setClients] = useState<Client[]>(() => {
    const savedClients = localStorage.getItem('inventoryClients');
    return savedClients ? JSON.parse(savedClients) : [];
  });
  const [kardexEntries, setKardexEntries] = useState<KardexEntry[]>([]);
  const [activeView, setActiveView] = useState<View>('kardex');
  
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{id: string, type: 'transaction' | 'supplier' | 'client'} | null>(null);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  const calculateKardex = useCallback((transactions: Transaction[]): KardexEntry[] => {
    const sortedTransactions = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let balanceQuantity = 0;
    let balanceTotalCost = 0;
    let balanceUnitCost = 0;

    return sortedTransactions.map((tx): KardexEntry => {
      if (tx.type === TransactionType.IN) {
        balanceQuantity += tx.quantity;
        balanceTotalCost += tx.totalCost;
        balanceUnitCost = balanceQuantity > 0 ? balanceTotalCost / balanceQuantity : 0;
        
        return {
          id: tx.id,
          date: tx.date,
          description: tx.description,
          inQuantity: tx.quantity,
          inUnitCost: tx.unitCost,
          inTotalCost: tx.totalCost,
          outQuantity: null,
          outUnitCost: null,
          outTotalCost: null,
          balanceQuantity,
          balanceUnitCost,
          balanceTotalCost,
        };
      } else { // TransactionType.OUT
        const costOfSale = tx.quantity * balanceUnitCost;
        balanceQuantity -= tx.quantity;
        balanceTotalCost -= costOfSale;

        return {
          id: tx.id,
          date: tx.date,
          description: tx.description,
          inQuantity: null,
          inUnitCost: null,
          inTotalCost: null,
          outQuantity: tx.quantity,
          outUnitCost: balanceUnitCost,
          outTotalCost: costOfSale,
          balanceQuantity,
          balanceUnitCost,
          balanceTotalCost,
        };
      }
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('inventoryTransactions', JSON.stringify(transactions));
    const newKardexEntries = calculateKardex(transactions);
    setKardexEntries(newKardexEntries);
  }, [transactions, calculateKardex]);

  useEffect(() => {
    localStorage.setItem('inventorySuppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('inventoryClients', JSON.stringify(clients));
  }, [clients]);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id' | 'totalCost'>) => {
    const currentCost = newTx.type === TransactionType.IN 
        ? newTx.unitCost 
        : (kardexEntries[kardexEntries.length - 1]?.balanceUnitCost || 0);

    const transaction: Transaction = {
      ...newTx,
      id: uuidv4(),
      unitCost: currentCost,
      totalCost: currentCost * newTx.quantity,
    };
    setTransactions(prev => [...prev, transaction]);
    showToast('Transacción agregada con éxito.', 'success');
  };

  const handleDeleteRequest = (id: string, type: 'transaction' | 'supplier' | 'client') => {
    setItemToDelete({id, type});
    setDialogOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      if(itemToDelete.type === 'transaction'){
        setTransactions(prev => prev.filter(tx => tx.id !== itemToDelete.id));
        showToast('Transacción eliminada.', 'success');
      } else if (itemToDelete.type === 'supplier'){
        setSuppliers(prev => prev.filter(s => s.id !== itemToDelete.id));
        showToast('Proveedor eliminado.', 'success');
      } else if (itemToDelete.type === 'client'){
        setClients(prev => prev.filter(c => c.id !== itemToDelete.id));
        showToast('Cliente eliminado.', 'success');
      }
      setItemToDelete(null);
    }
  };

  const handleAddSupplier = (supplier: Omit<Supplier, 'id'>) => {
    const newSupplier = { ...supplier, id: uuidv4() };
    setSuppliers(prev => [...prev, newSupplier]);
    showToast('Proveedor agregado con éxito.', 'success');
  };
  
  const handleUpdateSupplier = (updatedSupplier: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === updatedSupplier.id ? updatedSupplier : s));
    showToast('Proveedor actualizado con éxito.', 'success');
  };

  const handleAddClient = (client: Omit<Client, 'id'>) => {
    const newClient = { ...client, id: uuidv4() };
    setClients(prev => [...prev, newClient]);
    showToast('Cliente agregado con éxito.', 'success');
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    showToast('Cliente actualizado con éxito.', 'success');
  };

  const lastEntry = kardexEntries[kardexEntries.length - 1];
  const currentQuantity = lastEntry?.balanceQuantity || 0;
  const currentAvgCost = lastEntry?.balanceUnitCost || 0;
  const currentTotalValue = lastEntry?.balanceTotalCost || 0;
  
  const NavButton: React.FC<{view: View, label: string}> = ({ view, label }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeView === view
          ? 'bg-sky-600 text-white'
          : 'text-slate-300 hover:bg-slate-700'
      }`}
    >
      {label}
    </button>
  );

  const getDialogMessage = () => {
    if (!itemToDelete) return '';
    switch (itemToDelete.type) {
      case 'transaction':
        return '¿Estás seguro de que quieres eliminar esta transacción? Esta acción es irreversible.';
      case 'supplier':
        return '¿Estás seguro de que quieres eliminar este proveedor? Esta acción es irreversible.';
      case 'client':
        return '¿Estás seguro de que quieres eliminar este cliente? Esta acción es irreversible.';
      default:
        return '';
    }
  }


  return (
    <div className="bg-slate-900 min-h-screen text-slate-200 font-sans">
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-3xl font-bold text-white tracking-tight">Sistema de Kardex</h1>
            <p className="text-slate-400 mt-1">Control de Inventario por Costo Promedio Ponderado</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <InventorySummary 
            quantity={currentQuantity}
            avgCost={currentAvgCost}
            totalValue={currentTotalValue}
          />
          
          <nav className="bg-slate-800/50 p-2 rounded-xl border border-slate-700 flex flex-wrap items-center justify-center gap-2">
            <NavButton view="kardex" label="Kardex General" />
            <NavButton view="purchases" label="Módulo de Compras" />
            <NavButton view="sales" label="Módulo de Ventas" />
            <NavButton view="suppliers" label="Proveedores" />
            <NavButton view="clients" label="Clientes" />
          </nav>

          <div className="mt-6">
            {activeView === 'kardex' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-1">
                  <TransactionForm 
                    onAddTransaction={handleAddTransaction}
                    currentAvgCost={currentAvgCost}
                    currentQuantity={currentQuantity}
                    suppliers={suppliers}
                    clients={clients}
                  />
                </div>
                <div className="lg:col-span-2">
                    <KardexTable entries={kardexEntries} onDelete={(id) => handleDeleteRequest(id, 'transaction')} />
                </div>
              </div>
            )}
            {activeView === 'purchases' && (
              <PurchasesModule transactions={transactions} onDelete={(id) => handleDeleteRequest(id, 'transaction')} />
            )}
            {activeView === 'sales' && (
              <SalesModule 
                transactions={transactions} 
                onDelete={(id) => handleDeleteRequest(id, 'transaction')}
                clients={clients}
              />
            )}
             {activeView === 'suppliers' && (
              <SuppliersModule 
                suppliers={suppliers} 
                onAdd={handleAddSupplier}
                onUpdate={handleUpdateSupplier}
                onDelete={(id) => handleDeleteRequest(id, 'supplier')} 
              />
            )}
            {activeView === 'clients' && (
              <ClientsModule
                clients={clients}
                onAdd={handleAddClient}
                onUpdate={handleUpdateClient}
                onDelete={(id) => handleDeleteRequest(id, 'client')}
              />
            )}
          </div>

        </div>
      </main>

      <ConfirmationDialog 
        isOpen={isDialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={confirmDelete}
        title="Confirmar Eliminación"
      >
        {getDialogMessage()}
      </ConfirmationDialog>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <footer className="text-center py-6 text-slate-500 text-sm">
        <p>Desarrollado con React, TypeScript y Tailwind CSS.</p>
      </footer>
    </div>
  );
};

export default App;