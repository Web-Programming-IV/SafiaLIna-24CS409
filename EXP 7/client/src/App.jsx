import { useEffect, useRef, useState } from 'react';

export default function App() {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [clientCount, setClientCount] = useState(1);
  const [messages, setMessages] = useState([]);
  const [orderUpdates, setOrderUpdates] = useState([]);

  const [sender, setSender] = useState('Safia');
  const [chatInput, setChatInput] = useState('');
  const [orderId, setOrderId] = useState('UK-1042');
  const [orderStatus, setOrderStatus] = useState('Out for Delivery');
  const [orderNote, setOrderNote] = useState('Arriving today before 6 PM');

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (data.type === 'init') {
        setMessages(data.chatHistory || []);
        setOrderUpdates(data.orderUpdates || []);
        setClientCount(data.count || 1);
      } else if (data.type === 'clients') {
        setClientCount(data.count);
      } else if (data.type === 'chat') {
        setMessages((prev) => [...prev, data.entry]);
      } else if (data.type === 'order_update') {
        setOrderUpdates((prev) => [data.update, ...prev]);
      }
    };

    return () => ws.close();
  }, []);

  function sendChat(e) {
    e.preventDefault();
    if (!chatInput.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(
      JSON.stringify({
        type: 'chat',
        sender,
        text: chatInput
      })
    );
    setChatInput('');
  }

  function sendOrderUpdate(e) {
    e.preventDefault();
    if (!orderId.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(
      JSON.stringify({
        type: 'order_update',
        orderId,
        status: orderStatus,
        note: orderNote
      })
    );
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>UniKart Live Hub</h1>
          <p className="subtitle">EXP 7 — Real-Time Web Application using WebSockets</p>
        </div>
        <div className="status-group">
          <span className={`badge ${connected ? 'ok' : 'err'}`}>
            {connected ? 'WebSocket Connected' : 'Disconnected'}
          </span>
          <span className="badge info">Active Clients: {clientCount}</span>
        </div>
      </header>

      <main className="layout">
        <section className="panel">
          <h2>Live Support Chat</h2>
          <div className="chat-box">
            {messages.map((msg) => (
              <div key={msg.id} className="chat-msg">
                <div className="msg-meta">
                  <strong>{msg.sender}</strong>
                  <span>{msg.timestamp}</span>
                </div>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
          <form className="chat-form" onSubmit={sendChat}>
            <input
              type="text"
              placeholder="Your name"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="name-input"
            />
            <input
              type="text"
              placeholder="Type a real-time message..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              required
            />
            <button type="submit" disabled={!connected}>
              Send
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Live Order Tracker</h2>
          <form className="order-form" onSubmit={sendOrderUpdate}>
            <input
              type="text"
              placeholder="Order ID"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
            />
            <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)}>
              <option value="Confirmed">Confirmed</option>
              <option value="Packed">Packed</option>
              <option value="Shipped">Shipped</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
            <input
              type="text"
              placeholder="Status note"
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
            />
            <button type="submit" disabled={!connected}>
              Broadcast Update
            </button>
          </form>

          <ul className="timeline">
            {orderUpdates.map((item) => (
              <li key={item.id}>
                <div className="msg-meta">
                  <strong>
                    {item.orderId} — {item.status}
                  </strong>
                  <span>{item.timestamp}</span>
                </div>
                <p>{item.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
