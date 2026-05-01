import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Search, Tag, Package, ArrowRight } from 'lucide-react';
import NegotiationList from '../components/NegotiationList';

const BuyerDashboard: React.FC = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/products?search=${search}`);
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch products');
    }
  };

  const startNegotiation = async (product: any) => {
    try {
      const res = await axios.post('http://localhost:3000/api/negotiations', {
        productId: product.id,
        offerPrice: product.basePrice * 0.9,
        quantity: product.moq
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate(`/negotiation/${res.data.id}`);
    } catch (err) {
      alert('Failed to start negotiation');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>Marketplace</h2>
      
      <NegotiationList />

      <div style={{ position: 'relative', marginBottom: '32px' }}>
        <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
        <input 
          type="text" 
          placeholder="Search wholesale products, categories, or vendors..." 
          className="input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '48px' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
        {products.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px', color: '#64748b' }}>
            No products found matching your search.
          </div>
        ) : (
          products.map((p) => (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>{p.name}</h3>
                  <span className="badge" style={{ backgroundColor: '#dbeafe', color: '#1e40af' }}>
                    MOQ {p.moq}
                  </span>
                </div>
                <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', lineHeight: '1.5' }}>{p.description}</p>
              </div>
              
              <div style={{ marginTop: 'auto', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>LIST PRICE</div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>${p.basePrice}</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '12px', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Package size={14} /> {p.business?.name}
                    </div>
                  </div>
                </div>
                
                <button 
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '16px' }}
                  onClick={() => p.isNegotiable ? startNegotiation(p) : alert('Buy Now logic not implemented')}
                >
                  {p.isNegotiable ? (
                    <>Start Negotiation <ArrowRight size={16} /></>
                  ) : (
                    'Buy Now'
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BuyerDashboard;
