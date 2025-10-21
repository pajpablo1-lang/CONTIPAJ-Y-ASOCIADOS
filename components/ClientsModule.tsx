import React, { useState } from 'react';
import { Client } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';
import { PlusIcon } from './icons/PlusIcon';
import { ClientFormDialog } from './ClientFormDialog';

interface ClientsModuleProps {
  clients: Client[];
  onAdd: (client: Omit<Client, 'id'>) => void;
  onUpdate: (client: Client) => void;
  onDelete: (id: string) => void;
}

export const ClientsModule: React.FC<ClientsModuleProps> = ({ clients, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

  const handleOpenModal = (client?: Client) => {
    setClientToEdit(client || null);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setClientToEdit(null);
  };

  const handleSave = (client: Omit<Client, 'id'> | Client) => {
    if ('id' in client) {
      onUpdate(client);
    } else {
      onAdd(client);
    }
  };

  return (
    <>
      <div className="bg-slate-800/50 p-4 sm:p-6 rounded-2xl border border-slate-700 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Gestión de Clientes</h2>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-3 py-1.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-slate-900 transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Nuevo Cliente
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-800">
              <tr>
                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-white sm:pl-6">Nombre</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-white">Teléfono</th>
                <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-center text-sm font-semibold text-white">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/50">
              {clients.length === 0 ? (
                  <tr>
                      <td colSpan={3} className="text-center py-10 text-slate-500">No hay clientes registrados.</td>
                  </tr>
              ) : (
                  clients.map((client) => (
                <tr key={client.id}>
                  <td className="px-3 py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-6">{client.name}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-400">{client.phone || '-'}</td>
                  <td className="whitespace-nowrap py-4 pl-3 pr-4 text-center text-sm font-medium sm:pr-6">
                      <div className="flex items-center justify-center gap-x-4">
                        <button onClick={() => handleOpenModal(client)} className="text-slate-500 hover:text-sky-400 transition-colors">
                            <PencilIcon className="h-5 w-5" />
                            <span className="sr-only">Editar</span>
                        </button>
                        <button onClick={() => onDelete(client.id)} className="text-slate-500 hover:text-red-400 transition-colors">
                            <TrashIcon className="h-5 w-5" />
                            <span className="sr-only">Eliminar</span>
                        </button>
                      </div>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
      <ClientFormDialog 
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        clientToEdit={clientToEdit}
      />
    </>
  );
};
