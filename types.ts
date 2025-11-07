
export type View = 'Dashboard' | 'Quotation' | 'Invoice' | 'Expenses' | 'Clients' | 'Reports';

export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
}

export interface LineItem {
    id: string;
    description: string;
    quantity: number;
    unitCost: number;
}

export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected';

export interface Quotation {
    id: string;
    quotationNumber: string;
    clientId: string;
    eventName: string;
    eventDate: string;
    status: QuotationStatus;
    lineItems: LineItem[];
    gst: number;
    total: number;
}

export type InvoiceStatus = 'Pending' | 'Paid' | 'Overdue';

export interface Invoice {
    id: string;
    invoiceNumber: string;
    quotationId: string | null;
    clientId: string;
    issueDate: string;
    dueDate: string;
    status: InvoiceStatus;
    total: number;
    advancePaid: number;
    balanceDue: number;
    lineItems: LineItem[];
}

export type ExpenseCategory = 'Venue' | 'Decor' | 'Sound & Light' | 'Manpower' | 'Logistics' | 'Marketing' | 'Miscellaneous';

export interface Expense {
    id: string;
    date: string;
    category: ExpenseCategory;
    amount: number;
    description: string;
    receiptUrl?: string;
}

export interface AppData {
    clients: Client[];
    quotations: Quotation[];
    invoices: Invoice[];
    expenses: Expense[];
}
