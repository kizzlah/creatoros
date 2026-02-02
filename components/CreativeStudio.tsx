```javascript
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Search, Sparkles, Image as ImageIcon, Upload, Loader, ExternalLink, Key, Grid, LayoutTemplate, History, Download, Plus } from 'lucide-react';
import { useApp } from '../store';

type StudioTab = 'research' | 'generate' | 'edit';

const STYLE_PRESETS = [
  { id: 'cinematic', name: 'Cinematic', prompt: 'Cinematic lighting, 8k resolution, highly detailed, photorealistic, depth of field' },
  { id: 'studio', name: 'Studio Product', prompt: 'Professional product photography, studio lighting, clean background, commercial quality' },
  { id: 'social', name: 'Social Media', prompt: 'Bright, vibrant, engaging, lifestyle photography, trending aesthetic' },
  { id: 'neon', name: 'Neon Cyberpunk', prompt: 'Cyberpunk style, neon lights, night city, futuristic, high contrast' },
  { id: 'minimal', name: 'Minimalist', prompt: 'Minimalist, clean lines, pastel colors, soft lighting, negative space' },
];

const CreativeStudio = () => {
  const { projects } = useApp();
  const [activeTab, setActiveTab] = useState<StudioTab>('generate');
  
  // Common State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Research State
  const [researchQuery, setResearchQuery] = useState('');
  const [researchResult, setResearchResult] = useState('');
  const [researchSources, setResearchSources] = useState<any[]>([]);

  // Generator State
  const [genPrompt, setGenPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Edit State
  const [editPrompt, setEditPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceMimeType, setSourceMimeType] = useState<string>('image/png');
  const [editedImage, setEditedImage] = useState<string | null>(null);

  const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];
  const IMAGE_SIZES = ['1K', '2K', '4K'];

  const handleResearch = async () => {
    if (!researchQuery.trim()) return;
    setLoading(true);
    setError(null);
    setResearchResult('');
    setResearchSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: researchQuery,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      setResearchResult(response.text || 'No text response generated.');
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        setResearchSources(chunks);
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred during research.');
    } finally {
      setLoading(false);
    }
  };

  const checkApiKey = async () => {
    try {
      if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio.openSelectKey();
          // Assume success after dialog interaction, or retry logic can be added
          return true;
        }
        return true;
      }
    } catch (e) {
      console.error("Error checking API key:", e);
    }
    return true; // Fallback if window.aistudio is not available in dev environment
  };

  const handleGenerate = async () => {
    if (!genPrompt.trim()) return;
    setLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      await checkApiKey();
      
      // Re-initialize to ensure we pick up the latest key if it was just selected
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: genPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: imageSize
          },
        },
      });

      let foundImage = false;
      const parts = response.candidates?.[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData) {
            setGeneratedImage(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
            foundImage = true;
            break;
          }
        }
      }
      
      if (!foundImage) {
        throw new Error('No image was generated. Please try a different prompt.');
      }

    } catch (e: any) {
      if (e.message?.includes("Requested entity was not found")) {
        // Reset key selection if invalid
        if ((window as any).aistudio?.openSelectKey) {
            await (window as any).aistudio.openSelectKey();
            setError("Session expired or invalid key. Please try again.");
        }
      } else {
        setError(e.message || 'An error occurred during generation.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setSourceMimeType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!editPrompt.trim() || !sourceImage) return;
    setLoading(true);
    setError(null);
    setEditedImage(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = sourceImage.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: sourceMimeType,
              },
            },
            {
              text: editPrompt,
            },
          ],
        },
      });

      let foundImage = false;
      const parts = response.candidates?.[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData) {
            setEditedImage(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
            foundImage = true;
            break;
          }
        }
      }

       if (!foundImage) {
        throw new Error('No image was generated. Please try a different prompt.');
      }

    } catch (e: any) {
      setError(e.message || 'An error occurred during editing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Creative Studio</h2>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('research')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
            activeTab === 'research' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Search className="w-4 h-4" />
          Market Research
        </button>
        <button
          onClick={() => setActiveTab('generate')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
            activeTab === 'generate' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Image Generator
        </button>
        <button
          onClick={() => setActiveTab('edit')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${
            activeTab === 'edit' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Image Editor
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm p-6 overflow-y-auto">
        
        {/* RESEARCH TAB */}
        {activeTab === 'research' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What do you want to research?
              </label>
              <div className="relative">
                <textarea
                  value={researchQuery}
                  onChange={(e) => setResearchQuery(e.target.value)}
                  placeholder="E.g., Trends for skincare UGC on TikTok in Q4 2024..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 h-24"
                />
                <button
                  onClick={handleResearch}
                  disabled={loading || !researchQuery.trim()}
                  className="absolute bottom-3 right-3 px-4 py-1.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Search'}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
                {error}
              </div>
            )}

            {researchResult && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Research Results</h3>
                <div className="prose prose-sm max-w-none text-gray-700 bg-gray-50 p-6 rounded-lg border border-gray-100 whitespace-pre-wrap">
                  {researchResult}
                </div>

                {researchSources.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Sources</h4>
                    <div className="grid gap-2">
                      {researchSources.map((chunk, idx) => (
                         chunk.web ? (
                            <a 
                                key={idx} 
                                href={chunk.web.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center text-sm text-indigo-600 hover:underline bg-gray-50 p-2 rounded"
                            >
                                <ExternalLink className="w-3 h-3 mr-2" />
                                {chunk.web.title || chunk.web.uri}
                            </a>
                         ) : null
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* GENERATOR TAB */}
        {activeTab === 'generate' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prompt</label>
                <textarea
                  value={genPrompt}
                  onChange={(e) => setGenPrompt(e.target.value)}
                  placeholder="Describe the image you want to generate..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 h-32"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Aspect Ratio</label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Image Size</label>
                <select
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {IMAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              
              <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded border border-blue-100">
                <p className="flex items-start gap-2">
                   <Key className="w-4 h-4 mt-0.5 flex-shrink-0" />
                   High-quality generation requires a paid API key selection.
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !genPrompt.trim()}
                className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
              >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Generate Image'}
              </button>
            </div>

            <div className="lg:col-span-2 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center min-h-[400px]">
              {loading ? (
                <div className="text-center">
                   <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
                   <p className="text-gray-500">Generating high-quality asset...</p>
                </div>
              ) : generatedImage ? (
                <div className="relative w-full h-full p-2 flex items-center justify-center">
                    <img src={generatedImage} alt="Generated" className="max-w-full max-h-[600px] object-contain rounded shadow-lg" />
                </div>
              ) : error ? (
                <div className="text-red-500 p-4 text-center max-w-sm">
                    <p className="font-semibold mb-1">Generation Failed</p>
                    <p className="text-sm">{error}</p>
                    {error.includes("expired") && (
                        <button onClick={() => (window as any).aistudio.openSelectKey()} className="mt-3 text-sm underline">
                            Re-select API Key
                        </button>
                    )}
                </div>
              ) : (
                <div className="text-gray-400 text-center">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Enter a prompt and settings to generate</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* EDIT TAB */}
        {activeTab === 'edit' && (
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Inputs */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">1. Upload Source Image</label>
                        <div className="flex items-center justify-center w-full">
                            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                                {sourceImage ? (
                                    <img src={sourceImage} alt="Source" className="h-full w-full object-contain p-2" />
                                ) : (
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="w-8 h-8 mb-4 text-gray-500" />
                                        <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span></p>
                                        <p className="text-xs text-gray-500">PNG, JPG</p>
                                    </div>
                                )}
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">2. Edit Instruction</label>
                        <textarea
                            value={editPrompt}
                            onChange={(e) => setEditPrompt(e.target.value)}
                            placeholder="E.g., Add a retro filter, remove the background..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 h-24"
                        />
                    </div>

                    <button
                        onClick={handleEdit}
                        disabled={loading || !editPrompt.trim() || !sourceImage}
                        className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                    >
                        {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Edit Image'}
                    </button>

                    {error && (
                        <div className="p-3 bg-red-50 text-red-700 rounded text-sm border border-red-200">
                            {error}
                        </div>
                    )}
                </div>

                {/* Result */}
                <div className="bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center min-h-[400px]">
                    {loading ? (
                         <div className="text-center">
                            <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
                            <p className="text-gray-500">Editing image...</p>
                         </div>
                    ) : editedImage ? (
                        <div className="p-2 w-full h-full flex items-center justify-center">
                            <img src={editedImage} alt="Edited" className="max-w-full max-h-[600px] object-contain rounded shadow-lg" />
                        </div>
                    ) : (
                        <div className="text-gray-400 text-center">
                             <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
                             <p>Edited result will appear here</p>
                        </div>
                    )}
                </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CreativeStudio;