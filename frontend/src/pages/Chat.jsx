import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Loader from '../components/Loader';

const Chat = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    const loadConversations = async () => {
      const { data } = await api.get('/chat');
      setConversations(data.conversations);
    };
    loadConversations();
  }, [userId]);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/chat/${userId}`);
        setMessages(data.messages);
        const other = data.messages.find((m) => m.sender._id === userId || m.receiver._id === userId);
        if (other) {
          setActiveUser(other.sender._id === userId ? other.sender : other.receiver);
        } else {
          const { data: profileData } = await api.get(`/users/${userId}`);
          setActiveUser(profileData.user);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  useEffect(() => {
    if (!socket || !userId) return;
    socket.emit('chat:join', { otherUserId: userId });
    socket.emit('chat:read', { otherUserId: userId });

    const onMessage = (msg) => {
      if (msg.sender._id === userId || msg.receiver?._id === userId || msg.sender._id === user._id) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const onTyping = ({ userId: typerId, isTyping }) => {
      if (typerId === userId) setTyping(isTyping);
    };

    socket.on('chat:message', onMessage);
    socket.on('chat:typing', onTyping);

    return () => {
      socket.off('chat:message', onMessage);
      socket.off('chat:typing', onTyping);
    };
  }, [socket, userId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit('chat:send', { receiverId: userId, text });
    setText('');
  };

  const handleTyping = (val) => {
    setText(val);
    if (!socket) return;
    socket.emit('chat:typing', { receiverId: userId, isTyping: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('chat:typing', { receiverId: userId, isTyping: false });
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="card grid grid-cols-1 md:grid-cols-3 h-[70vh] overflow-hidden">
        <div className="border-r border-slate-200 dark:border-slate-800 overflow-y-auto">
          <h2 className="p-4 font-semibold border-b border-slate-200 dark:border-slate-800">Conversations</h2>
          {conversations.length === 0 && <p className="p-4 text-sm text-slate-500">No conversations yet. Start one from the Marketplace!</p>}
          {conversations.map((c) => {
            const other = c.sender._id === user._id ? c.receiver : c.sender;
            return (
              <button
                key={c._id}
                onClick={() => navigate(`/chat/${other._id}`)}
                className={`w-full flex items-center gap-3 p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 ${other._id === userId ? 'bg-brand-50 dark:bg-brand-900/30' : ''}`}
              >
                <div className="relative">
                  <img src={other.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(other.name)}`} className="h-10 w-10 rounded-full object-cover" alt={other.name} />
                  {onlineUsers.has(other._id) && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{other.name}</p>
                  <p className="text-xs text-slate-500 truncate">{c.text}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-2 flex flex-col">
          {!userId ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500">Select a conversation to start chatting.</div>
          ) : loading ? <Loader /> : (
            <>
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                {activeUser && (
                  <>
                    <img src={activeUser.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(activeUser.name)}`} className="h-9 w-9 rounded-full object-cover" alt={activeUser.name} />
                    <div>
                      <Link to={`/profile/${activeUser._id}`} className="text-sm font-medium hover:text-brand-600">{activeUser.name}</Link>
                      <p className="text-xs text-slate-500">{onlineUsers.has(activeUser._id) ? 'Online' : 'Offline'}{typing ? ' · typing…' : ''}</p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {messages.map((m) => (
                  <div key={m._id} className={`flex ${m.sender._id === user._id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-3.5 py-2 text-sm ${m.sender._id === user._id ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-slate-100 dark:bg-slate-800 rounded-bl-sm'}`}>
                      {m.text}
                      <p className={`mt-0.5 text-[10px] ${m.sender._id === user._id ? 'text-brand-100' : 'text-slate-400'}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                <input value={text} onChange={(e) => handleTyping(e.target.value)} className="input-field flex-1" placeholder="Type a message…" />
                <button type="submit" className="btn-primary !px-3.5"><Send className="h-4 w-4" /></button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
