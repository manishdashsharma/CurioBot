import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, MessageCircle, LogOut, Plus } from 'lucide-react';
import api from '../api';
import ChatInterface from '../components/ChatInterface';
import HistoryList from '../components/HistoryList';

const Dashboard = () => {
  const [session, setSession] = useState(null);
  const [chats, setChats] = useState([]); // List of chat summaries
  const [selectedChatId, setSelectedChatId] = useState(null);
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const storedSession = localStorage.getItem('curio_session');
    if (!storedSession) {
      navigate('/');
      return;
    }
    const sess = JSON.parse(storedSession);
    setSession(sess);
    fetchSessionStatus(sess.session_id);
  }, []);

  const fetchSessionStatus = async (sessionId) => {
    try {
      const res = await api.get(`/session/${sessionId}/status`);
      if (res.data.success) {
        setChats(res.data.data.chats);
      }
    } catch (err) {
      console.error("Failed to fetch session:", err);
      // If session invalid, logout
      if (err.response?.status === 404) handleLogout();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('curio_session');
    navigate('/');
  };

  const handleStartNewChat = () => {
    setSelectedChatId(null);
    setIsSidebarOpen(false);
  };

  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    setIsSidebarOpen(false);
  };

  if (!session) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row relative">
      {/* Mobile Header */}
      <div className="md:hidden bg-white p-4 flex justify-between items-center border-b-2 border-gray-900 z-30 sticky top-0">
        <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-cover rounded-full" />
            <span className="font-display font-bold text-lg text-gray-800">CurioBot</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-gray-100 rounded-lg">
            {isSidebarOpen ? <LogOut size={24} className="rotate-180" /> : <LayoutDashboard size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 w-64 bg-white border-r-3 border-gray-900 
        flex flex-col py-8 z-40 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="mb-8 px-6 flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-12 h-12 object-cover rounded-full" />
          <span className="font-display font-bold text-xl text-gray-800">
            CurioBot
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 space-y-3">
          <NavItem 
            icon={<Plus size={24} />} 
            label="New Adventure" 
            active={!selectedChatId}
            onClick={handleStartNewChat} 
          />
          
          <div className="pt-4 pb-2">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-2">Your Adventures</h3>
            <div className="space-y-2">
                {chats.length === 0 ? (
                    <p className="text-sm text-gray-400 px-2 italic">No adventures yet!</p>
                ) : (
                    chats.map(chat => (
                        <button
                            key={chat.chat_id}
                            onClick={() => handleSelectChat(chat.chat_id)}
                            className={`w-full text-left p-3 rounded-xl transition-all text-sm font-bold truncate border-2 ${
                                selectedChatId === chat.chat_id
                                ? 'bg-white border-gray-900 shadow-sm text-brand-primary'
                                : 'text-gray-600 border-transparent hover:bg-gray-50'
                            }`}
                        >
                            {chat.topic}
                        </button>
                    ))
                )}
            </div>
          </div>
        </div>

        <div className="p-4 mt-auto">
          <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-100 mb-4">
            <p className="text-xs font-bold text-gray-500 uppercase">Your Session</p>
            <p className="text-sm font-bold text-gray-800 truncate">{session.email}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-start gap-3 p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-bold"
          >
            <LogOut size={24} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-[calc(100vh-74px)] md:h-screen flex flex-col p-4 md:p-8 overflow-hidden">
        <header className="mb-4 md:mb-6 hidden md:block">
            <h1 className="text-3xl font-display font-bold text-gray-800">
                {selectedChatId ? 'Continuing Adventure...' : 'Start a New Journey!'}
            </h1>
        </header>

        {/* Chat Interface Always Visible */}
        <ChatInterface 
            session={session} 
            initialChatId={selectedChatId}
            onChatStarted={() => fetchSessionStatus(session.session_id)}
            key={selectedChatId || 'new'} // Force re-render on chat switch
        />
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-start gap-4 p-4 rounded-xl transition-all border-2 ${
      active 
        ? 'bg-brand-primary text-white border-gray-900 shadow-comic' 
        : 'text-gray-500 border-transparent hover:bg-gray-100'
    }`}
  >
    {icon}
    <span className="font-bold">{label}</span>
  </button>
);

export default Dashboard;
