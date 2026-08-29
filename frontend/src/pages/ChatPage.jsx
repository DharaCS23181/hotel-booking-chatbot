import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatWindow from '../components/ChatWindow';
import ChatInput from '../components/ChatInput';
import SuggestionChips from '../components/SuggestionChips';

export default function ChatPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      content: 'Hello! I am your AI travel assistant. Where would you like to find a hotel today?',
      hotels: [],
      searchLocation: null
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => Math.random().toString(36).substring(2, 15));
  const [initialQueryProcessed, setInitialQueryProcessed] = useState(false);

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      hotels: [],
      searchLocation: null
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          message: text
        })
      });

      if (!response.ok) {
        throw new Error('API response was not ok');
      }

      const data = await response.json();
      
      const botMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: data.reply || "I'm sorry, I couldn't understand that.",
        hotels: data.hotels || [],
        searchLocation: data.search_location || null
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: "Sorry, I couldn't complete the hotel search right now. Please try again.",
        hotels: [],
        searchLocation: null
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    
    if (q && !initialQueryProcessed) {
      setInitialQueryProcessed(true);
      sendMessage(q);
      // Clean up the URL
      navigate('/chat', { replace: true });
    }
  }, [location, initialQueryProcessed, navigate]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-bg-primary relative">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-[1500px] mx-auto h-full flex flex-col">
          
          {messages.length === 1 && !initialQueryProcessed && (
            <div className="mt-4 mb-8">
              <SuggestionChips onSelect={sendMessage} />
            </div>
          )}
          
          <ChatWindow messages={messages} isTyping={isTyping} />
        </div>
      </div>

      <div className="p-4 bg-bg-secondary border-t border-border-main z-10 w-full">
        <div className="max-w-[1500px] mx-auto">
          <ChatInput onSendMessage={sendMessage} disabled={isTyping} />
        </div>
      </div>
    </div>
  );
}
