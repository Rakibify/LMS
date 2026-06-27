import { useState, useRef, useEffect } from 'react';
import { Phone, MessageCircle, Mail, X, Send, Bot, User, ArrowLeft, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { useFooterSettings } from '@/hooks/useFooterSettings';
import { useAiChatSettings } from '@/hooks/useAiChatSettings';
import { useAiChat, ChatUserContext } from '@/hooks/useAiChat';
import supportAgentImg from '@/assets/support-agent.png';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Label } from './ui/label';

const HelplineWidget = () => {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'menu' | 'form' | 'chat'>('menu');
  
  const { settings } = useGeneralSettings();
  const { footerSettings: fs } = useFooterSettings();
  const { settings: aiSettings } = useAiChatSettings();
  
  const { messages, loading: chatLoading, chatContext, saveContext, sendMessage } = useAiChat();
  const [inputMsg, setInputMsg] = useState('');
  
  const [formData, setFormData] = useState({ name: '', email: '', whatsapp: '' });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const waNumber = settings.whatsapp_number || '';
  const phoneDisplay = waNumber.startsWith('880') ? '0' + waNumber.slice(3) : waNumber;
  const contactEmail = fs.contact_email || '';

  useEffect(() => {
    if (view === 'chat' && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, view, chatLoading]);

  const handleStartChat = () => {
    if (chatContext?.name && chatContext?.email) {
      setView('chat');
    } else {
      setView('form');
    }
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    saveContext(formData as ChatUserContext);
    setView('chat');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    sendMessage(inputMsg);
    setInputMsg('');
  };

  return (
    <div className="fixed bottom-20 right-4 z-50">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`rounded-2xl bg-card border border-border/50 shadow-2xl overflow-hidden ${view !== 'menu' ? 'w-80 h-[450px] flex flex-col' : 'w-72'}`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                {view !== 'menu' && (
                  <button onClick={() => setView('menu')} className="text-white hover:text-white/80 mr-1">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div>
                  <span className="font-bold text-sm text-white block">
                    {view === 'chat' ? 'AI সাপোর্ট' : 'কাস্টমার সাপোর্ট'}
                  </span>
                  <span className="text-[11px] text-white/80 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span> অনলাইনে আছি
                  </span>
                </div>
              </div>
              <button onClick={() => { setOpen(false); setView('menu'); }} className="text-white/80 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden bg-secondary/20 relative">
              
              {/* MENU VIEW */}
              {view === 'menu' && (
                <div className="p-3 space-y-2">
                  {aiSettings.enabled && (
                    <button
                      onClick={handleStartChat}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Bot className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">AI চ্যাট সাপোর্ট</p>
                        <p className="text-xs text-muted-foreground">তাত্ক্ষণিক সমাধান পান</p>
                      </div>
                    </button>
                  )}

                  {phoneDisplay && (
                    <a href={`tel:${phoneDisplay}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-blue-500/15 flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">ফোন করুন</p>
                        <p className="text-xs text-muted-foreground">{phoneDisplay}</p>
                      </div>
                    </a>
                  )}

                  {waNumber && (
                    <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center shrink-0">
                        <MessageCircle className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">WhatsApp</p>
                        <p className="text-xs text-muted-foreground">মেসেজ পাঠান</p>
                      </div>
                    </a>
                  )}

                  {contactEmail && (
                    <a href={`mailto:${contactEmail}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">ইমেইল</p>
                        <p className="text-xs text-muted-foreground">{contactEmail}</p>
                      </div>
                    </a>
                  )}
                </div>
              )}

              {/* FORM VIEW */}
              {view === 'form' && (
                <div className="p-5 h-full flex flex-col justify-center">
                  <div className="text-center mb-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <MessageCircle className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-bold">চ্যাট শুরু করুন</h3>
                    <p className="text-xs text-muted-foreground mt-1">আমাদের AI এজেন্টের সাথে কথা বলতে আপনার তথ্য দিন</p>
                  </div>
                  
                  <form onSubmit={submitForm} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs">আপনার নাম *</Label>
                      <Input required placeholder="নাম লিখুন" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">ইমেইল *</Label>
                      <Input required type="email" placeholder="example@gmail.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="h-9 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">WhatsApp নাম্বার (ঐচ্ছিক)</Label>
                      <Input placeholder="017XXXXXX" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} className="h-9 text-sm" />
                    </div>
                    <Button type="submit" className="w-full mt-2 h-9 text-sm">চ্যাট শুরু করুন</Button>
                  </form>
                </div>
              )}

              {/* CHAT VIEW */}
              {view === 'chat' && (
                <div className="flex flex-col h-full relative">
                  <div className="flex-1 p-3 space-y-4 overflow-y-auto scrollbar-thin">
                    {messages.length === 0 && (
                      <div className="text-center mt-10">
                        <Bot className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground">কীভাবে আপনাকে সাহায্য করতে পারি?</p>
                      </div>
                    )}
                    
                    {messages.map((msg) => (
                      <div key={msg.id} className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 ${msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-orange-500/20 text-orange-600'}`}>
                          {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                        </div>
                        <div className={`p-2.5 rounded-xl text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-card border border-border/50 text-foreground rounded-tl-none shadow-sm'}`}>
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        </div>
                      </div>
                    ))}
                    
                    {chatLoading && (
                      <div className="flex gap-2 max-w-[85%]">
                        <div className="w-6 h-6 rounded-full bg-orange-500/20 text-orange-600 flex items-center justify-center shrink-0 mt-1">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                        <div className="p-3 rounded-xl bg-card border border-border/50 rounded-tl-none shadow-sm">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input form */}
                  <div className="p-2 bg-card border-t border-border shrink-0">
                    <form onSubmit={handleSend} className="flex items-center gap-2">
                      <Input
                        value={inputMsg}
                        onChange={(e) => setInputMsg(e.target.value)}
                        placeholder="আপনার প্রশ্ন লিখুন..."
                        className="flex-1 h-10 bg-secondary/50 border-transparent focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary text-sm"
                        disabled={chatLoading}
                      />
                      <Button type="submit" size="icon" className="h-10 w-10 shrink-0" disabled={!inputMsg.trim() || chatLoading}>
                        <Send className="w-4 h-4" />
                      </Button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Only in Menu */}
            {view === 'menu' && (
              <div className="px-4 py-2 border-t border-border/20 text-center shrink-0 bg-card">
                <p className="text-[11px] text-muted-foreground">সকাল ৯টা - রাত ১০টা</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.button
            key="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setOpen(true);
              if (settings.enabled && chatContext?.name) {
                // optional auto open chat
              }
            }}
            className="w-14 h-14 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden border-2 border-primary/20 hover:border-primary/50 transition-colors flex items-center justify-center"
          >
            <img src={supportAgentImg} alt="Support" className="w-full h-full object-cover object-center" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HelplineWidget;
