import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import type { RootState } from '../store';

const ProductList = () => {
    const products = useSelector((state: RootState) => state.inventory.products);
    const navigate = useNavigate();

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <h1 className="text-3xl font-bold text-gray-900">Product Inventory</h1>
                <button
                    onClick={() => navigate('/add')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition shadow-md cursor-pointer"
                >
                    + New Product
                </button>
            </div>

            {products.length === 0 ? (
                <div className="text-center py-16 text-gray-500 text-lg font-medium">
                    No products in List.
                </div>
            ) : (
                <div className="overflow-x-auto bg-white shadow-xl rounded-xl border border-gray-100">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Category</th>
                                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                                    Total Cost (₹)
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                                    Number of Materials
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {products.map(p => (
                                <tr key={p.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Link
                                            to={`/edit/${p.id}`}
                                            className="text-blue-600 hover:text-blue-800 font-medium hover:underline"
                                        >
                                            {p.name}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{p.category}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                                        {p.totalCost.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-gray-700">
                                        {p.materials.length}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ProductList;