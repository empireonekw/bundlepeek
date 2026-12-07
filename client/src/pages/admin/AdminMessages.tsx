import { useEffect, useState } from 'react';
import { api } from '../../api';
import Spinner from '../../components/Spinner';
import { date } from '../../utils/format';

interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  orderNumber?: string;
  message: string;
  handled: boolean;
  createdAt: string;
}

export default function AdminMessages() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  useEffect(() => {
    api<{ messages: Message[] }>('/contact').then((r) => setMessages(r.messages)).catch(() => setMessages([]));
  }, []);

  const toggle = async (m: Message) => {
    await api(`/contact/${m._id}`, { method: 'PATCH', body: { handled: !m.handled } });
    setMessages((prev) => prev?.map((x) => (x._id === m._id ? { ...x, handled: !x.handled } : x)) ?? null);
  };

  if (!messages) return <Spinner />;
  if (messages.length === 0) return <p className="empty">No messages yet.</p>;
  return (
    <div className="messages">
      {messages.map((m) => (
        <div key={m._id} className={`card message ${m.handled ? 'handled' : ''}`}>
          <div className="section-head">
            <div>
              <strong>{m.subject}</strong>
              <div className="small muted">
                {m.name} · <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`}>{m.email}</a> · {date(m.createdAt)}
                {m.orderNumber && <> · Order {m.orderNumber}</>}
              </div>
            </div>
            <button className="btn btn-sm btn-outline" onClick={() => toggle(m)}>{m.handled ? 'Mark open' : 'Mark handled'}</button>
          </div>
          <p className="pre">{m.message}</p>
        </div>
      ))}
    </div>
  );
}
