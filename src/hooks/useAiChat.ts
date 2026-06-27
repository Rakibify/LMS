import { useState, useEffect } from 'react';
import { useAiChatSettings } from './useAiChatSettings';
import { useAuth } from '@/contexts/AuthContext';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export interface ChatUserContext {
  name: string;
  email: string;
  whatsapp: string;
}

export const useAiChat = () => {
  const { settings } = useAiChatSettings();
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentKeyIndex, setCurrentKeyIndex] = useState(0);
  
  // Try to load pre-chat data from local storage or auth profile
  const [chatContext, setChatContext] = useState<ChatUserContext | null>(null);

  useEffect(() => {
    // If logged in, automatically set context
    if (user && profile) {
      setChatContext({
        name: profile.name || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        whatsapp: profile.whatsapp || ''
      });
    } else {
      // Try to load from localStorage for guests
      const saved = localStorage.getItem('ai_chat_context');
      if (saved) {
        try {
          setChatContext(JSON.parse(saved));
        } catch (e) {}
      }
    }
    
    // Load messages
    const savedMessages = localStorage.getItem('ai_chat_messages');
    if (savedMessages) {
      try {
        const parsed = JSON.parse(savedMessages);
        setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
      } catch (e) {}
    }
  }, [user, profile]);

  const saveContext = (context: ChatUserContext) => {
    setChatContext(context);
    localStorage.setItem('ai_chat_context', JSON.stringify(context));
  };

  const saveMessages = (newMessages: ChatMessage[]) => {
    setMessages(newMessages);
    localStorage.setItem('ai_chat_messages', JSON.stringify(newMessages));
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('ai_chat_messages');
  };

  const generateWithFallback = async (prompt: string, contextMsgs: ChatMessage[], retryCount = 0): Promise<string> => {
    if (!settings.enabled || !settings.api_keys) throw new Error('AI Chat is disabled');
    
    const validKeys = settings.api_keys.filter(k => k.trim().length > 0);
    if (validKeys.length === 0) throw new Error('No API keys configured');

    const keyIndex = (currentKeyIndex + retryCount) % validKeys.length;
    const apiKey = validKeys[keyIndex];

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: `${settings.system_prompt}\n\nCustomer Details: Name: ${chatContext?.name}, Email: ${chatContext?.email}, WhatsApp: ${chatContext?.whatsapp}` }]
          },
          contents: [
            ...contextMsgs.map(m => ({
              role: m.role,
              parts: [{ text: m.content }]
            })),
            { role: 'user', parts: [{ text: prompt }] }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800,
          }
        })
      });

      if (response.status === 429) {
        // Rate limited, try next key
        if (retryCount < validKeys.length - 1) {
          console.log(`Key ${keyIndex} rate limited, falling back...`);
          setCurrentKeyIndex((keyIndex + 1) % validKeys.length);
          return generateWithFallback(prompt, contextMsgs, retryCount + 1);
        } else {
          throw new Error('All API keys are exhausted or rate limited.');
        }
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `API Error: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not understand that.';
    } catch (error: any) {
      if (retryCount < validKeys.length - 1 && error.message.includes('API Error')) {
        setCurrentKeyIndex((keyIndex + 1) % validKeys.length);
        return generateWithFallback(prompt, contextMsgs, retryCount + 1);
      }
      throw error;
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    const updatedMessages = [...messages, userMessage];
    saveMessages(updatedMessages);
    setLoading(true);

    try {
      // Keep last 10 messages for context
      const contextMsgs = updatedMessages.slice(-11, -1);
      const reply = await generateWithFallback(text, contextMsgs);
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: reply,
        timestamp: new Date()
      };
      
      saveMessages([...updatedMessages, botMessage]);
    } catch (error: any) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: `Error: ${error.message || 'Something went wrong.'}`,
        timestamp: new Date()
      };
      saveMessages([...updatedMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return {
    settings,
    messages,
    loading,
    chatContext,
    saveContext,
    sendMessage,
    clearChat
  };
};
