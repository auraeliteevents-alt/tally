import React, { useContext, useState } from 'react';
import { DataContext } from './DataContext';
import { PlusIcon } from './ui/Icons';
import type { Client } from '../types';

const Clients: React.FC = () => {
    const context = useContext(DataContext);
    const [showForm, setShowForm] = useState(false);
    const [formState, setFormState] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
    });

    if (!context) return null;
    const { data, setData } = context;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newClient: Client = {
            id: `cli-${Date.now()}`,
            ...formState,
        };
        setData(prevData => ({ ...prevData, clients: [...prevData.clients, newClient] }));
        setShowForm(false);
        setFormState({ name: '', email: '', phone: '', address: '' });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-4xl font-bold font-heading">Clients</h1>
                <button onClick={() => setShowForm(!showForm)} className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg shadow-md hover:bg-opacity-90 transition-all flex items-center">
                    <PlusIcon className="h-5 w-5 mr-2"/>
                    {showForm ? 'Cancel' : 'New Client'}
                </button>
            </div>
            
            {showForm && (
                 <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <h2 className="text-2xl font-bold font-heading mb-4">Add New Client</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Full Name" value={formState.name} onChange={e => setFormState({...formState, name: e.target.value})} className="p-2 border rounded-md bg-white/50" required />
                            <input type="email" placeholder="Email Address" value={formState.email} onChange={e => setFormState({...formState, email: e.target.value})} className="p-2 border rounded-md bg-white/50" required />
                            <input type="tel" placeholder="Phone Number" value={formState.phone} onChange={e => setFormState({...formState, phone: e.target.value})} className="p-2 border rounded-md bg-white/50" />
                            <input type="text" placeholder="Address" value={formState.address} onChange={e => setFormState({...formState, address: e.target.value})} className="p-2 border rounded-md bg-white/50" />
                        </div>
                        <div className="flex justify-end">
                            <button type="submit" className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg">Save Client</button>
                        </div>
                    </form>
                 </div>
            )}

            <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Phone</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.clients.map((client) => (
                                <tr key={client.id} className="border-b hover:bg-white/50">
                                    <td className="p-3 font-medium">{client.name}</td>
                                    <td className="p-3">{client.email}</td>
                                    <td className="p-3">{client.phone}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Clients;
