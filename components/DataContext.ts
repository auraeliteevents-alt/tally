

// FIX: Import Dispatch and SetStateAction types to be used in the interface below.
import { createContext, Dispatch, SetStateAction } from 'react';
import type { AppData } from '../types';

interface DataContextType {
    data: AppData;
    // FIX: Use imported Dispatch and SetStateAction types directly, as 'React' namespace is not available.
    setData: Dispatch<SetStateAction<AppData>>;
}

export const DataContext = createContext<DataContextType | undefined>(undefined);