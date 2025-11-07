import React, { useContext, useMemo, useState } from 'react';
import { DataContext } from './DataContext';
import type { ExpenseCategory, Expense } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { PlusIcon } from './ui/Icons';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#C9A76D', '#8884d8'];
const CATEGORIES: ExpenseCategory[] = ['Venue', 'Decor', 'Sound & Light', 'Manpower', 'Logistics', 'Marketing', 'Miscellaneous'];

const Expenses: React.FC = () => {
    const context = useContext(DataContext);
    const [showForm, setShowForm] = useState(false);
    const [formState, setFormState] = useState({
        date: new Date().toISOString().split('T')[0],
        category: 'Miscellaneous' as ExpenseCategory,
        amount: 0,
        description: '',
    });

    if (!context) return null;
    const { data, setData } = context;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newExpense: Expense = {
            id: `exp-${Date.now()}`,
            ...formState,
        };
        setData(prevData => ({ ...prevData, expenses: [...prevData.expenses, newExpense] }));
        setShowForm(false);
        setFormState({
            date: new Date().toISOString().split('T')[0],
            category: 'Miscellaneous',
            amount: 0,
            description: '',
        });
    };

    const expenseByCategory = useMemo(() => {
        const categoryMap: { [key in ExpenseCategory]?: number } = {};
        data.expenses.forEach(exp => {
            if (categoryMap[exp.category]) {
                categoryMap[exp.category]! += exp.amount;
            } else {
                categoryMap[exp.category] = exp.amount;
            }
        });
        return Object.entries(categoryMap).map(([name, value]) => ({ name, value }));
    }, [data.expenses]);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-4xl font-bold font-heading">Expenses</h1>
                <button onClick={() => setShowForm(!showForm)} className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg shadow-md hover:bg-opacity-90 transition-all flex items-center">
                    <PlusIcon className="h-5 w-5 mr-2"/>
                    {showForm ? 'Cancel' : 'Add Expense'}
                </button>
            </div>
            
            {showForm && (
                 <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <h2 className="text-2xl font-bold font-heading mb-4">Add New Expense</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <input type="date" value={formState.date} onChange={e => setFormState({...formState, date: e.target.value})} className="p-2 border rounded-md bg-white/50" required />
                            <select value={formState.category} onChange={e => setFormState({...formState, category: e.target.value as ExpenseCategory})} className="p-2 border rounded-md bg-white/50" required>
                                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            <input type="number" placeholder="Amount" value={formState.amount} onChange={e => setFormState({...formState, amount: Number(e.target.value)})} className="p-2 border rounded-md bg-white/50" required min="0" />
                        </div>
                        <input type="text" placeholder="Description" value={formState.description} onChange={e => setFormState({...formState, description: e.target.value})} className="p-2 border rounded-md bg-white/50 w-full" required />
                        <div className="flex justify-end">
                            <button type="submit" className="bg-[#C9A76D] text-white px-4 py-2 rounded-lg">Save Expense</button>
                        </div>
                    </form>
                 </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <h2 className="text-xl font-bold font-heading mb-4">Expense List</h2>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b">
                                    <th className="p-3">Date</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Description</th>
                                    <th className="p-3 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.expenses.map((exp) => (
                                    <tr key={exp.id} className="border-b hover:bg-white/50">
                                        <td className="p-3">{exp.date}</td>
                                        <td className="p-3">{exp.category}</td>
                                        <td className="p-3">{exp.description}</td>
                                        <td className="p-3 text-right font-medium">{formatCurrency(exp.amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-white/50">
                    <h2 className="text-xl font-bold font-heading mb-4">By Category</h2>
                     <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={expenseByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                                    {expenseByCategory.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Expenses;
