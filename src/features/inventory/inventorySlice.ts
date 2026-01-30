import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { type Product } from './types';

interface InventoryState {
    products: Product[];
}

const loadFromStorage = (): Product[] => {
    try {
        const data = localStorage.getItem('inventory');
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

const saveToStorage = (products: Product[]) => {
    localStorage.setItem('inventory', JSON.stringify(products));
};

const initialState: InventoryState = {
    products: loadFromStorage(),
};

const inventorySlice = createSlice({
    name: 'inventory',
    initialState,
    reducers: {
        addProduct(state, action: PayloadAction<Product>) {
            state.products.push(action.payload);
            saveToStorage(state.products);
        },
        updateProduct(state, action: PayloadAction<Product>) {
            const index = state.products.findIndex(p => p.id === action.payload.id);
            if (index !== -1) {
                state.products[index] = action.payload;
                saveToStorage(state.products);
            }
        },
    },
});

export const { addProduct, updateProduct } = inventorySlice.actions;
export default inventorySlice.reducer;