import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const OrderSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const negotiationId = searchParams.get('id');

  useEffect(() => {
    const markAsPaid = async () => {
      try {
        // Find the order for this negotiation and mark as PAID
        // We do this via the negotiations endpoint update logic
        // For simulation, let's just wait 3 seconds and go to dashboard
        setTimeout(() => navigate('/orders'), 3000);
      } catch (err) {
        console.error('Success handling failed');
      }
    };
    markAsPaid();
  }, [negotiationId]);

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h1 style={{ color: '#28a745' }}>Payment Successful! 🎉</h1>
      <p>Thank you for your purchase. We are processing your order.</p>
      <p>Redirecting to your order history...</p>
      <div style={{ marginTop: '20px' }}>
        <div className="loading-spinner"></div>
      </div>
    </div>
  );
};

export default OrderSuccess;
