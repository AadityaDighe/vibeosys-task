import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProductList from './pages/ProductList';
import ProductForm from './pages/ProductForm';

export default function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/add" element={<ProductForm />} />
          <Route path="/edit/:id" element={<ProductForm />} />
          <Route path="*" element={<h2 style={{ textAlign: 'center', marginTop: '4rem' }}>404 – Not Found</h2>} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}