import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const OrderHistory: React.FC = () => {
  const { token, user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders');
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await axios.patch(`http://localhost:3000/api/orders/${orderId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <button onClick={() => navigate('/')} style={{ marginBottom: '20px' }}>Back to Dashboard</button>
      <h2>Order History</h2>
      
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {orders.map((o) => (
            <div key={o.id} style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px', backgroundColor: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' }}>
                <div>
                  <strong>Order ID:</strong> #{o.id.substring(0, 8)}
                  <div style={{ fontSize: '12px', color: '#666' }}>{new Date(o.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ 
                    padding: '4px 12px', 
                    borderRadius: '20px', 
                    fontSize: '12px', 
                    backgroundColor: o.status === 'PAID' ? '#d4edda' : '#fff3cd',
                    color: o.status === 'PAID' ? '#155724' : '#856404',
                    fontWeight: 'bold'
                  }}>
                    {o.status}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: '0 0 5px 0' }}>{o.negotiation.product.name}</h3>
                  <p style={{ margin: 0, color: '#666' }}>
                    Qty: {o.negotiation.quantity} units @ ${o.negotiation.currentPrice}/unit
                  </p>
                  <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
                    {user?.role === 'VENDOR' ? `Buyer: ${o.buyer.name} (${o.buyer.email})` : `Vendor: ${o.vendor.name}`}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold' }}>${o.totalAmount}</div>
                  
                  {user?.role === 'VENDOR' && o.status === 'PAID' && (
                    <select 
                      onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                      defaultValue={o.status}
                      style={{ marginTop: '10px', padding: '5px' }}
                    >
                      <option value="PAID">Paid</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
