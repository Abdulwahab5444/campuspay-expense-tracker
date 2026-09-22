import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Bot,
  Send,
  Key,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Compass,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  Zap,
  Info,
} from 'lucide-react';
import { ChatMessage, GeminiService, GeminiContext } from '../utils/geminiService';
import { AnalyticsSummary } from '../utils/analytics';
import { Expense, Category, PeerDue, Subscription } from '../types/expense';
import { Storage } from '../utils/storage';

interface GeminiCopilotProps {
  analytics: AnalyticsSummary;
  expenses: Expense[];
  categories: Category[];
  dues: PeerDue[];
  subscriptions: Subscription[];
}

const STARTER_PROMPTS = [
  'How can I save ₹1,500 this month on a student budget?',
  'Can I afford a dinner outing with friends this weekend?',
  'Give me a hostel meal plan to survive on my daily allowance',
  'Where is my money leaking the fastest and how to stop it?',
  'How to budget for upcoming semester exam week?',
];

export const GeminiCopilot: React.FC<GeminiCopilotProps> = ({
  analytics,
  expenses,
  categories,
  dues,
  subscriptions,
}) => {
  const [apiKey, setApiKey] = useState<string>(() => Storage.getGeminiApiKey());
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [inputKey, setInputKey] = useState(apiKey);
  const [savedKeyMsg, setSavedKeyMsg] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-msg',
      role: 'assistant',
      content:
        `Hey there! 👋 I'm your **CampusPay Copilot**.\n\n` +
        `I have real-time visibility into your student finances:\n` +
        `• **Daily Safe Allowance:** ₹${analytics.dailySafeAllowance}/day (${analytics.daysRemaining} days left)\n` +
        `• **Monthly Budget:** ₹${analytics.totalBudget.toLocaleString()} (₹${analytics.remainingBudget.toFixed(0)} remaining)\n` +
        `• **Health Score:** ${analytics.healthScore}/100\n\n` +
        `Ask me anything about stretching your pocket money, planning hostel meals, or cutting weekend spending!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    const context: GeminiContext = {
      analytics,
      expenses,
      categories,
      dues,
      subscriptions,
    };

    const answer = await GeminiService.askGemini(apiKey, query, messages, context);

    const assistantMsg: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: answer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsLoading(false);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    Storage.saveGeminiApiKey(inputKey);
    setApiKey(inputKey.trim());
    setSavedKeyMsg(true);
    setTimeout(() => {
      setSavedKeyMsg(false);
      setIsKeyModalOpen(false);
    }, 1200);
  };

  const handleClearApiKey = () => {
    Storage.saveGeminiApiKey('');
    setApiKey('');
    setInputKey('');
  };

  const handleClearChat = () => {
    if (window.confirm('Clear conversation history?')) {
      setMessages([
        {
          id: `welcome-${Date.now()}`,
          role: 'assistant',
          content: `Chat history cleared! How can I help with your campus budget today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900/10 via-purple-900/10 to-pink-900/10 dark:from-indigo-950/40 dark:via-purple-950/30 dark:to-pink-950/20 p-5 rounded-3xl border border-indigo-200/80 dark:border-indigo-800/60 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
            <Bot className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Campus AI Financial Copilot
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center space-x-1 ${
                  apiKey
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200'
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>{apiKey ? 'Gemini 1.5 Flash Live' : 'Smart Heuristics (Offline)'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Conversational budgeting advice tuned directly to your student income and spending habits.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsKeyModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-xs transition-colors"
          >
            <Key className="w-3.5 h-3.5 text-indigo-500" />
            <span>{apiKey ? 'Configure Gemini API' : 'Connect Gemini API'}</span>
          </button>

          <button
            onClick={handleClearChat}
            title="Reset Chat"
            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Chat Box */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col h-[560px] overflow-hidden">
        
        {/* Chat Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-xs ${
                    isUser
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600'
                      : 'bg-gradient-to-tr from-purple-600 to-pink-600'
                  }`}
                >
                  {isUser ? 'You' : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <div className="whitespace-pre-line prose-xs dark:prose-invert">
                    {msg.content}
                  </div>
                  <span
                    className={`block text-[10px] mt-2 ${
                      isUser ? 'text-indigo-200 text-right' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 text-white flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl px-4 py-3 border border-slate-200 dark:border-slate-800 flex items-center space-x-2">
                <RefreshCw className="w-4 h-4 text-indigo-500 animate-spin" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  CampusPay Copilot is thinking...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Starter Chips Bar */}
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/30 overflow-x-auto flex gap-2">
          {STARTER_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              disabled={isLoading}
              onClick={() => handleSendMessage(prompt)}
              className="text-[11px] px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap shadow-xs transition-colors active:scale-95 disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 sm:p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Ask your campus financial copilot anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
          />

          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white shadow-md shadow-indigo-500/20 active:scale-95 transition-all flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Gemini API Key Configuration Modal */}
      {isKeyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md p-6 animate-scaleUp">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2.5 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Google Gemini API Configuration
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Connect your free Gemini key for live conversational AI & Vision OCR
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 text-xs text-indigo-900 dark:text-indigo-200 space-y-1 mb-4">
              <p className="font-bold flex items-center space-x-1">
                <Info className="w-3.5 h-3.5" />
                <span>100% Free for Students:</span>
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                You can generate a free API key with a standard Google account at Google AI Studio. Your key is stored solely in your browser's local storage and never sent to third-party servers.
              </p>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-1 text-[11px]"
              >
                <span>Get Free Gemini Key on Google AI Studio</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <form onSubmit={handleSaveApiKey} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              {savedKeyMsg && (
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Gemini API Key Saved Successfully!</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                {apiKey ? (
                  <button
                    type="button"
                    onClick={handleClearApiKey}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700"
                  >
                    Remove Key
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsKeyModalOpen(false)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
                  >
                    Save Key
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
