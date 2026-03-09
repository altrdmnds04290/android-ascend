import { useState, useCallback } from 'react';

// Default to localhost, user can change this
const OLLAMA_BASE_URL = 'http://localhost:11434';

export interface OllamaMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
}

export const useOllama = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // List available models
  const listModels = useCallback(async (): Promise<OllamaModel[]> => {
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
      if (!response.ok) throw new Error('Failed to fetch models');
      const data = await response.json();
      return data.models || [];
    } catch (err) {
      console.error('Failed to list models:', err);
      return [];
    }
  }, []);

  // Stream chat completion
  const streamChat = useCallback(async (
    messages: OllamaMessage[],
    model: string = 'llama3.2',
    onToken: (token: string) => void,
    onComplete: () => void
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) {
              onToken(json.message.content);
            }
            if (json.done) {
              onComplete();
              setIsLoading(false);
              return;
            }
          } catch {
            // Partial JSON, continue
          }
        }
      }

      onComplete();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error('Ollama stream error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generate text (non-streaming)
  const generate = useCallback(async (
    prompt: string,
    model: string = 'llama3.2',
    system?: string
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt,
          system,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.status}`);
      }

      const data = await response.json();
      return data.response || '';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generate image description (for image generation workflow)
  const generateImagePrompt = useCallback(async (
    userPrompt: string,
    style: string,
    model: string = 'llama3.2'
  ): Promise<string> => {
    const systemPrompt = `You are an expert at creating detailed image generation prompts. 
Given a user's description and style preference, create a detailed, vivid prompt that would generate a stunning image.
Style: ${style}
Only output the enhanced prompt, nothing else.`;

    return generate(userPrompt, model, systemPrompt);
  }, [generate]);

  // Generate music/lyrics
  const generateMusic = useCallback(async (
    prompt: string,
    genre: string,
    type: 'lyrics' | 'chords' | 'structure',
    model: string = 'llama3.2'
  ): Promise<string> => {
    const systemPrompts = {
      lyrics: `You are a talented songwriter. Write creative, emotional lyrics based on the user's prompt in the ${genre} genre. Format with verses, chorus, and bridge clearly labeled.`,
      chords: `You are a music theory expert. Create a chord progression for a ${genre} song based on the user's prompt. Include the progression, tempo suggestion, and key.`,
      structure: `You are a music producer. Create a detailed song structure for a ${genre} track based on the user's prompt. Include sections, timing, instruments, and production notes.`,
    };

    return generate(prompt, model, systemPrompts[type]);
  }, [generate]);

  return {
    isLoading,
    error,
    listModels,
    streamChat,
    generate,
    generateImagePrompt,
    generateMusic,
  };
};
