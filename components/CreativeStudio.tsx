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
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  // Edit State
  const [editPrompt, setEditPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceMimeType, setSourceMimeType] = useState<string>('image/png');
  const [editedImage, setEditedImage] = useState<string | null>(null);

  // Gallery State
  const [recentAssets, setRecentAssets] = useState<{id: string, url: string, type: 'gen' | 'edit', date: string}[]>([
      { id: 'a1', url: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&auto=format&fit=crop&q=60', type: 'gen', date: '2023-11-10' },
      { id: 'a2', url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&auto=format&fit=crop&q=60', type: 'gen', date: '2023-11-09' },
      { id: 'a3', url: 'https://images.unsplash.com/photo-1596462502278-27bfdd403348?w=800&auto=format&fit=crop&q=60', type: 'edit', date: '2023-11-08' },
  ]);

  const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];
  const IMAGE_SIZES = ['1K', '2K', '4K'];

  const addToGallery = (url: string, type: 'gen' | 'edit') => {
      setRecentAssets(prev => [{
          id: Math.random().toString(36).substr(2, 9),
          url,
          type,
          date: new Date().toISOString()
      }, ...prev]);
  };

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
          return true;
        }
        return true;
      }
    } catch (e) {
      console.error("Error checking API key:", e);
    }
    return true; 
  };

  const handleGenerate = async () => {
    if (!genPrompt.trim()) return;
    setLoading(true);
    setError(null);
    setGeneratedImage(null);

    const fullPrompt = selectedStyle 
        ? `${genPrompt}. Style: ${STYLE_PRESETS.find(s => s.id === selectedStyle)?.prompt}` 
        : genPrompt;

    try {
      await checkApiKey();
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: fullPrompt }],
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
            const dataUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            setGeneratedImage(dataUrl);
            addToGallery(dataUrl, 'gen');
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
            const dataUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            setEditedImage(dataUrl);
            addToGallery(dataUrl, 'edit');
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
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Creative Studio</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">AI-powered tools for content creation</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
          {/* Sidebar Navigation */}
          <div className="w-full lg:w-64 flex-shrink-0 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 h-fit lg:h-full flex flex-col overflow-hidden">
              <div className="p-4 space-y-2">
                 <button
                    onClick={() => setActiveTab('research')}
                    className={`w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors flex items-center gap-3 ${
                        activeTab === 'research' 
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                >
                    <Search className="w-5 h-5" />
                    Market Research
                </button>
                <button
                    onClick={() => setActiveTab('generate')}
                    className={`w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors flex items-center gap-3 ${
                        activeTab === 'generate' 
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                >
                    <Sparkles className="w-5 h-5" />
                    Image Generator
                </button>
                <button
                    onClick={() => setActiveTab('edit')}
                    className={`w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors flex items-center gap-3 ${
                        activeTab === 'edit' 
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                >
                    <ImageIcon className="w-5 h-5" />
                    Image Editor
                </button>
              </div>

              <div className="mt-auto border-t border-gray-100 dark:border-gray-700 p-4">
                 <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center">
                    <History className="w-4 h-4 mr-2" /> Recent Assets
                 </h3>
                 <div className="grid grid-cols-3 gap-2">
                     {recentAssets.slice(0, 6).map(asset => (
                         <div key={asset.id} className="aspect-square rounded-md overflow-hidden bg-gray-100 dark:bg-gray-700 cursor-pointer hover:opacity-80 transition-opacity">
                             <img src={asset.url} alt="Asset" className="w-full h-full object-cover" />
                         </div>
                     ))}
                 </div>
              </div>
          </div>

          {/* Main Workspace */}
          <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 overflow-y-auto">
            
            {/* RESEARCH TAB */}
            {activeTab === 'research' && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Market Intelligence</h3>
                  <div className="relative">
                    <textarea
                      value={researchQuery}
                      onChange={(e) => setResearchQuery(e.target.value)}
                      placeholder="Ask about trends, competitor analysis, or content ideas..."
                      className="w-full px-4 py-4 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 h-32 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    />
                    <div className="absolute bottom-3 right-3 flex gap-2">
                         <button
                            onClick={handleResearch}
                            disabled={loading || !researchQuery.trim()}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center shadow-sm"
                            >
                            {loading ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Search className="w-4 h-4 mr-2" />}
                            Research
                        </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl text-sm border border-red-200 dark:border-red-900/50">
                    {error}
                  </div>
                )}

                {researchResult && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 bg-indigo-50 dark:bg-gray-900/50 p-6 rounded-xl border border-indigo-100 dark:border-gray-700 whitespace-pre-wrap">
                      {researchResult}
                    </div>

                    {researchSources.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Sources</h4>
                        <div className="flex flex-wrap gap-2">
                          {researchSources.map((chunk, idx) => (
                             chunk.web ? (
                                <a 
                                    key={idx} 
                                    href={chunk.web.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline bg-gray-50 dark:bg-gray-700/50 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-600"
                                >
                                    <ExternalLink className="w-3 h-3 mr-1.5" />
                                    {chunk.web.title || new URL(chunk.web.uri).hostname}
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
              <div className="max-w-5xl mx-auto h-full flex flex-col">
                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
                    
                    {/* Controls */}
                    <div className="lg:col-span-4 space-y-6 overflow-y-auto pr-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Prompt</label>
                            <textarea
                            value={genPrompt}
                            onChange={(e) => setGenPrompt(e.target.value)}
                            placeholder="Describe your vision..."
                            className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 h-32 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Style Preset</label>
                            <div className="grid grid-cols-2 gap-2">
                                {STYLE_PRESETS.map(style => (
                                    <button
                                        key={style.id}
                                        onClick={() => setSelectedStyle(selectedStyle === style.id ? '' : style.id)}
                                        className={`px-3 py-2 text-xs border rounded-lg text-left transition-colors ${
                                            selectedStyle === style.id 
                                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500' 
                                            : 'border-gray-200 dark:border-gray-600 hover:border-indigo-300 dark:text-gray-400'
                                        }`}
                                    >
                                        {style.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Aspect Ratio</label>
                                <select
                                value={aspectRatio}
                                onChange={(e) => setAspectRatio(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Size</label>
                                <select
                                value={imageSize}
                                onChange={(e) => setImageSize(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                {IMAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="pt-4">
                             <button
                                onClick={handleGenerate}
                                disabled={loading || !genPrompt.trim()}
                                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center shadow-lg shadow-indigo-200 dark:shadow-none transition-all hover:scale-[1.02]"
                            >
                                {loading ? <Loader className="w-5 h-5 animate-spin" /> : (
                                    <>
                                        <Sparkles className="w-5 h-5 mr-2" />
                                        Generate
                                    </>
                                )}
                            </button>
                            <div className="mt-3 text-center">
                                <span className="text-xs text-gray-400">Powered by Gemini Pro Vision</span>
                            </div>
                        </div>
                    </div>

                    {/* Preview Area */}
                    <div className="lg:col-span-8 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden">
                        {loading ? (
                            <div className="text-center z-10">
                               <div className="relative">
                                   <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                                   <Sparkles className="w-6 h-6 text-indigo-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                               </div>
                               <p className="text-gray-900 dark:text-white font-medium">Creating masterpiece...</p>
                               <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">This may take a few seconds</p>
                            </div>
                        ) : generatedImage ? (
                            <div className="relative w-full h-full p-4 flex items-center justify-center group">
                                <img src={generatedImage} alt="Generated" className="max-w-full max-h-full object-contain rounded shadow-2xl" />
                                <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-white rounded-full shadow-lg hover:bg-gray-50">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-white rounded-full shadow-lg hover:bg-gray-50">
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center max-w-sm px-6">
                                <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <ImageIcon className="w-10 h-10 text-indigo-300 dark:text-indigo-500" />
                                </div>
                                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Ready to Create</h4>
                                <p className="text-gray-500 dark:text-gray-400 text-sm">
                                    Enter a prompt, select a style, and watch your vision come to life. Try "Cinematic" for high-end results.
                                </p>
                            </div>
                        )}
                        
                        {/* Background Pattern */}
                        {!generatedImage && !loading && (
                            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" 
                                style={{
                                    backgroundImage: `radial-gradient(#6366f1 1px, transparent 1px)`, 
                                    backgroundSize: '24px 24px'
                                }}>
                            </div>
                        )}
                    </div>
                 </div>
              </div>
            )}

            {/* EDIT TAB */}
            {activeTab === 'edit' && (
              <div className="max-w-5xl mx-auto h-full">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                    {/* Inputs */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">1. Upload Source Image</label>
                            <div className="flex items-center justify-center w-full">
                                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-xl cursor-pointer bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                                    {sourceImage ? (
                                        <div className="relative w-full h-full group">
                                            <img src={sourceImage} alt="Source" className="w-full h-full object-contain p-2" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                                                <p className="text-white font-medium">Click to change</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <Upload className="w-10 h-10 mb-4 text-gray-400" />
                                            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span></p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG up to 10MB</p>
                                        </div>
                                    )}
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">2. Edit Instruction</label>
                            <textarea
                                value={editPrompt}
                                onChange={(e) => setEditPrompt(e.target.value)}
                                placeholder="E.g., Add a retro filter, remove the background, change the sky color..."
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 h-32 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                        </div>

                        <button
                            onClick={handleEdit}
                            disabled={loading || !editPrompt.trim() || !sourceImage}
                            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center shadow-lg shadow-indigo-200 dark:shadow-none transition-all hover:scale-[1.02]"
                        >
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Apply Edits'}
                        </button>

                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl text-sm border border-red-200 dark:border-red-900/50">
                                {error}
                            </div>
                        )}
                    </div>

                    {/* Result */}
                    <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-center min-h-[500px]">
                        {loading ? (
                             <div className="text-center">
                                <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
                                <p className="text-gray-500 dark:text-gray-400">Processing image...</p>
                             </div>
                        ) : editedImage ? (
                            <div className="p-4 w-full h-full flex items-center justify-center relative">
                                <img src={editedImage} alt="Edited" className="max-w-full max-h-full object-contain rounded shadow-2xl" />
                                <button className="absolute top-6 right-6 p-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-white rounded-full shadow-lg hover:bg-gray-50">
                                    <Download className="w-5 h-5" />
                                </button>
                            </div>
                        ) : (
                            <div className="text-center">
                                 <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-20 text-indigo-300 dark:text-indigo-500" />
                                 <p className="text-gray-400 dark:text-gray-500">Edited result will appear here</p>
                            </div>
                        )}
                    </div>
                </div>
              </div>
            )}

          </div>
      </div>
    </div>
  );
};

export default CreativeStudio;