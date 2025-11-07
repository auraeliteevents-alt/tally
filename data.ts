import type { AppData } from './types';

export const getInitialData = (): AppData => ({
    clients: [],
    quotations: [],
    invoices: [],
    expenses: [],
});