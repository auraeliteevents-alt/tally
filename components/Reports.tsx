import React, { useContext } from 'react';
import { DataContext } from './DataContext';

// Type assertion for jsPDF libraries loaded from CDN
declare const jspdf: any;

const Reports: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) return null;
    const { data } = context;

    const totalIncome = data.invoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.total, 0);
    const totalExpenses = data.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    const handleExportPDF = () => {
        const { jsPDF } = (window as any).jspdf;
         if (!jsPDF) {
            alert('PDF generation library not available. Please try again.');
            return;
        }
        const doc = new jsPDF();
        
        // This formatter is safe for jsPDF as it avoids special currency symbols
        const formatCurrencyForPDF = (amount: number) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'decimal',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }).format(amount);
        };

        doc.setFont('times', 'bold');
        doc.setFontSize(24);
        doc.setTextColor('#C9A76D');
        doc.text('The Aura Elite Events', 105, 22, { align: 'center' });
        
        doc.setFontSize(18);
        doc.setTextColor('#333333');
        doc.text('Financial Summary Report', 105, 35, { align: 'center' });

        if (typeof (doc as any).autoTable === 'function') {
            (doc as any).autoTable({
                startY: 50,
                head: [['Metric', 'Amount (INR)']],
                body: [
                    ['Total Income', formatCurrencyForPDF(totalIncome)],
                    ['Total Expenses', formatCurrencyForPDF(totalExpenses)],
                    ['Net Profit', formatCurrencyForPDF(netProfit)],
                    ['Profit Margin', `${profitMargin.toFixed(1)}%`],
                ],
                theme: 'grid',
                headStyles: { fillColor: '#C9A76D' },
            });
        }
    
        doc.save('Aura-Elite-Financial-Report.pdf');
    };

    const handleExportCSV = () => {
        const headers = ["Metric", "Amount"];
        const rows = [
            ["Total Income", totalIncome],
            ["Total Expenses", totalExpenses],
            ["Net Profit", netProfit],
            ["Profit Margin (%)", profitMargin.toFixed(2)]
        ];

        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n" 
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "financial_summary_aura_elite.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-4xl font-bold font-heading">Financial Reports</h1>

            <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-sm border border-white/50">
                <h2 className="text-2xl font-bold font-heading mb-6">Year-to-Date Summary</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div className="p-6 bg-green-50 rounded-xl">
                        <p className="text-sm text-green-700">Total Income</p>
                        <p className="text-3xl font-bold text-green-900">{formatCurrency(totalIncome)}</p>
                    </div>
                     <div className="p-6 bg-red-50 rounded-xl">
                        <p className="text-sm text-red-700">Total Expenses</p>
                        <p className="text-3xl font-bold text-red-900">{formatCurrency(totalExpenses)}</p>
                    </div>
                     <div className="p-6 bg-blue-50 rounded-xl">
                        <p className="text-sm text-blue-700">Net Profit</p>
                        <p className="text-3xl font-bold text-blue-900">{formatCurrency(netProfit)}</p>
                    </div>
                </div>

                <div className="mt-8 flex justify-center">
                     <div className="relative w-48 h-24">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div>
                                <p className="text-4xl font-bold text-[#C9A76D]">{profitMargin.toFixed(1)}%</p>
                                <p className="text-center text-gray-500">Profit Margin</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex justify-center space-x-4">
                     <button onClick={handleExportPDF} className="bg-gray-700 text-white px-6 py-2 rounded-lg shadow-md hover:bg-gray-800 transition-all">Export to PDF</button>
                     <button onClick={handleExportCSV} className="bg-gray-700 text-white px-6 py-2 rounded-lg shadow-md hover:bg-gray-800 transition-all">Export to Excel</button>
                </div>
            </div>
        </div>
    );
};

export default Reports;