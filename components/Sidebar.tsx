
import React from 'react';
import type { View } from '../types';
import { DashboardIcon, QuotationIcon, InvoiceIcon, ExpensesIcon, ClientsIcon, ReportsIcon } from './ui/Icons';

interface SidebarProps {
    currentView: View;
    setView: (view: View) => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: View;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center w-full px-4 py-3 text-left transition-colors duration-200 rounded-lg ${
            isActive
                ? 'bg-[#C9A76D] text-white shadow-md'
                : 'text-gray-600 hover:bg-white/50 hover:text-[#C9A76D]'
        }`}
    >
        <span className={isActive ? 'text-white' : 'text-[#C9A76D]'}>{icon}</span>
        <span className="ml-4 font-medium text-sm hidden md:inline">{label}</span>
    </button>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
    const navItems: { label: View; icon: React.ReactNode }[] = [
        { label: 'Dashboard', icon: <DashboardIcon /> },
        { label: 'Quotation', icon: <QuotationIcon /> },
        { label: 'Invoice', icon: <InvoiceIcon /> },
        { label: 'Expenses', icon: <ExpensesIcon /> },
        { label: 'Clients', icon: <ClientsIcon /> },
        { label: 'Reports', icon: <ReportsIcon /> },
    ];

    return (
        <aside className="flex flex-col w-20 md:w-64 bg-white/30 backdrop-blur-sm p-4 border-r border-white/50">
            <div className="flex items-center justify-center md:justify-start mb-10">
                 <div className="w-10 h-10 bg-[#C9A76D] rounded-full flex items-center justify-center text-white font-bold text-xl font-heading">
                    A
                </div>
                <h1 className="text-xl font-bold font-heading ml-3 hidden md:block">
                    Aura Elite
                </h1>
            </div>
            <nav className="flex flex-col space-y-2">
                {navItems.map((item) => (
                    <NavItem
                        key={item.label}
                        icon={item.icon}
                        label={item.label}
                        isActive={currentView === item.label}
                        onClick={() => setView(item.label)}
                    />
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
