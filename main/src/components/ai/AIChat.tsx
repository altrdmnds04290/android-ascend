import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, MicOff, Trash2, Loader2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/stores/useAppStore';
import { useOllama, OllamaMessage } from '@/hooks/useOllama';
import { toast } from 'sonner';

const AVAILABLE_MODELS = [
  'llama3.2',
  'llama3.1',
  'mistral',
  'phi3',
  'gemma2',
  'qwen2.5',
];

export const AIChat = () => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedModel, setSelectedModel] = useState('llama3.2');
  const [showModelSelect, setShowModelSelect] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { aiMessages, addAIMessage, isAILoading, setAILoading, clearAIMessages } = useAppStore();
  const { streamChat, error } = useOllama();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [aiMessages, streamingContent]);

  const handleSend = async () => {
    if (!input.trim() || isAILoading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message
    addAIMessage({
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    });

    setAILoading(true);
    setStreamingContent('');

    // Build message history for context
    const messages: OllamaMessage[] = [
      { role: 'system', content: 'You are a helpful AI assistant running on NexusOS. Be concise and helpful.' },
      ...aiMessages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: userMessage },
    ];

    let fullResponse = '';

    try {
      await streamChat(
        messages,
        selectedModel,
        (token) => {
          fullResponse += token;
          setStreamingContent(fullResponse);
        },
        () => {
          // On complete, add the full message to store
          addAIMessage({
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: fullResponse,
            timestamp: new Date(),
          });
          setStreamingContent('');
          setAILoading(false);
        }
      );
    } catch (err) {
      console.error('Chat error:', err);
      toast.error('Failed to connect to Ollama. Make sure it\'s running on port 11434.');
      setAILoading(false);
      setStreamingContent('');
    }
  };

  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      toast.info('Voice input activated');
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Model selector */}
      <div className="px-4 py-2 border-b border-border/50">
        <button
          onClick={() => setShowModelSelect(!showModelSelect)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-hover text-sm"
        >
          <Settings className="w-4 h-4" />
          <span className="text-muted-foreground">Model:</span>
          <span className="text-primary font-medium">{selectedModel}</span>
        </button>
        
        {showModelSelect && (
          <div className="mt-2 p-2 rounded-lg glass grid grid-cols-2 gap-1">
            {AVAILABLE_MODELS.map((model) => (
              <button
                key={model}
                onClick={() => {
                  setSelectedModel(model);
                  setShowModelSelect(false);
                }}
                className={cn(
                  'px-3 py-1.5 rounded text-xs font-medium transition-all',
                  selectedModel === model
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:bg-muted/50'
                )}
              >
                {model}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-auto p-4 space-y-4 hide-scrollbar">
        {aiMessages.length === 0 && !streamingContent ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4 neon-glow">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">NexusOS AI</h3>
            <p className="text-sm text-muted-foreground max-w-[200px]">
              Powered by your local Ollama server. Start chatting!
            </p>
            <p className="text-xs text-muted-foreground/60 mt-2">
              Model: {selectedModel}
            </p>
          </div>
        ) : (
          <>
            {aiMessages.map((message, index) => (
              <div
                key={message.id || index}
                className={cn(
                  'flex',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2.5',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'glass rounded-bl-md'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <span className="text-[10px] opacity-60 mt-1 block">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {/* Streaming response */}
            {streamingContent && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl px-4 py-2.5 glass rounded-bl-md">
                  <p className="text-sm whitespace-pre-wrap">{streamingContent}</p>
                  <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
                </div>
              </div>
            )}
            
            {/* Loading indicator */}
            {isAILoading && !streamingContent && (
              <div className="flex justify-start">
                <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}

        {/* Error display */}
        {error && (
          <div className="text-center py-2">
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        {/* Clear chat button */}
        {aiMessages.length > 0 && (
          <button
            onClick={clearAIMessages}
            className="flex items-center gap-2 mx-auto text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Clear chat
          </button>
        )}
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleVoice}
            className={cn(
              'p-2.5 rounded-xl transition-all',
              isListening ? 'bg-destructive text-destructive-foreground animate-pulse' : 'glass-hover'
            )}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Message NexusOS AI..."
            className="flex-1 input-glass"
            disabled={isAILoading}
          />
          
          <button
            onClick={handleSend}
            disabled={!input.trim() || isAILoading}
            className={cn(
              'p-2.5 rounded-xl transition-all',
              input.trim() && !isAILoading
                ? 'btn-neon'
                : 'glass opacity-50 cursor-not-allowed'
            )}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
