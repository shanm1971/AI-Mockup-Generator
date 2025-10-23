
import React, { useState, useCallback } from 'react';
import { generateProductMockup, editImageWithLogo } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import Card from './components/Card';
import ImageDisplay from './components/ImageDisplay';
import FileUpload from './components/FileUpload';

const App: React.FC = () => {
  const [mockupPrompt, setMockupPrompt] = useState<string>('A high-resolution photo of a plain white t-shirt on a mannequin, studio lighting.');
  const [editPrompt, setEditPrompt] = useState<string>('Place the uploaded logo onto the center of the t-shirt.');
  
  const [mockupImage, setMockupImage] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [finalImage, setFinalImage] = useState<string | null>(null);

  const [isLoadingMockup, setIsLoadingMockup] = useState(false);
  const [isLoadingFinal, setIsLoadingFinal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const examplePrompts = [
    'A white ceramic coffee mug on a marble countertop.',
    'A model wearing a plain heather gray t-shirt, front view.',
    'A black tote bag hanging on a white wall.'
  ];

  const handleGenerateMockup = useCallback(async () => {
    if (!mockupPrompt) {
      setError('Please enter a prompt for the mockup.');
      return;
    }
    setIsLoadingMockup(true);
    setError(null);
    setMockupImage(null);
    setLogoFile(null);
    setLogoImage(null);
    setFinalImage(null);

    try {
      const generatedImage = await generateProductMockup(mockupPrompt);
      setMockupImage(generatedImage);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during mockup generation.');
      console.error(e);
    } finally {
      setIsLoadingMockup(false);
    }
  }, [mockupPrompt]);

  const handleLogoUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file.');
        return;
    }
    setError(null);
    setFinalImage(null);
    setLogoFile(file);
    try {
        const base64Logo = await fileToBase64(file);
        setLogoImage(base64Logo);
    } catch(e) {
        setError('Failed to process logo file.');
        console.error(e);
    }
  }, []);

  const handlePlaceLogo = useCallback(async () => {
    if (!mockupImage || !logoImage || !logoFile || !editPrompt) {
      setError('Missing mockup, logo, or editing prompt.');
      return;
    }
    setIsLoadingFinal(true);
    setError(null);
    setFinalImage(null);

    try {
      const finalImg = await editImageWithLogo(
        { data: mockupImage, mimeType: 'image/png' },
        { data: logoImage, mimeType: logoFile.type },
        editPrompt
      );
      setFinalImage(finalImg);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during image editing.');
      console.error(e);
    } finally {
      setIsLoadingFinal(false);
    }
  }, [mockupImage, logoImage, logoFile, editPrompt]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI Mockup Generator
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Generate product mockups and place your logo seamlessly with AI.
          </p>
        </header>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
          <div className="flex flex-col gap-8">
            <Card step="1" title="Generate Product Mockup">
                <p className="text-gray-400 mb-4">Describe the product mockup you want to create. Be specific for best results.</p>
                <textarea
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:outline-none transition duration-200"
                    rows={3}
                    value={mockupPrompt}
                    onChange={(e) => setMockupPrompt(e.target.value)}
                    placeholder="e.g., A high-resolution photo of a plain white t-shirt..."
                />
                <div className="text-sm text-gray-500 mt-2 mb-4">
                  Examples: {examplePrompts.map((p, i) => (<button key={i} onClick={() => setMockupPrompt(p)} className="underline hover:text-purple-400 ml-2 first:ml-0">{p.split(' ')[2]}</button>))}
                </div>
                <button
                    onClick={handleGenerateMockup}
                    disabled={isLoadingMockup}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900/50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                >
                    {isLoadingMockup ? 'Generating...' : 'Generate Mockup'}
                </button>
            </Card>

            {mockupImage && (
                <Card step="2" title="Upload Your Logo">
                    <FileUpload onFileSelect={handleLogoUpload} label="Click to upload or drag and drop your logo"/>
                </Card>
            )}

            {logoImage && mockupImage && (
                <Card step="3" title="Place Your Logo">
                    <p className="text-gray-400 mb-4">Tell the AI how to place your logo on the mockup.</p>
                    <textarea
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 focus:outline-none transition duration-200"
                        rows={2}
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        placeholder="e.g., Place the logo on the center of the mug."
                    />
                    <button
                        onClick={handlePlaceLogo}
                        disabled={isLoadingFinal}
                        className="w-full mt-4 bg-pink-600 hover:bg-pink-700 disabled:bg-pink-900/50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                    >
                        {isLoadingFinal ? 'Placing Logo...' : 'Create Final Mockup'}
                    </button>
                </Card>
            )}
          </div>
          
          <div className="flex flex-col gap-8 lg:sticky lg:top-8">
            <h2 className="text-2xl font-bold text-gray-300">Results</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
                <ImageDisplay title="Generated Mockup" src={mockupImage} loading={isLoadingMockup} mimeType="png" />
                <ImageDisplay title="Your Logo" src={logoImage} loading={false} mimeType={logoFile?.type} />
            </div>
            { (finalImage || isLoadingFinal) && <ImageDisplay title="Final Mockup" src={finalImage} loading={isLoadingFinal} mimeType="png" isLarge={true} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
