export interface Material {
    id: string;
    name: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    tax: number;
    totalAmount: number;
}

export interface Product {
    id: string;
    name: string;
    unit: string;
    category: 'Finished' | 'Semi finished' | 'Subsidiary';
    expiryDate: string;
    totalCost: number;
    materials: Material[];
}