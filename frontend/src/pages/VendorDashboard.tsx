import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Plus, Package, Tag, Layers, Check } from 'lucide-react';
import NegotiationList from '../components/NegotiationList';

const VendorDashboard: React.FC = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [moq, setMoq] = useState('1');
  const [isNegotiable, setIsNegotiable] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/products/vendor', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch products');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3000/api/products', {
        name, description, basePrice, moq, isNegotiable
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAddForm(false);
      setName('');
      setDescription('');
      setBasePrice('');
      setMoq('1');
      fetchProducts();
    } catch (err: any) {
      alert(`Failed to add product: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '24px', margin: 0 }}>Vendor Dashboard</h2>
          <p style={{ color: '#64748b', margin: '4px 0 0 0' }}>Manage your inventory and active negotiations</p>
        </div>
      </div>

      <NegotiationList />

      <div className="card" style={{ marginBottom: '32px', borderStyle: showAddForm ? 'solid' : 'dashed', borderColor: showAddForm ? '#e2e8f0' : '#cbd5e1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ backgroundColor: '#eff6ff', padding: '10px', borderRadius: '10px', color: '#2563eb' }}>
              <Plus size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px' }}>Add New Product</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>List a new item for wholesale</p>
            </div>
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className={`btn ${showAddForm ? 'btn-outline' : 'btn-primary'}`}
          >
            {showAddForm ? 'Cancel' : 'Add Product'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleSubmit} style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #f1f5f9' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '14px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Product Name</label>
                <input type="text" className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Wireless Noise Cancelling Headphones" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '14px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Description</label>
                <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ minHeight: '100px' }} placeholder="Provide detailed specs and wholesale terms..." />
              </div>
              <div>
                <label style={{ fontSize: '14px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Base Price ($)</label>
                <input type="number" step="0.01" className="input" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: '14px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Minimum Order Quantity (MOQ)</label>
                <input type="number" className="input" value={moq} onChange={(e) => setMoq(e.target.value)} required />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={isNegotiable} onChange={(e) => setIsNegotiable(e.target.checked)} style={{ width: '18px', height: '18px' }} />
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>Allow price negotiation for this product</span>
                </label>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '24px', width: '100%', padding: '14px' }}>
              Publish Product to Marketplace
            </button>
          </form>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
        <Layers size={20} color="#64748b" />
        <h3 style={{ margin: 0, fontSize: '18px' }}>Active Inventory ({products.length})</h3>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>PRODUCT</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>LIST PRICE</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>MOQ</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>NEGOTIABLE</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>
                  No products listed yet.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{p.id.substring(0,8)}</div>
                  </td>
                  <td style={{ padding: '16px', fontWeight: 700 }}>${p.basePrice}</td>
                  <td style={{ padding: '16px' }}>{p.moq} units</td>
                  <td style={{ padding: '16px' }}>
                    {p.isNegotiable ? (
                      <span className="badge" style={{ backgroundColor: '#dcfce7', color: '#166534' }}>Yes</span>
                    ) : (
                      <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>Fixed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendorDashboard;
