import React, { useContext, useState, useMemo } from 'react';
import { DataContext } from './DataContext';
import type { Quotation, LineItem, Invoice } from '../types';
import { PlusIcon, DownloadIcon } from './ui/Icons';

// Type assertion for jsPDF libraries loaded from CDN
declare const jspdf: any;

const Quotations: React.FC = () => {
    const context = useContext(DataContext);
    const [showForm, setShowForm] = useState(false);
    
    const initialFormState = {
        eventName: '',
        eventDate: '',
        clientId: '',
        lineItems: [{ id: `temp-${Date.now()}`, description: '', quantity: 1, unitCost: 0 }] as LineItem[],
        gstRate: 18,
    };

    const [formState, setFormState] = useState(initialFormState);

    if (!context) return null;
    const { data, setData } = context;

    const handleFormChange = (field: keyof typeof formState, value: string | number | LineItem[]) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };

    const handleLineItemChange = (index: number, field: keyof Omit<LineItem, 'id'>, value: string | number) => {
        const updatedLineItems = formState.lineItems.map((item, i) => {
            if (i === index) {
                return { ...item, [field]: value };
            }
            return item;
        });
        handleFormChange('lineItems', updatedLineItems);
    };

    const handleAddLineItem = () => {
        handleFormChange('lineItems', [
            ...formState.lineItems,
            { id: `temp-${Date.now()}`, description: '', quantity: 1, unitCost: 0 }
        ]);
    };
    
    const handleRemoveLineItem = (index: number) => {
        handleFormChange('lineItems', formState.lineItems.filter((_, i) => i !== index));
    };

    const subtotal = useMemo(() => {
        return formState.lineItems.reduce((acc, item) => acc + (Number(item.quantity) * Number(item.unitCost)), 0);
    }, [formState.lineItems]);

    const gstAmount = useMemo(() => {
        return subtotal * (Number(formState.gstRate) / 100);
    }, [subtotal, formState.gstRate]);

    const total = useMemo(() => {
        return subtotal + gstAmount;
    }, [subtotal, gstAmount]);

    const handleSaveDraft = (isConverting = false) => {
        if (!formState.eventName || !formState.clientId) {
            alert("Please fill in Event Name and select a Client.");
            return null;
        }

        const newQuotation: Quotation = {
            id: `quo-${Date.now()}`,
            quotationNumber: `QUO-2024-${String(data.quotations.length + 1).padStart(3, '0')}`,
            clientId: formState.clientId,
            eventName: formState.eventName,
            eventDate: formState.eventDate,
            status: isConverting ? 'Accepted' : 'Draft',
            lineItems: formState.lineItems,
            gst: gstAmount,
            total: total,
        };

        setData(prevData => ({
            ...prevData,
            quotations: [...prevData.quotations, newQuotation]
        }));
        
        return newQuotation;
    };

    const handleConvertToInvoice = () => {
        const newQuotation = handleSaveDraft(true);
        if (!newQuotation) return;

        const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            invoiceNumber: `INV-2024-${String(data.invoices.length + 1).padStart(3, '0')}`,
            quotationId: newQuotation.id,
            clientId: formState.clientId,
            issueDate: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
            status: 'Pending',
            total: total,
            advancePaid: 0,
            balanceDue: total,
            lineItems: formState.lineItems,
        };

        setData(prevData => ({
            ...prevData,
            invoices: [...prevData.invoices, newInvoice],
        }));

        setFormState(initialFormState);
        setShowForm(false);
    };

    const getClientName = (clientId: string) => {
        return data.clients.find(c => c.id === clientId)?.name || 'Unknown Client';
    };

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    const handleExportPDF = (quotation: Quotation) => {
        const { jsPDF } = (window as any).jspdf;
        if (!jsPDF) {
            alert('PDF generation library not available. Please try again.');
            return;
        }
        const doc = new jsPDF();
        const client = data.clients.find(c => c.id === quotation.clientId);

        // This formatter is safe for jsPDF as it avoids special currency symbols
        const formatCurrencyForPDF = (amount: number) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'decimal',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }).format(amount);
        };

        // Header
        doc.setFont('times', 'bold');
        doc.setFontSize(24);
        doc.setTextColor('#C9A76D');
        doc.text('The Aura Elite Events', 14, 22);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor('#333333');
        doc.text('123 Prestige Plaza, Event City', 14, 30);
        doc.text('contact@auraelite.com | +91 98765 43210', 14, 34);

        doc.setFontSize(18);
        doc.setFont('times', 'bold');
        doc.text('QUOTATION', 196, 22, { align: 'right' });

        // Client & Event Info
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('Billed To:', 14, 50);
        doc.setFont('helvetica', 'normal');
        doc.text(client?.name || 'N/A', 14, 55);
        doc.text(client?.address || '', 14, 60);
        doc.text(client?.email || '', 14, 65);

        doc.setFont('helvetica', 'bold');
        doc.text('Quotation No:', 140, 50);
        doc.setFont('helvetica', 'normal');
        doc.text(quotation.quotationNumber, 196, 50, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.text('Event Name:', 140, 55);
        doc.setFont('helvetica', 'normal');
        doc.text(quotation.eventName, 196, 55, { align: 'right' });
        
        doc.setFont('helvetica', 'bold');
        doc.text('Event Date:', 140, 60);
        doc.setFont('helvetica', 'normal');
        doc.text(quotation.eventDate, 196, 60, { align: 'right' });

        // Line Items Table
        const tableColumn = ["#", "Description", "Qty", "Unit Cost (INR)", "Total (INR)"];
        const tableRows: (string|number)[][] = [];
        const calculatedSubtotal = quotation.lineItems.reduce((acc, item) => acc + (item.quantity * item.unitCost), 0);
        
        quotation.lineItems.forEach((item, index) => {
            const itemTotal = item.quantity * item.unitCost;
            tableRows.push([
                index + 1,
                item.description,
                item.quantity,
                formatCurrencyForPDF(item.unitCost),
                formatCurrencyForPDF(itemTotal)
            ]);
        });

        if (typeof (doc as any).autoTable === 'function') {
            (doc as any).autoTable({
                startY: 80,
                head: [tableColumn],
                body: tableRows,
                theme: 'grid',
                headStyles: { fillColor: '#C9A76D' },
                styles: { font: 'helvetica', fontStyle: 'normal' },
            });
        }

        // Totals
        const finalY = (doc as any).autoTable.previous.finalY;
        const gstRate = calculatedSubtotal > 0 ? (quotation.gst / calculatedSubtotal * 100).toFixed(0) : 0;
        
        doc.setFontSize(10);
        doc.text('Subtotal:', 140, finalY + 10);
        doc.text(`INR ${formatCurrencyForPDF(calculatedSubtotal)}`, 196, finalY + 10, { align: 'right' });

        doc.text(`GST (${gstRate}%):`, 140, finalY + 15);
        doc.text(`INR ${formatCurrencyForPDF(quotation.gst)}`, 196, finalY + 15, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text('Total:', 140, finalY + 22);
        doc.text(`INR ${formatCurrencyForPDF(quotation.total)}`, 196, finalY + 22, { align: 'right' });

        // Footer & Signature
        const pageHeight = doc.internal.pageSize.height;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text('Thank you for your business!', 14, pageHeight - 30);
        
        doc.setLineWidth(0.5);
        doc.line(140, pageHeight - 35, 196, pageHeight - 35);
        doc.text('Authorized Signature', 168, pageHeight - 30, { align: 'center' });

        doc.save(`Quotation-${quotation.quotationNumber}.pdf`);
    };


    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-4xl font-bold font-heading">Quotations</h1>
                <button onClick={() => setShowForm(!showForm)} className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg shadow-md hover:bg-opacity-90 transition-all flex items-center">
                    <PlusIcon className="h-5 w-5 mr-2"/>
                    {showForm ? 'Cancel' : 'New Quotation'}
                </button>
            </div>
            
            {showForm ? (
                <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50 space-y-4">
                    <h2 className="text-2xl font-bold font-heading">Create New Quotation</h2>
                     {/* Form fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Event Name" value={formState.eventName} onChange={(e) => handleFormChange('eventName', e.target.value)} className="p-2 border rounded-md bg-white/50" />
                        <input type="date" value={formState.eventDate} onChange={(e) => handleFormChange('eventDate', e.target.value)} className="p-2 border rounded-md bg-white/50" />
                        <select value={formState.clientId} onChange={(e) => handleFormChange('clientId', e.target.value)} className="p-2 border rounded-md bg-white/50">
                            <option value="">Select Client</option>
                            {data.clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
                        </select>
                    </div>

                     {/* Line Items */}
                    <div className="space-y-2">
                        <h3 className="font-semibold">Line Items</h3>
                        {formState.lineItems.map((item, index) => (
                             <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                                <input type="text" placeholder="Description" value={item.description} onChange={(e) => handleLineItemChange(index, 'description', e.target.value)} className="col-span-6 p-2 border rounded-md bg-white/50" />
                                <input type="number" placeholder="Qty" min="0" value={item.quantity} onChange={(e) => handleLineItemChange(index, 'quantity', Number(e.target.value))} className="col-span-2 p-2 border rounded-md bg-white/50" />
                                <input type="number" placeholder="Unit Cost" min="0" value={item.unitCost} onChange={(e) => handleLineItemChange(index, 'unitCost', Number(e.target.value))} className="col-span-3 p-2 border rounded-md bg-white/50" />
                                <button onClick={() => handleRemoveLineItem(index)} className="col-span-1 text-red-500 hover:text-red-700 font-bold">X</button>
                             </div>
                        ))}
                        <button onClick={handleAddLineItem} className="text-[#C9A76D] font-semibold">+ Add Item</button>
                    </div>

                     {/* Totals and GST */}
                    <div className="grid grid-cols-1 md:grid-cols-2 items-start pt-4 border-t">
                        <div>
                            <label htmlFor="gstRate" className="block text-sm font-medium text-gray-700 mb-1">GST/Tax Rate (%)</label>
                            <input 
                                type="number"
                                id="gstRate"
                                value={formState.gstRate}
                                onChange={(e) => handleFormChange('gstRate', Number(e.target.value))}
                                className="p-2 border rounded-md bg-white/50 w-full max-w-xs"
                                min="0"
                            />
                        </div>
                        <div className="text-right space-y-2">
                            <p>Subtotal: <span className="font-medium">{formatCurrency(subtotal)}</span></p>
                            <p>GST ({formState.gstRate}%): <span className="font-medium">{formatCurrency(gstAmount)}</span></p>
                            <p className="font-bold text-xl">Total: {formatCurrency(total)}</p>
                        </div>
                    </div>

                     {/* Actions */}
                    <div className="flex justify-end space-x-4">
                        <button onClick={() => handleSaveDraft()} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg">Save Draft</button>
                        <button onClick={handleConvertToInvoice} className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg">Convert to Invoice</button>
                    </div>
                </div>
            ) : (
                <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b">
                                    <th className="p-3">Number</th>
                                    <th className="p-3">Client</th>
                                    <th className="p-3">Event</th>
                                    <th className="p-3">Total</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.quotations.map((q) => (
                                    <tr key={q.id} className="border-b hover:bg-white/50">
                                        <td className="p-3 font-medium">{q.quotationNumber}</td>
                                        <td className="p-3">{getClientName(q.clientId)}</td>
                                        <td className="p-3">{q.eventName}</td>
                                        <td className="p-3">{formatCurrency(q.total)}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                q.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                                                q.status === 'Sent' ? 'bg-blue-100 text-blue-800' :
                                                q.status === 'Draft' ? 'bg-gray-100 text-gray-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {q.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            <button
                                                onClick={() => handleExportPDF(q)}
                                                title="Export to PDF"
                                                className="p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors"
                                            >
                                                <DownloadIcon />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Quotations;