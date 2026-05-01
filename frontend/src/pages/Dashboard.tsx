import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Package, ShoppingBag, User } from 'lucide-react';
import VendorDashboard from './VendorDashboard';
import BuyerDashboard from './BuyerDashboard';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <nav className="nav-bar">
        <div className="container flex-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ backgroundColor: '#2563eb', padding: '8px', borderRadius: '8px', color: 'white' }}>
              <Package size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '20px', margin: 0 }}>WholesaleHub</h1>
              <span style={{ fontSize: '12px', color: '#64748b' }}>B2B Marketplace</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            <Link to="/orders" className="btn btn-outline" style={{ textDecoration: 'none' }}>
              <ShoppingBag size={18} />
              My Orders
            </Link>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '24px', borderLeft: '1px solid #e2e8f0' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{user?.name}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{user?.role}</div>
              </div>
              <button onClick={logout} className="btn" style={{ padding: '8px', color: '#ef4444' }}>
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container" style={{ paddingTop: '32px', paddingBottom: '64px' }}>
        {user?.role === 'VENDOR' ? <VendorDashboard /> : <BuyerDashboard />}
      </main>
    </div>
  );
};

export default Dashboard;
