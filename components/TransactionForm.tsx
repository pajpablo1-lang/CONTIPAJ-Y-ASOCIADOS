import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, Supplier, Client } from '../types';
import { PlusIcon } from './icons/PlusIcon';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'totalCost'>) => void;
  currentAvgCost: number;
  currentQuantity: number;
  suppliers: Supplier[];
  clients: Client[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction, currentAvgCost, currentQuantity, suppliers, clients }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.IN);
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [supplier, setSupplier] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [productName, setProductName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (type === TransactionType.OUT) {
      if (productName && customerName) {
        setDescription(`Venta de ${productName} a ${customerName}`);
      } else {
        setDescription('');
      }
    }
  }, [productName, customerName, type]);

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setError(null);
    // Reset all fields on type change for clarity
    setDate('');
    setDescription('');
    setQuantity('');
    setUnitCost('');
    setSupplier('');
    setInvoiceNumber('');
    setProductName('');
    setCustomerName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let finalDate = date;
    if (!finalDate) {
      // If no date is entered, use today's date
      finalDate = new Date().toISOString().split('T')[0];
    } else {
      // Validate the entered date string
      const parts = finalDate.split('-');
      if (parts.length !== 3) {
          setError('El formato de la fecha es incorrecto. Use AAAA-MM-DD.');
          return;
      }
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const day = parseInt(parts[2], 10);

      // Basic check for valid numbers
      if (isNaN(year) || isNaN(month) || isNaN(day)) {
          setError('La fecha contiene caracteres no válidos.');
          return;
      }
      
      const dateObj = new Date(year, month - 1, day);

      // Check if the created date object matches the input parts.
      // This catches invalid calendar dates like Feb 30th, which JS auto-corrects.
      if (
        dateObj.getFullYear() !== year ||
        dateObj.getMonth() + 1 !== month ||
        dateObj.getDate() !== day
      ) {
        setError('La fecha ingresada no es válida (p. ej. 31 de febrero).');
        return;
      }
    }

    const numQuantity = parseFloat(quantity);
    if (isNaN(numQuantity) || numQuantity <= 0) {
      setError('La cantidad debe ser un número positivo.');
      return;
    }
    
    if (type === TransactionType.OUT && numQuantity > currentQuantity) {
      setError('No hay suficientes existencias para esta venta.');
      return;
    }

    let numUnitCost = 0;
    if (type === TransactionType.IN) {
        numUnitCost = parseFloat(unitCost);
        if (isNaN(numUnitCost) || numUnitCost <= 0) {
            setError('El costo unitario debe ser un número positivo.');
            return;
        }
    } else { // type is OUT
        numUnitCost = currentAvgCost;
    }

    let finalDescription = description;
    if (type === TransactionType.OUT && (!productName || !customerName)) {
        setError('Debe especificar el producto y el cliente para una venta.');
        return;
    } else if (type === TransactionType.OUT) {
        finalDescription = `Venta de ${productName} a ${customerName}`;
    }


    onAddTransaction({
      date: finalDate,
      description: finalDescription,
      type,
      quantity: numQuantity,
      unitCost: numUnitCost,
      supplier: type === TransactionType.IN ? supplier : undefined,
      invoiceNumber: type === TransactionType.IN ? invoiceNumber : undefined,
      productName: type === TransactionType.OUT ? productName : undefined,
      customerName: type === TransactionType.OUT ? customerName : undefined,
    });

    // Reset form
    setDescription('');
    setQuantity('');
    setUnitCost('');
    setSupplier('');
    setInvoiceNumber('');
    setProductName('');
    setCustomerName('');
    setDate('');
  };

  return (
    <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
      <h2 className="text-xl font-bold text-white mb-4">Nueva Transacción</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de Transacción</label>
          <div className="flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => handleTypeChange(TransactionType.IN)}
              className={`px-4 py-2 text-sm font-medium rounded-l-md transition-colors w-full ${
                type === TransactionType.IN 
                ? 'bg-green-600 text-white' 
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Entrada (Compra)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange(TransactionType.OUT)}
              className={`px-4 py-2 text-sm font-medium rounded-r-md transition-colors w-full ${
                type === TransactionType.OUT 
                ? 'bg-red-600 text-white' 
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Salida (Venta)
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="date" className="block text-sm font-medium text-slate-300">Fecha (Opcional)</label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          />
        </div>

        {type === TransactionType.IN ? (
            <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-300">Descripción</label>
            <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Compra a proveedor..."
                className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
            </div>
        ) : (
            <>
                <div>
                    <label htmlFor="productName" className="block text-sm font-medium text-slate-300">Producto</label>
                    <input
                        type="text"
                        id="productName"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        required
                        placeholder="Nombre del producto vendido"
                        className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                    />
                </div>
                <div>
                    <label htmlFor="customerName" className="block text-sm font-medium text-slate-300">Cliente</label>
                    <select
                        id="customerName"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                        className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                    >
                        <option value="">Seleccionar cliente</option>
                        {clients.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                    </select>
                </div>
            </>
        )}


        <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-slate-300">Cantidad</label>
                <input
                    type="number"
                    id="quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                    min="0.01"
                    step="any"
                    placeholder="0"
                    className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                />
            </div>
            <div>
                <label htmlFor="unitCost" className="block text-sm font-medium text-slate-300">Costo Unitario</label>
                <input
                    type="number"
                    id="unitCost"
                    value={type === TransactionType.OUT ? (currentAvgCost > 0 ? currentAvgCost.toFixed(2) : '0.00') : unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    required
                    min="0.01"
                    step="any"
                    placeholder="Q0.00"
                    disabled={type === TransactionType.OUT}
                    className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm disabled:bg-slate-800 disabled:text-slate-400"
                />
            </div>
        </div>

        {type === TransactionType.IN && (
            <>
                <div>
                    <label htmlFor="supplier" className="block text-sm font-medium text-slate-300">Proveedor</label>
                    <select
                        id="supplier"
                        value={supplier}
                        onChange={(e) => setSupplier(e.target.value)}
                        className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                    >
                        <option value="">Seleccionar proveedor</option>
                        {suppliers.map(s => (
                            <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="invoiceNumber" className="block text-sm font-medium text-slate-300">No. Factura</label>
                    <input
                        type="text"
                        id="invoiceNumber"
                        value={invoiceNumber}
                        onChange={(e) => setInvoiceNumber(e.target.value)}
                        placeholder="Factura No. 12345"
                        className="mt-1 block w-full bg-slate-700/50 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                    />
                </div>
            </>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-slate-900 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          Agregar Transacción
        </button>
      </form>
    </div>
  );
};