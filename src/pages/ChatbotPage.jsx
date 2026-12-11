import React, { useState, useEffect, useRef } from 'react';
import { callAI } from '../lib/ai';

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { text: "Namaste. The path to inner peace begins with understanding the self. How may I assist you on your journey today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    chatContainerRef.current?.scrollTo(0, chatContainerRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    const message = input.trim();
    if (!message || message.length > 4000 || isLoading) return;
    setMessages(prev => [...prev, { text: message, sender: 'user' }]);
    setInput('');
    setIsLoading(true);
    try {
      const { text } = await callAI('/api/ai/chat', { text: message });
      setMessages(prev => [...prev, { text, sender: 'bot' }]);
    } catch (error) {
      console.error('Chatbot Error:', error);
      setMessages(prev => [...prev, { text: error.message || 'I cannot respond right now. Please try again.', sender: 'bot' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-68px)] bg-stone-100">
      <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={chatContainerRef}>
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'bot' && <div className="w-8 h-8 rounded-full bg-amber-600 flex-shrink-0" />}
            <div className={`max-w-lg p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-amber-600 text-white rounded-br-none' : 'bg-white text-stone-800 rounded-bl-none shadow-md'}`}>
              <p>{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && <p className="text-center text-stone-500">Thinking...</p>}
      </div>
      <div className="p-4 bg-white border-t border-stone-200">
        <div className="flex items-center gap-4">
          <input type="text" value={input} maxLength={4000}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !isLoading && handleSend()}
            placeholder="Speak your mind..."
            className="w-full p-3 text-stone-700 bg-stone-100 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500"
            disabled={isLoading} />
          <button onClick={handleSend} disabled={isLoading || !input.trim()}
            className="bg-amber-600 text-white p-3 rounded-full hover:bg-amber-700 transition disabled:bg-stone-400">Send</button>
        </div>
        <p className="text-xs text-center text-stone-400 mt-2">Supportive guidance only; not a substitute for professional care.</p>
      </div>
    </div>
  );
}