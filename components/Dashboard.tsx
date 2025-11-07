import React, { useContext, useMemo } from 'react';
import { DataContext } from './DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { View } from '../types';
import { PlusIcon } from './ui/Icons';

interface DashboardProps {
    setView: (view: View) => void;
}

const StatCard: React.FC<{ title: string; value: string; icon: string }> = ({ title, value, icon }) => (
    <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50 flex flex-col justify-between">
        <div>
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <span className="text-2xl">{icon}</span>
            </div>
            <p className="text-3xl font-bold mt-2 text-[#333333]">{value}</p>
        </div>
    </div>
);

const QuickActionButton: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
    <button onClick={onClick} className="flex items-center justify-center w-full bg-[#C9A76D] text-white px-4 py-3 rounded-xl hover:bg-opacity-90 transition-all duration-200 shadow-md">
        <PlusIcon className="h-5 w-5 mr-2" />
        <span className="font-semibold">{label}</span>
    </button>
);


const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
    const context = useContext(DataContext);
    if (!context) return null;

    const { data } = context;

    const totalIncome = data.invoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.total, 0);
    const totalExpenses = data.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = totalIncome - totalExpenses;

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

    const monthlyChartData = useMemo(() => {
        const totalsByMonth: { [key: number]: { Income: number; Expenses: number; name: string } } = {};
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        // Initialize all months of the current year
        monthNames.forEach((name, index) => {
            totalsByMonth[index] = { Income: 0, Expenses: 0, name };
        });

        // Process income from paid invoices
        data.invoices
            .filter(inv => inv.status === 'Paid' && inv.issueDate)
            .forEach(inv => {
                const date = new Date(inv.issueDate);
                // Basic check for valid date
                if (!isNaN(date.getTime())) {
                    const monthIndex = date.getMonth();
                    if (totalsByMonth[monthIndex]) {
                        totalsByMonth[monthIndex].Income += inv.total;
                    }
                }
            });

        // Process expenses
        data.expenses.forEach(exp => {
             const date = new Date(exp.date);
             if (!isNaN(date.getTime())) {
                const monthIndex = date.getMonth();
                if (totalsByMonth[monthIndex]) {
                    totalsByMonth[monthIndex].Expenses += exp.amount;
                }
             }
        });

        const result = Object.values(totalsByMonth);

        // Filter for months with data OR show the last 6 months if no data exists
        const monthsWithData = result.filter(month => month.Income > 0 || month.Expenses > 0);

        if (monthsWithData.length > 0) {
            return monthsWithData;
        }

        // If no data, show last 6 months as a template
        const currentMonth = new Date().getMonth();
        return Array.from({ length: 6 }, (_, i) => {
            const monthIndex = (currentMonth - 5 + i + 12) % 12;
            return {
                name: monthNames[monthIndex],
                Income: 0,
                Expenses: 0,
            };
        });

    }, [data.invoices, data.expenses]);


    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold font-heading">Dashboard</h1>
                <p className="text-gray-500 mt-1">Welcome back, here's your business overview.</p>
            </header>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Quotations" value={`${data.quotations.length}`} icon="📄" />
                <StatCard title="Total Income" value={formatCurrency(totalIncome)} icon="💰" />
                <StatCard title="Total Expenses" value={formatCurrency(totalExpenses)} icon="💳" />
                <StatCard title="Net Profit" value={formatCurrency(netProfit)} icon="🏆" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-2 bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <h2 className="text-xl font-bold font-heading mb-4">Income vs Expenses</h2>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={monthlyChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0"/>
                                <XAxis dataKey="name" tick={{ fill: '#666' }} />
                                <YAxis tickFormatter={(value) => `₹${Number(value)/1000}k`} tick={{ fill: '#666' }} />
                                <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', border: '1px solid #ccc', borderRadius: '10px' }}/>
                                <Legend />
                                <Bar dataKey="Income" fill="#8884d8" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Expenses" fill="#C9A76D" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-xl font-bold font-heading">Quick Actions</h2>
                    <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50 space-y-4">
                        <QuickActionButton label="Create Quotation" onClick={() => setView('Quotation')} />
                        <QuickActionButton label="Add Expense" onClick={() => setView('Expenses')} />
                        <QuickActionButton label="View Reports" onClick={() => setView('Reports')} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;