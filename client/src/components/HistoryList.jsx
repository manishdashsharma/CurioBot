import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Calendar, ArrowRight } from 'lucide-react';

const HistoryList = ({ history, onSelectChat }) => {
  if (!history || history.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-100 p-6 rounded-full inline-block mb-4">
          <MessageSquare size={48} className="text-gray-300" />
        </div>
        <h3 className="text-xl font-display font-bold text-gray-500">No chats yet!</h3>
        <p className="text-gray-400">Start a new adventure to see it here.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {history.map((chat, index) => (
        <motion.div
          key={chat.chat_id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.03, rotate: 1 }}
          onClick={() => onSelectChat(chat.chat_id)}
          className="bg-white p-5 rounded-2xl border-3 border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] transition-all cursor-pointer relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
            <MessageSquare size={64} />
          </div>

          <h3 className="text-lg font-bold font-display text-gray-800 mb-2 truncate pr-4">
            {chat.topic}
          </h3>
          
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Calendar size={14} />
            <span>{new Date(chat.created_at).toLocaleDateString()}</span>
          </div>

          <div className="flex justify-between items-center mt-auto">
            <span className={`px-2 py-1 rounded-lg text-xs font-bold border-2 ${
              chat.status === 'active' 
                ? 'bg-green-100 text-green-700 border-green-200' 
                : 'bg-gray-100 text-gray-600 border-gray-200'
            }`}>
              {chat.status.toUpperCase()}
            </span>
            
            <div className="w-8 h-8 rounded-full bg-brand-primary text-white flex items-center justify-center border-2 border-gray-900 shadow-sm opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all">
              <ArrowRight size={16} strokeWidth={3} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default HistoryList;
