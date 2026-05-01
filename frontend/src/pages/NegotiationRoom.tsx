import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { ArrowLeft, Send, CheckCircle, XCircle, DollarSign, Package, MessageSquare, User } from 'lucide-react';

const NegotiationRoom: React.FC = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [negotiation, setNegotiation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerQuantity, setOfferQuantity] = useState('');
  const [content, setContent] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNegotiation();
    
    socketRef.current = io('http://localhost:3000');
    socketRef.current.emit('join_negotiation', id);

    socketRef.current.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
      if (message.type === 'OFFER') {
        fetchNegotiation();
      }
    });

    socketRef.current.on('status_updated', (updated) => {
      setNegotiation(updated);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchNegotiation = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/negotiations/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNegotiation(res.data);
      setMessages(res.data.messages);
      setOfferPrice(res.data.currentPrice.toString());
      setOfferQuantity(res.data.quantity.toString());
    } catch (err) {
      console.error('Failed to fetch negotiation');
    }
  };

  const handleSendOffer = () => {
    if (!socketRef.current) return;
    socketRef.current.emit('send_offer', {
      negotiationId: id,
      senderId: user?.id,
      content: content || 'Counter offer',
      offerPrice,
      offerQuantity,
      type: 'OFFER'
    });
    setContent('');
  };

  const handleUpdateStatus = (status: string) => {
    socketRef.current?.emit('update_status', { negotiationId: id, status });
  };

  const handleCheckout = async () => {
    try {
      const res = await axios.post('http://localhost:3000/api/payments/create-checkout-session', {
        negotiationId: id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      window.location.href = res.data.url;
    } catch (err: any) {
      alert(`Checkout failed: ${err.response?.data?.error || err.message}`);
    }
  };

  if (!negotiation) return <div className="container" style={{ marginTop: '50px' }}>Loading...</div>;

  const isBuyer = user?.id === negotiation.buyerId;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div className="container" style={{ paddingTop: '24px' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
        
        <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Sidebar: Details & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="card" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '20px', marginTop: 0, marginBottom: '8px' }}>{negotiation.product.name}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <span className={`badge`} style={{ 
                  backgroundColor: negotiation.status === 'ACCEPTED' ? '#dcfce7' : (negotiation.status === 'REJECTED' ? '#fee2e2' : '#fef3c7'),
                  color: negotiation.status === 'ACCEPTED' ? '#166534' : (negotiation.status === 'REJECTED' ? '#991b1b' : '#92400e'),
                }}>
                  {negotiation.status}
                </span>
              </div>

              <div style={{ backgroundColor: '#f1f5f9', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: '#64748b' }}>Unit Price</span>
                  <span style={{ fontWeight: 700 }}>${negotiation.currentPrice}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: '#64748b' }}>Quantity</span>
                  <span style={{ fontWeight: 700 }}>{negotiation.quantity}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
                  <span style={{ fontWeight: 600 }}>Total Value</span>
                  <span style={{ fontWeight: 800, color: '#2563eb', fontSize: '18px' }}>
                    ${(negotiation.currentPrice * negotiation.quantity).toLocaleString()}
                  </span>
                </div>
              </div>

              {negotiation.status === 'ACCEPTED' && (
                <div style={{ padding: '20px', backgroundColor: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '12px' }}>
                  <h3 style={{ fontSize: '16px', color: '#065f46', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle size={18} /> Deal Confirmed
                  </h3>
                  {isBuyer ? (
                    <button onClick={handleCheckout} className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                      Proceed to Checkout
                    </button>
                  ) : (
                    <p style={{ fontSize: '14px', color: '#065f46', margin: 0 }}>Waiting for buyer's payment.</p>
                  )}
                </div>
              )}

              {negotiation.status === 'OPEN' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '16px', margin: 0 }}>Counter-Offer</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>PRICE ($)</label>
                      <input type="number" className="input" value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>QUANTITY</label>
                      <input type="number" className="input" value={offerQuantity} onChange={(e) => setOfferQuantity(e.target.value)} />
                    </div>
                  </div>
                  <input type="text" className="input" placeholder="Add a short note..." value={content} onChange={(e) => setContent(e.target.value)} />
                  <button onClick={handleSendOffer} className="btn btn-primary" style={{ width: '100%' }}>
                    Send Offer
                  </button>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => handleUpdateStatus('ACCEPTED')} className="btn btn-outline" style={{ flex: 1, borderColor: '#22c55e', color: '#16a34a' }}>
                      <CheckCircle size={16} /> Accept
                    </button>
                    <button onClick={() => handleUpdateStatus('REJECTED')} className="btn btn-outline" style={{ flex: 1, borderColor: '#ef4444', color: '#dc2626' }}>
                      <XCircle size={16} /> Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '14px', color: '#64748b', margin: '0 0 12px 0' }}>PARTICIPANTS</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <User size={16} />
                  </div>
                  <div style={{ fontSize: '14px' }}>
                    <div style={{ fontWeight: 600 }}>{negotiation.buyer.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Buyer</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                    <Package size={16} />
                  </div>
                  <div style={{ fontSize: '14px' }}>
                    <div style={{ fontWeight: 600 }}>{negotiation.vendor.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Vendor</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat/Messages Area */}
          <div className="card" style={{ padding: 0, height: '700px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <MessageSquare size={20} color="#2563eb" />
              <h3 style={{ fontSize: '16px', margin: 0 }}>Negotiation History</h3>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', backgroundColor: '#fdfdfd' }}>
              {messages.map((m) => (
                <div key={m.id} style={{ 
                  alignSelf: m.senderId === user?.id ? 'flex-end' : 'flex-start',
                  maxWidth: '70%'
                }}>
                  <div style={{ 
                    padding: '12px 16px', 
                    borderRadius: '16px', 
                    backgroundColor: m.senderId === user?.id ? '#2563eb' : '#f1f5f9',
                    color: m.senderId === user?.id ? 'white' : '#1e293b',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                    borderBottomRightRadius: m.senderId === user?.id ? '4px' : '16px',
                    borderBottomLeftRadius: m.senderId === user?.id ? '16px' : '4px'
                  }}>
                    {m.type === 'OFFER' && (
                      <div style={{ 
                        fontSize: '11px', 
                        marginBottom: '8px', 
                        fontWeight: 700, 
                        letterSpacing: '0.05em',
                        borderBottom: '1px solid rgba(255,255,255,0.2)',
                        paddingBottom: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <DollarSign size={12} /> COUNTER-OFFER: ${m.offerPrice} @ {m.offerQuantity}
                      </div>
                    )}
                    <div style={{ fontSize: '15px', lineHeight: '1.5' }}>{m.content}</div>
                  </div>
                  <div style={{ 
                    fontSize: '10px', 
                    color: '#94a3b8', 
                    marginTop: '6px', 
                    textAlign: m.senderId === user?.id ? 'right' : 'left',
                    fontWeight: 500
                  }}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NegotiationRoom;
