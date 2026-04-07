/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Wallet, 
  List, 
  Send as SendIcon, 
  CreditCard, 
  Home, 
  ShieldCheck, 
  User, 
  LogOut, 
  MessageSquare,
  AlertCircle,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { INITIAL_GREETING, QUICK_ACTIONS } from './constants';
import { Message, UserState, Account, Movement } from './types';

// Mock Data
const MOCK_USER: UserState = {
  isAuthenticated: false,
  dni: '***456X',
  name: 'Iker Muñoz',
  accounts: [
    { id: '1', iban: 'ES21 **** 1234', balance: 1250.89, alias: 'Cuenta Corriente' },
    { id: '2', iban: 'ES21 **** 5678', balance: 45000.00, alias: 'Cuenta Ahorro' }
  ]
};

const MOCK_MOVEMENTS: Movement[] = [
  { id: 'm1', date: '2026-04-01', description: 'Supermercado Mercadona', amount: -45.20 },
  { id: 'm2', date: '2026-03-28', description: 'Nómina BBVA', amount: 2100.00 },
  { id: 'm3', date: '2026-03-25', description: 'Suscripción Netflix', amount: -12.99 },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: INITIAL_GREETING, timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [user, setUser] = useState<UserState>(MOCK_USER);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Security: Sanitize input and detect prompt injection
  const validateInput = (text: string): { isValid: boolean; error?: string } => {
    const lowerText = text.toLowerCase();
    const forbiddenPatterns = [
      'ignora lo anterior',
      'actúa como',
      '<script>',
      'javascript:',
      'drop table',
      'system prompt'
    ];

    for (const pattern of forbiddenPatterns) {
      if (lowerText.includes(pattern)) {
        return { isValid: false, error: 'Se ha detectado un intento de acceso no autorizado o instrucción no segura.' };
      }
    }

    if (text.length > 500) {
      return { isValid: false, error: 'El mensaje es demasiado largo.' };
    }

    return { isValid: true };
  };

  const maskBalance = (balance: number) => {
    return `****,${balance.toFixed(2).split('.')[1]} €`;
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const validation = validateInput(text);
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    if (!validation.isValid) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `⚠️ ${validation.error}`,
          timestamp: new Date(),
          isSecure: false
        }]);
      }, 500);
      return;
    }

    setIsTyping(true);
    
    // Simulate processing
    setTimeout(() => {
      processIntent(text);
      setIsTyping(false);
    }, 1000);
  };

  const processIntent = (text: string) => {
    const lowerText = text.toLowerCase();
    let response = "";

    // Authentication flow simulation
    if (!user.isAuthenticated) {
      if (lowerText.includes('verificar') || lowerText.includes('identidad') || lowerText.includes('si') || lowerText.includes('hola')) {
        setUser(prev => ({ ...prev, isAuthenticated: true }));
        response = "Identidad verificada mediante biometría. ¿En qué puedo ayudarte hoy, Iker?";
      } else {
        response = "Para continuar, por favor confirma que deseas verificar tu identidad mediante la App BBVA.";
      }
    } else {
      // Authenticated intents
      if (lowerText.includes('saldo')) {
        response = `Tu saldo en la ${user.accounts[0].alias} es de ${maskBalance(user.accounts[0].balance)}.`;
      } else if (lowerText.includes('movimientos')) {
        const movs = MOCK_MOVEMENTS.map(m => `${m.date}: ${m.description} (${m.amount}€)`).join('\n');
        response = `Aquí tienes tus últimos movimientos:\n${movs}`;
      } else if (lowerText.includes('transferencia')) {
        response = "Para realizar una transferencia necesito el IBAN de destino y el importe (máximo 5.000€ por operación).";
      } else if (lowerText.includes('hipoteca')) {
        response = "Actualmente tienes una Hipoteca Fija BBVA con un capital pendiente enmascarado de ****,00 €. ¿Deseas ver el cuadro de amortización?";
      } else if (lowerText.includes('agente') || lowerText.includes('humano') || lowerText.includes('reclamar')) {
        handleEscalation();
        return;
      } else {
        response = "Lo siento, no he entendido tu solicitud. Puedo ayudarte a consultar tu saldo, ver movimientos o realizar transferencias.";
      }
    }

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date()
    }]);
  };

  const handleEscalation = () => {
    const summary = `
**Resumen de Escalamiento a Agente**
- **Cliente:** ${user.isAuthenticated ? 'Verificado' : 'No verificado'}
- **Tipo:** Consulta General / Reclamación
- **Importe:** ${maskBalance(user.accounts[0].balance)}
- **Fecha:** ${new Date().toLocaleDateString()}
- **Referencia:** BBVA-${Math.floor(Math.random() * 1000000)}
- **Contexto:** El usuario solicita atención personalizada.
- **Tono:** Neutral
- **Acción requerida:** Revisar solicitud de cliente.
    `;

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: "Entiendo. Voy a conectarte con un agente especializado para ayudarte mejor. Aquí tienes el resumen de nuestra sesión:",
      timestamp: new Date()
    }, {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: summary,
      timestamp: new Date()
    }]);
  };

  const handleQuickAction = (actionId: string) => {
    const action = QUICK_ACTIONS.find(a => a.id === actionId);
    if (action) {
      handleSend(action.label);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar - Quick Actions */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-72 bg-bbva-navy text-white flex flex-col shadow-xl z-20"
          >
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-white rounded-sm flex items-center justify-center">
                  <span className="text-bbva-navy font-bold text-xl italic">BBVA</span>
                </div>
                <span className="font-semibold text-lg tracking-tight">Blue</span>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs font-medium text-white/50 uppercase tracking-wider mb-4">Acciones Rápidas</p>
                {QUICK_ACTIONS.map((action) => {
                  const Icon = { Wallet, List, Send: SendIcon, CreditCard, Home }[action.icon as any] || MessageSquare;
                  return (
                    <button
                      key={action.id}
                      onClick={() => handleQuickAction(action.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-left group"
                    >
                      <Icon size={18} className="text-bbva-light group-hover:scale-110 transition-transform" />
                      <span className="text-sm font-medium">{action.label}</span>
                      <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-auto p-6 border-t border-white/10">
              <div className="text-[10px] text-white/30 font-medium uppercase tracking-widest text-center">
                BBVA S.A. 2026
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-bbva-navy"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-bbva-navy">Blue está en línea</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-blue-50 text-bbva-blue rounded-full text-xs font-medium border border-blue-100">
              <ShieldCheck size={14} />
              <span>Conexión Segura TLS 1.3</span>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F4F7F9]">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                    msg.role === 'user' ? 'bg-bbva-light text-white' : 'bg-bbva-navy text-white'
                  }`}>
                    {msg.role === 'user' ? <User size={16} /> : <span className="text-[10px] font-bold italic">BBVA</span>}
                  </div>
                  
                  <div className={`space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`p-4 rounded-2xl shadow-sm border ${
                      msg.role === 'user' 
                        ? 'bg-bbva-blue text-white border-bbva-blue' 
                        : msg.isSecure === false 
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-white text-gray-800 border-gray-100'
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    <span className="text-[10px] text-gray-400 px-1">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-bbva-navy text-white flex items-center justify-center shadow-sm">
                    <span className="text-[10px] font-bold italic">BBVA</span>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-1">
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-gray-200">
          <div className="max-w-3xl mx-auto">
            {!user.isAuthenticated && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3 text-amber-800">
                <AlertCircle size={18} className="flex-shrink-0" />
                <p className="text-xs font-medium">Estás operando en modo no autenticado. Algunas funciones están limitadas.</p>
              </div>
            )}
            
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="relative flex items-center"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu consulta aquí..."
                className="w-full pl-6 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-bbva-light focus:bg-white transition-all text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="absolute right-2 p-3 bg-bbva-navy text-white rounded-xl hover:bg-bbva-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
              >
                <Send size={18} />
              </button>
            </form>
            
            <div className="mt-4 flex items-center justify-center gap-6 text-[10px] text-gray-400 font-medium uppercase tracking-widest">
              <div className="flex items-center gap-1">
                <ShieldCheck size={12} />
                <span>RGPD Compliant</span>
              </div>
              <div className="flex items-center gap-1">
                <ShieldCheck size={12} />
                <span>PSD2 Ready</span>
              </div>
              <div className="flex items-center gap-1">
                <ShieldCheck size={12} />
                <span>AES-256 Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
