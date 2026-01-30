import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuidv4 } from 'uuid';
import { addProduct, updateProduct } from '../features/inventory/inventorySlice';
import type { RootState } from '../store';
import type { Product, Material } from '../features/inventory/types';
import { toast } from 'react-toastify';

const UNITS = ['ml', 'gm', 'kg', 'ltr', 'mtr', 'box', 'units'];

const ProductForm = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const existing = useSelector((state: RootState) =>
        state.inventory.products.find((p) => p.id === id)
    );

    const isEdit = !!id && !!existing;

    const [name, setName] = useState('');
    const [unit, setUnit] = useState('units');
    const [category, setCategory] = useState<'Finished' | 'Semi finished' | 'Subsidiary'>('Finished');
    const [expiryDate, setExpiryDate] = useState('');
    const [materials, setMaterials] = useState<Material[]>([]);

    useEffect(() => {
        if (isEdit && existing) {
            setName(existing.name || '');
            setUnit(existing.unit || 'units');
            setCategory(existing.category || 'Finished');
            setExpiryDate(existing.expiryDate || '');
            setMaterials(existing.materials || []);
        }
    }, [existing, isEdit]);

    const recalculateMaterial = (mat: Material): Material => {
        const quantity = Number(mat.quantity) || 0;
        const unitPrice = Number(mat.unitPrice) || 0;
        const totalPrice = quantity * unitPrice;
        const tax = totalPrice * 0.1;
        const totalAmount = totalPrice + tax;
        return { ...mat, totalPrice, tax, totalAmount };
    };

    const addEmptyMaterial = () => {
        const emptyMat: Material = {
            id: uuidv4(),
            name: '',
            unit: 'gm',
            quantity: 0,
            unitPrice: 0,
            totalPrice: 0,
            tax: 0,
            totalAmount: 0,
        };
        setMaterials((prev) => [...prev, emptyMat]);
    };

    const updateMaterialField = (index: number, field: keyof Material, value: string | number) => {
        setMaterials((prev) => {
            const newMaterials = [...prev];
            const mat = { ...newMaterials[index] };

            if (field === 'name' || field === 'unit') {
                mat[field] = value as string;
            } else if (field === 'quantity' || field === 'unitPrice') {
                mat[field] = Number(value) || 0;
            }

            if (field === 'quantity' || field === 'unitPrice') {
                newMaterials[index] = recalculateMaterial(mat);
            } else {
                newMaterials[index] = mat;
            }

            return newMaterials;
        });
    };

    const removeMaterial = (index: number) => {
        setMaterials((prev) => prev.filter((_, i) => i !== index));
    };

    const totalCost = materials.reduce((sum, m) => sum + m.totalAmount, 0);
    const overallSubtotal = materials.reduce((sum, m) => sum + m.totalPrice, 0);
    const overallTax = materials.reduce((sum, m) => sum + m.tax, 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error('Product name is required');
            return;
        }

        if (!isEdit && !expiryDate) {
            toast.error('Expiry date is required for new products');
            return;
        }

        if (materials.length === 0) {
            toast.warning('Please add at least one material');
            return;
        }

        const invalid = materials.find(
            (m) => !m.name.trim() || m.quantity <= 0 || m.unitPrice < 0
        );
        if (invalid) {
            toast.error(
                invalid.name.trim()
                    ? `Invalid material "${invalid.name}": quantity > 0 and unit price ≥ 0 required`
                    : 'All materials must have name, quantity > 0 and unit price ≥ 0'
            );
            return;
        }

        const product: Product = {
            id: isEdit ? id! : uuidv4(),
            name: name.trim(),
            unit,
            category,
            expiryDate,
            totalCost,
            materials,
        };

        if (isEdit) {
            dispatch(updateProduct(product));
            toast.success('Product updated successfully!');
        } else {
            dispatch(addProduct(product));
            toast.success('Product added successfully!');
        }

        setTimeout(() => navigate('/'), 900);
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
                {isEdit ? 'Edit Product' : 'Create New Product'}
            </h1>

            <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-xl p-6 md:p-8 border border-gray-100">
                <fieldset className="mb-10">
                    <legend className="text-xl font-semibold text-gray-800 mb-6">Product Details</legend>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
                            <input
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. HandWash 500ml"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit</label>
                            <select
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white cursor-pointer"
                            >
                                {UNITS.map((u) => (
                                    <option key={u} value={u}>
                                        {u}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value as any)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white cursor-pointer"
                            >
                                <option value="Finished">Finished</option>
                                <option value="Semi finished">Semi finished</option>
                                <option value="Subsidiary">Subsidiary</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Expiry Date {isEdit ? '' : '*'}
                            </label>
                            <input
                                type="date"
                                required={!isEdit}
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </fieldset>

                <fieldset className="mb-10">
                    <legend className="text-xl font-semibold text-gray-800 mb-2">
                        Raw Materials — Total: ₹{totalCost.toFixed(2)}
                    </legend>

                    <div className="text-sm text-gray-600 mb-6 flex flex-wrap gap-x-8">
                        <span>Subtotal: ₹{overallSubtotal.toFixed(2)}</span>
                        <span>Tax 10%: ₹{overallTax.toFixed(2)}</span>
                    </div>

                    <button
                        type="button"
                        onClick={addEmptyMaterial}
                        className="mb-6 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium transition shadow-sm cursor-pointer"
                    >
                        + Add Material
                    </button>

                    {materials.map((mat, idx) => (
                        <div key={mat.id} className="mb-6 p-5 bg-gray-50 border border-gray-200 rounded-lg">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-end">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        Material name *
                                    </label>
                                    <input
                                        required
                                        value={mat.name}
                                        onChange={(e) => updateMaterialField(idx, 'name', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Unit</label>
                                    <select
                                        value={mat.unit}
                                        onChange={(e) => updateMaterialField(idx, 'unit', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white cursor-pointer"
                                    >
                                        {UNITS.map((u) => (
                                            <option key={u} value={u}>{u}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        min="0.001"
                                        step="any"
                                        required
                                        value={mat.quantity === 0 ? '' : mat.quantity}
                                        onChange={(e) => updateMaterialField(idx, 'quantity', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        Unit Price (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={mat.unitPrice === 0 ? '' : mat.unitPrice}
                                        onChange={(e) => updateMaterialField(idx, 'unitPrice', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                </div>

                                <div className="self-end">
                                    <button
                                        type="button"
                                        onClick={() => removeMaterial(idx)}
                                        className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg font-medium transition cursor-pointer"
                                    >
                                        × Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </fieldset>

                <div className="flex flex-col sm:flex-row gap-4 mt-10">
                    <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition shadow-md flex-1 cursor-pointer"
                    >
                        {isEdit ? 'Update Product' : 'Save Product'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-8 py-3 rounded-lg font-medium transition flex-1 cursor-pointer"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductForm;