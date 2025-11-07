
import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Quotations from './components/Quotations';
import Invoices from './components/Invoices';
import Expenses from './components/Expenses';
import Clients from './components/Clients';
import Reports from './components/Reports';
import type { View } from './types';
import { DataContext } from './components/DataContext';
import { getInitialData } from './data';

const App: React.FC = () => {
    const [view, setView] = useState<View>('Dashboard');
    const [data, setData] = useState(getInitialData());

    const dataContextValue = useMemo(() => ({ data, setData }), [data]);

    const renderView = () => {
        switch (view) {
            case 'Dashboard':
                return <Dashboard setView={setView} />;
            case 'Quotation':
                return <Quotations />;
            case 'Invoice':
                return <Invoices />;
            case 'Expenses':
                return <Expenses />;
            case 'Clients':
                return <Clients />;
            case 'Reports':
                return <Reports />;
            default:
                return <Dashboard setView={setView} />;
        }
    };

    return (
        <DataContext.Provider value={dataContextValue}>
            <div className="flex h-screen bg-transparent">
                <Sidebar currentView={view} setView={setView} />
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto hide-scrollbar">
                    {renderView()}
                </main>
            </div>
        </DataContext.Provider>
    );
};

export default App;
