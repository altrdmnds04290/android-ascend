import { useState } from 'react';
import { Music, RefreshCw, Sparkles, Copy, Check, FileText, Guitar, ListMusic } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useOllama } from '@/hooks/useOllama';

const genrePresets = [
  { id: 'pop', name: 'Pop', emoji: '🎤' },
  { id: 'rock', name: 'Rock', emoji: '🎸' },
  { id: 'electronic', name: 'Electronic', emoji: '🎹' },
  { id: 'hip-hop', name: 'Hip Hop', emoji: '🎧' },
  { id: 'jazz', name: 'Jazz', emoji: '🎷' },
  { id: 'classical', name: 'Classical', emoji: '🎻' },
];

const outputTypes = [
  { id: 'lyrics', name: 'Lyrics', icon: FileText },
  { id: 'chords', name: 'Chords', icon: Guitar },
  { id: 'structure', name: 'Structure', icon: ListMusic },
];

interface GeneratedContent {
  id: string;
  prompt: string;
  content: string;
  genre: string;
  type: 'lyrics' | 'chords' | 'structure';
  timestamp: Date;
}

export const MusicGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('pop');
  const [selectedType, setSelectedType] = useState<'lyrics' | 'chords' | 'structure'>('lyrics');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const { generateMusic, isLoading } = useOllama();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    try {
      const content = await generateMusic(prompt, selectedGenre, selectedType);
      
      const newContent: GeneratedContent = {
        id: Date.now().toString(),
        prompt,
        content,
        genre: selectedGenre,
        type: selectedType,
        timestamp: new Date(),
      };
      
      setGeneratedContent(prev => [newContent, ...prev]);
      toast.success(`${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} generated!`);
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
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your song... (e.g., 'An upbeat summer anthem about freedom')"
          className="w-full input-glass min-h-[60px] resize-none"
          disabled={isLoading}
        />

        {/* Output type */}
        <div className="flex gap-2">
          {outputTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id as 'lyrics' | 'chords' | 'structure')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all',
                selectedType === type.id
                  ? 'bg-primary/20 text-primary border border-primary/30 neon-glow-subtle'
                  : 'glass-hover'
              )}
            >
              <type.icon className="w-4 h-4" />
              {type.name}
            </button>
          ))}
        </div>

        {/* Genre presets */}
        <div className="flex flex-wrap gap-2">
          {genrePresets.map((genre) => (
            <button
              key={genre.id}
              onClick={() => setSelectedGenre(genre.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                selectedGenre === genre.id
                  ? 'bg-secondary/20 text-secondary border border-secondary/30'
                  : 'glass-hover'
              )}
            >
              <span className="mr-1">{genre.emoji}</span>
              {genre.name}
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
            Generate {outputTypes.find(t => t.id === selectedType)?.name}
          </>
        )}
      </button>

      {/* Results */}
      <div className="flex-1 overflow-auto hide-scrollbar space-y-3">
        {generatedContent.length > 0 ? (
          generatedContent.map((item) => (
            <div key={item.id} className="glass rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {genrePresets.find(g => g.id === item.genre)?.emoji} {item.genre}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                    {item.type}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(item.content, item.id)}
                  className="p-1.5 rounded-lg glass-hover"
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              <p className="text-xs text-muted-foreground italic">
                "{item.prompt}"
              </p>
              
              <div className="bg-background/30 rounded-lg p-3 max-h-[200px] overflow-auto hide-scrollbar">
                <pre className="text-sm whitespace-pre-wrap font-mono">{item.content}</pre>
              </div>
              
              <span className="text-[10px] text-muted-foreground/60">
                {item.timestamp.toLocaleTimeString()}
              </span>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4 neon-glow">
              <Music className="w-8 h-8 text-secondary" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your generated music content will appear here
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Create lyrics, chord progressions, or song structures
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
