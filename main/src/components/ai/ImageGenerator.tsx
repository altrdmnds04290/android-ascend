import { useState } from 'react';
import { Image, Wand2, Download, RefreshCw, Sparkles, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useOllama } from '@/hooks/useOllama';

const stylePresets = [
  { id: 'photorealistic', name: 'Photorealistic', emoji: '📷' },
  { id: 'anime', name: 'Anime', emoji: '🎨' },
  { id: 'digital-art', name: 'Digital Art', emoji: '💻' },
  { id: '3d-render', name: '3D Render', emoji: '🎮' },
  { id: 'oil-painting', name: 'Oil Painting', emoji: '🖼️' },
  { id: 'pixel-art', name: 'Pixel Art', emoji: '👾' },
];

interface GeneratedPrompt {
  id: string;
  original: string;
  enhanced: string;
  style: string;
  timestamp: Date;
}

export const ImageGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('digital-art');
  const [generatedPrompts, setGeneratedPrompts] = useState<GeneratedPrompt[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const { generateImagePrompt, isLoading } = useOllama();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    try {
      const enhanced = await generateImagePrompt(prompt, selectedStyle);
      
      const newPrompt: GeneratedPrompt = {
        id: Date.now().toString(),
        original: prompt,
        enhanced,
        style: selectedStyle,
        timestamp: new Date(),
      };
      
      setGeneratedPrompts(prev => [newPrompt, ...prev]);
      toast.success('Enhanced prompt generated!');
    } catch (err) {
      toast.error('Failed to generate. Check Ollama connection.');
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="flex flex-col h-full p-4">
      {/* Prompt input */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your image... (e.g., 'A futuristic city at sunset with flying cars')"
            className="w-full input-glass min-h-[80px] resize-none pr-10"
            disabled={isLoading}
          />
          <Wand2 className="absolute right-3 top-3 w-5 h-5 text-muted-foreground" />
        </div>

        {/* Style presets */}
        <div className="flex flex-wrap gap-2">
          {stylePresets.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                selectedStyle === style.id
                  ? 'bg-primary/20 text-primary border border-primary/30 neon-glow-subtle'
                  : 'glass-hover'
              )}
            >
              <span className="mr-1">{style.emoji}</span>
              {style.name}
            </button>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={isLoading || !prompt.trim()}
        className={cn(
          'w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 mb-4',
          isLoading || !prompt.trim()
            ? 'glass opacity-50 cursor-not-allowed'
            : 'btn-neon'
        )}
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Enhance Prompt
          </>
        )}
      </button>

      {/* Info text */}
      <p className="text-xs text-muted-foreground text-center mb-4">
        AI will enhance your prompt for use with Stable Diffusion, DALL-E, or Midjourney
      </p>

      {/* Results */}
      <div className="flex-1 overflow-auto hide-scrollbar space-y-3">
        {generatedPrompts.length > 0 ? (
          generatedPrompts.map((item) => (
            <div key={item.id} className="glass rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {stylePresets.find(s => s.id === item.style)?.emoji} {item.style}
                </span>
                <span className="text-[10px] text-muted-foreground/60">
                  {item.timestamp.toLocaleTimeString()}
                </span>
              </div>
              
              <p className="text-xs text-muted-foreground italic">
                Original: "{item.original}"
              </p>
              
              <div className="relative">
                <p className="text-sm pr-8">{item.enhanced}</p>
                <button
                  onClick={() => copyToClipboard(item.enhanced, item.id)}
                  className="absolute top-0 right-0 p-1.5 rounded-lg glass-hover"
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4 neon-glow">
              <Image className="w-8 h-8 text-accent" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your enhanced prompts will appear here
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Copy them to use in your favorite image generator
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
