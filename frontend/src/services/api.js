const API_URL = import.meta.env.VITE_API_URL;

export const api = {
  getHealth: async () => {
    const response = await fetch(`${API_URL}/api/v1/health`);
    if (!response.ok) throw new Error('Network response was not ok');
    return response.json();
  },
  
  sendMessage: async (sessionId, message) => {
    const response = await fetch(`${API_URL}/api/v1/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, message })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'API response was not ok');
    }
    
    return response.json();
  }
};
