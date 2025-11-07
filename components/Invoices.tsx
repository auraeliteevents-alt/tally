import React, { useContext, useState } from 'react';
import { DataContext } from './DataContext';
import type { Invoice, LineItem, InvoiceStatus } from '../types';
import { PlusIcon, ManageIcon } from './ui/Icons';


const Invoices: React.FC = () => {
    const context = useContext(DataContext);
    const [showForm, setShowForm] = useState(false);
    const [formState, setFormState] = useState({
        clientId: '',
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        lineItems: [{ id: `temp-${Date.now()}`, description: '', quantity: 1, unitCost: 0 }] as LineItem[],
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [paymentAmount, setPaymentAmount] = useState<number>(0);
    const [newStatus, setNewStatus] = useState<InvoiceStatus>('Pending');

    if (!context) return null;
    const { data, setData } = context;

    const handleOpenModal = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setNewStatus(invoice.status);
        setPaymentAmount(0);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedInvoice(null);
    };

    const handleUpdateInvoice = () => {
        if (!selectedInvoice) return;

        setData(prevData => {
            const updatedInvoices = prevData.invoices.map(inv => {
                if (inv.id === selectedInvoice.id) {
                    const paymentToAdd = Number(paymentAmount) || 0;
                    
                    // If status is manually set to Paid, we override payment calculations
                    if (newStatus === 'Paid') {
                        return {
                            ...inv,
                            status: 'Paid',
                            advancePaid: inv.total,
                            balanceDue: 0,
                        };
                    }

                    const newAdvance = inv.advancePaid + paymentToAdd;
                    const newBalance = inv.total - newAdvance;
                    let finalStatus = newStatus;

                    if (newBalance <= 0) {
                        finalStatus = 'Paid';
                    } else if (new Date(inv.dueDate) < new Date() && finalStatus !== 'Paid') {
                        finalStatus = 'Overdue';
                    }

                    return {
                        ...inv,
                        status: finalStatus,
                        advancePaid: newAdvance,
                        balanceDue: newBalance,
                    };
                }
                return inv;
            });

            return { ...prevData, invoices: updatedInvoices };
        });

        handleCloseModal();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const total = formState.lineItems.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

        const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            invoiceNumber: `INV-2024-${String(data.invoices.length + 1).padStart(3, '0')}`,
            quotationId: null,
            clientId: formState.clientId,
            issueDate: formState.issueDate,
            dueDate: formState.dueDate,
            status: 'Pending',
            total,
            advancePaid: 0,
            balanceDue: total,
            lineItems: formState.lineItems,
        };

        setData(prevData => ({ ...prevData, invoices: [...prevData.invoices, newInvoice] }));
        setShowForm(false);
        setFormState({
            clientId: '',
            issueDate: new Date().toISOString().split('T')[0],
            dueDate: '',
            lineItems: [{ id: `temp-${Date.now()}`, description: '', quantity: 1, unitCost: 0 }],
        });
    };

    const getClientName = (clientId: string) => {
        return data.clients.find(c => c.id === clientId)?.name || 'Unknown Client';
    };

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
    
    const getStatusBadge = (status: Invoice['status']) => {
        switch (status) {
            case 'Paid':
                return 'bg-green-100 text-green-800';
            case 'Pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'Overdue':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-4xl font-bold font-heading">Invoices</h1>
                <button onClick={() => setShowForm(!showForm)} className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg shadow-md hover:bg-opacity-90 transition-all flex items-center">
                    <PlusIcon className="h-5 w-5 mr-2"/>
                    {showForm ? 'Cancel' : 'New Invoice'}
                </button>
            </div>
            {showForm && (
                <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <h2 className="text-2xl font-bold font-heading mb-4">Create New Invoice</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select value={formState.clientId} onChange={(e) => setFormState({...formState, clientId: e.target.value})} className="p-2 border rounded-md bg-white/50" required>
                                <option value="">Select Client</option>
                                {data.clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
                            </select>
                             <input type="date" value={formState.issueDate} onChange={e => setFormState({...formState, issueDate: e.target.value})} className="p-2 border rounded-md bg-white/50" required/>
                             <input type="date" value={formState.dueDate} onChange={e => setFormState({...formState, dueDate: e.target.value})} className="p-2 border rounded-md bg-white/50" required/>
                        </div>
                         {/* Simple line item for now */}
                        <input type="text" placeholder="Service Description" value={formState.lineItems[0].description} onChange={e => setFormState({...formState, lineItems: [{...formState.lineItems[0], description: e.target.value}]})} className="p-2 border rounded-md bg-white/50 w-full" required />
                        <div className="grid grid-cols-2 gap-4">
                             <input type="number" placeholder="Total Amount" value={formState.lineItems[0].unitCost} onChange={e => setFormState({...formState, lineItems: [{...formState.lineItems[0], unitCost: Number(e.target.value)}]})} className="p-2 border rounded-md bg-white/50" required min="0" />
                        </div>
                        <div className="flex justify-end">
                            <button type="submit" className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg">Create Invoice</button>
                        </div>
                    </form>
                </div>
            )}
            <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">Number</th>
                                <th className="p-3">Client</th>
                                <th className="p-3">Due Date</th>
                                <th className="p-3">Total</th>
                                <th className="p-3">Balance Due</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.invoices.map((inv) => {
                                const isOverdue = new Date(inv.dueDate) < new Date() && inv.status === 'Pending';
                                const currentStatus = isOverdue ? 'Overdue' : inv.status;

                                return (
                                <tr key={inv.id} className="border-b hover:bg-white/50">
                                    <td className="p-3 font-medium">{inv.invoiceNumber}</td>
                                    <td className="p-3">{getClientName(inv.clientId)}</td>
                                    <td className="p-3">{inv.dueDate}</td>
                                    <td className="p-3">{formatCurrency(inv.total)}</td>
                                    <td className="p-3 font-semibold">{formatCurrency(inv.balanceDue)}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(currentStatus)}`}>
                                            {currentStatus}
                                        </span>
                                    </td>
                                     <td className="p-3 text-center">
                                        <button
                                            onClick={() => handleOpenModal(inv)}
                                            title="Manage Invoice"
                                            className="p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors"
                                        >
                                            <ManageIcon />
                                        </button>
                                    </td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && selectedInvoice && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white/90 w-full max-w-lg rounded-2xl shadow-lg p-6 space-y-4">
                        <h2 className="text-2xl font-bold font-heading">Manage Invoice {selectedInvoice.invoiceNumber}</h2>
                        <div className="flex justify-between text-sm">
                            <div>
                                <p className="text-gray-500">Total Amount</p>
                                <p className="font-bold">{formatCurrency(selectedInvoice.total)}</p>
                            </div>
                             <div>
                                <p className="text-gray-500">Balance Due</p>
                                <p className="font-bold text-red-600">{formatCurrency(selectedInvoice.balanceDue)}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                             <label className="block text-sm font-medium text-gray-700">Record a Payment</label>
                             <input 
                                type="number" 
                                placeholder="Amount Paid" 
                                value={paymentAmount || ''} 
                                onChange={e => setPaymentAmount(Number(e.target.value))} 
                                className="p-2 border rounded-md w-full"
                                min="0"
                             />
                        </div>
                         <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Update Status</label>
                             <select value={newStatus} onChange={e => setNewStatus(e.target.value as InvoiceStatus)} className="p-2 border rounded-md w-full">
                                <option value="Pending">Pending</option>
                                <option value="Paid">Paid</option>
                                <option value="Overdue">Overdue</option>
                            </select>
                        </div>

                        <div className="flex justify-end space-x-4 pt-4">
                            <button onClick={handleCloseModal} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg">Cancel</button>
                            <button onClick={handleUpdateInvoice} className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Invoices;