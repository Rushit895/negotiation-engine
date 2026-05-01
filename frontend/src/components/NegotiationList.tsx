import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Clock, CheckCircle2 } from 'lucide-react';

const NegotiationList: React.FC = () => {
  const { token, user } = useAuth();
  const [negotiations, setNegotiations] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNegotiations();
  }, []);

  const fetchNegotiations = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/negotiations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNegotiations(res.data);
    } catch (err) {
      console.error('Failed to fetch negotiations');
    }
  };

  if (negotiations.length === 0) return null;

  return (
    <div style={{ marginBottom: '40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <MessageCircle size={20} color="#2563eb" />
        <h3 style={{ margin: 0, fontSize: '18px' }}>Active Negotiations</h3>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {negotiations.map((n) => (
          <div key={n.id} 
            onClick={() => navigate(`/negotiation/${n.id}`)}
            className="card"
            style={{ 
              padding: '20px', 
              cursor: 'pointer',
              borderLeft: n.status === 'ACCEPTED' ? '4px solid #22c55e' : '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '16px', color: '#1e293b' }}>{n.product.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  {user?.role === 'VENDOR' ? `Buyer: ${n.buyer.name}` : `Vendor: ${n.vendor.name}`}
                </div>
              </div>
              <span className="badge" style={{ 
                backgroundColor: n.status === 'ACCEPTED' ? '#dcfce7' : (n.status === 'REJECTED' ? '#fee2e2' : '#fef3c7'),
                color: n.status === 'ACCEPTED' ? '#166534' : (n.status === 'REJECTED' ? '#991b1b' : '#92400e'),
              }}>
                {n.status}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '16px', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
              <div>
                <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>LAST PRICE</div>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>${n.currentPrice}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>QUANTITY</div>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>{n.quantity}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> {new Date(n.updatedAt).toLocaleDateString()}
              </div>
              <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                Open Room <ArrowRight size={14} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ArrowRight = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
);

export default NegotiationList;
