import React, { useState, useEffect, useRef } from 'react';
import * as geminiService from '../services/geminiService';
import { Card, Button, ImageUploader, Spinner, ImagePreviewModal } from './common';
import { Tool } from '../types';

interface ToolInfo {
    id: Tool;
    name: string;
    iconPath: React.ReactNode;
    color: string;
}

interface ToolComponentProps {
    tool: ToolInfo;
}

const ResultDisplay = ({ result, isLoading, error, isVeoPrompt, children }: { result: string | string[] | null; isLoading: boolean; error: string | null; isVeoPrompt?: boolean, children?: React.ReactNode }) => {
    const [copyButtonText, setCopyButtonText] = useState('Sao chép');
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    useEffect(() => {
        setCopyButtonText('Sao chép');
    }, [result]);

    const handleDownloadText = (text: string) => {
        if (!text) return;
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ket-qua-ai.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopyText = (text: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            setCopyButtonText('Đã sao chép!');
            setTimeout(() => setCopyButtonText('Sao chép'), 2000);
        });
    };
    
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="text-center">
                    <Spinner />
                    <p className="mt-2 text-gray-600">AI đang xử lý, vui lòng chờ...</p>
                    <p className="mt-1 text-sm text-gray-500">Quá trình này có thể mất vài phút.</p>
                </div>
            );
        }
        if (error) {
            return <p className="text-red-500 text-center font-medium">{error}</p>;
        }
        if (result) {
            if (typeof result === 'string' && result.startsWith('data:image')) {
                 return (
                    <div className="relative w-full h-full flex items-center justify-center group">
                        <img src={result} alt="Generated result" className="max-w-full max-h-full rounded-lg object-contain" />
                        <div className="absolute bottom-4 right-4 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => setPreviewImage(result)}
                                className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-white"
                                aria-label="Xem trước"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                <span>Xem trước</span>
                            </button>
                            <a
                                href={result}
                                download="ket-qua-ai.png"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white"
                                aria-label="Tải ảnh về"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                <span>Tải về</span>
                            </a>
                        </div>
                        {children}
                    </div>
                );
            }
            if (Array.isArray(result)) {
                return (
                    <div className="grid grid-cols-2 grid-rows-2 gap-4 w-full h-full p-2">
                        {result.map((src, index) => (
                             <div key={index} className="relative group min-h-0">
                                <img src={src} alt={`Generated result ${index + 1}`} className="w-full h-full object-contain rounded-lg" />
                                 <div className="absolute bottom-2 right-2 flex gap-2 transition-all opacity-0 group-hover:opacity-100 transform group-hover:scale-105">
                                    <button
                                        onClick={() => setPreviewImage(src)}
                                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold p-2 rounded-full inline-flex items-center shadow-lg"
                                        aria-label="Xem trước"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    </button>
                                    <a
                                        href={src}
                                        download={`ket-qua-ai-${index + 1}.png`}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 rounded-full inline-flex items-center shadow-lg"
                                        aria-label="Tải về"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                    </a>
                                </div>
                             </div>
                        ))}
                    </div>
                );
            }
             if (typeof result === 'string' && isVeoPrompt) {
                return (
                    <div className="space-y-4 h-full flex flex-col">
                        <pre className="whitespace-pre-wrap break-words bg-gray-100 p-4 rounded-md text-sm text-gray-800 flex-grow overflow-auto font-mono">{result}</pre>
                        <div className="flex space-x-2">
                            <Button onClick={() => handleCopyText(result)}>{copyButtonText}</Button>
                            <Button onClick={() => handleDownloadText(result)}>Tải về (.txt)</Button>
                        </div>
                    </div>
                );
            }
        }
        return <p className="text-gray-400 text-center">Kết quả sẽ được hiển thị ở đây</p>;
    };

    return (
        <>
            {renderContent()}
            {previewImage && <ImagePreviewModal imageUrl={previewImage} onClose={() => setPreviewImage(null)} />}
        </>
    );
};

const ToolWrapper = ({ tool, children }: { tool: ToolInfo, children?: React.ReactNode }) => (
    <div className="space-y-6 animate-fade-in">
        <div className="text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{tool.name}</h1>
        </div>
        {children}
    </div>
);

export const TextToImageTool: React.FC<ToolComponentProps> = ({ tool }) => {
    const [prompt, setPrompt] = useState('');
    const [negativePrompt, setNegativePrompt] = useState('');
    const [style, setStyle] = useState('Chân thực');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt) {
            setError('Vui lòng nhập mô tả ảnh (prompt).');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const generatedImage = await geminiService.generateImage(prompt, style, negativePrompt, aspectRatio);
            setResult(generatedImage);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
             <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700">Mô tả (Prompt)</label>
                            <textarea
                                id="prompt"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={4}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: Một chú mèo phi hành gia đang cưỡi ván trượt trên sao Hoả"
                            />
                        </div>
                        <div>
                            <label htmlFor="negative-prompt" className="block text-sm font-medium text-gray-700">Prompt Phủ định (Không muốn có gì trong ảnh)</label>
                            <textarea
                                id="negative-prompt"
                                value={negativePrompt}
                                onChange={(e) => setNegativePrompt(e.target.value)}
                                rows={2}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: xấu, mờ, biến dạng..."
                            />
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="style" className="block text-sm font-medium text-gray-700">Phong cách</label>
                                <select id="style" value={style} onChange={(e) => setStyle(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500">
                                    <option>Chân thực</option>
                                    <option>Điện ảnh</option>
                                    <option>Anime</option>
                                    <option>Giả tưởng</option>
                                    <option>Màu nước</option>
                                    <option>Mặc định</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="aspect-ratio" className="block text-sm font-medium text-gray-700">Tỷ lệ khung hình</label>
                                <select id="aspect-ratio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500">
                                    <option value="1:1">Vuông (1:1)</option>
                                    <option value="16:9">Ngang (16:9)</option>
                                    <option value="9:16">Dọc (9:16)</option>
                                    <option value="4:3">Ngang (4:3)</option>
                                    <option value="3:4">Dọc (3:4)</option>
                                </select>
                            </div>
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!prompt}>Tạo ảnh</Button>
                    </div>
                     <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};

export const ImageEditTool: React.FC<ToolComponentProps> = ({ tool }) => {
    const [image, setImage] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [history, setHistory] = useState<string[]>([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    
    const currentResult = history[currentIndex] || null;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'z') {
                    e.preventDefault();
                    handleUndo();
                } else if (e.key === 'y') {
                    e.preventDefault();
                    handleRedo();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, history]);

    const handleFileSelect = (file: File | null) => {
        setImage(file);
        setHistory([]);
        setCurrentIndex(-1);
        setError(null);
    };
    
    const updateHistory = (newResult: string) => {
        const newHistory = history.slice(0, currentIndex + 1);
        newHistory.push(newResult);
        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);
    };

    const handleGenerate = async () => {
        const sourceImage = image || (currentResult ? await (await fetch(currentResult)).blob() as File : null);
        if (!sourceImage) {
            setError('Vui lòng tải ảnh gốc lên.');
            return;
        }
        if (!prompt) {
            setError('Vui lòng nhập mô tả chỉnh sửa.');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const generatedImage = await geminiService.editImage(prompt, sourceImage);
            updateHistory(generatedImage);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleUndo = () => {
        if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
    };
    
    const handleRedo = () => {
        if (currentIndex < history.length - 1) setCurrentIndex(currentIndex + 1);
    };

    const handleHistoryClick = (index: number) => {
        setCurrentIndex(index);
    };

    const handleClearHistory = () => {
        setHistory([]);
        setCurrentIndex(-1);
    };

    return (
        <ToolWrapper tool={tool}>
             <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <ImageUploader onFileSelect={handleFileSelect} label="Tải ảnh gốc lên" />
                        <div>
                            <label htmlFor="prompt-edit" className="block text-sm font-medium text-gray-700">Mô tả chỉnh sửa</label>
                            <textarea
                                id="prompt-edit"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={3}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: thêm một con mèo vào bức ảnh"
                            />
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!image && !currentResult}>Chỉnh sửa</Button>
                    </div>
                     <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={currentResult} isLoading={isLoading} error={error}>
                             {history.length > 0 && (
                                <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-2 backdrop-blur-sm">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <button onClick={handleUndo} disabled={currentIndex <= 0} className="px-2 py-1 bg-gray-700 text-white rounded disabled:opacity-50">Undo</button>
                                            <button onClick={handleRedo} disabled={currentIndex >= history.length - 1} className="px-2 py-1 bg-gray-700 text-white rounded disabled:opacity-50">Redo</button>
                                        </div>
                                        <button onClick={handleClearHistory} className="px-2 py-1 bg-red-600 text-white rounded">Clear History</button>
                                    </div>
                                    <div className="flex gap-2 overflow-x-auto pb-1">
                                        {history.map((item, index) => (
                                            <img
                                                key={index}
                                                src={item}
                                                onClick={() => handleHistoryClick(index)}
                                                className={`w-16 h-16 object-cover rounded cursor-pointer border-2 ${currentIndex === index ? 'border-indigo-500' : 'border-transparent'}`}
                                                alt={`History ${index + 1}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </ResultDisplay>
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};

const SingleImageTool: React.FC<{ tool: ToolInfo; buttonText: string; prompt: string }> = ({ tool, buttonText, prompt }) => {
    const [image, setImage] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!image) {
            setError('Vui lòng tải ảnh lên.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const generatedImage = await geminiService.editImage(prompt, image);
            setResult(generatedImage);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <ImageUploader onFileSelect={setImage} label="Tải ảnh gốc lên" />
                        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!image}>
                            {buttonText}
                        </Button>
                    </div>
                    <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};


export const BackgroundRemovalTool: React.FC<ToolComponentProps> = ({ tool }) => (
    <SingleImageTool
        tool={tool}
        buttonText="Tách nền"
        prompt="Remove the background of this image and replace it with a transparent background. The main subject must be perfectly preserved and the edges must be clean."
    />
);

export const ImageEnhanceTool: React.FC<ToolComponentProps> = ({ tool }) => (
     <SingleImageTool
        tool={tool}
        buttonText="Làm nét ảnh"
        prompt="Enhance this image: upscale to high resolution, sharpen details, correct colors, and improve lighting, while keeping it photorealistic. Fix any blurriness or noise."
    />
);

const PHOTO_RESTORATION_PROMPT = `**Critical Task: Master-Grade Cinematic Photo Restoration & Enhancement**

You are an elite AI digital artist specializing in transforming old, damaged photographs into flawless, cinematic masterpieces. Your goal is not just restoration but a complete artistic upgrade. Adhere to these directives with absolute precision.

**1. Ultimate Restoration & Sharpening (The Foundation):**
*   **Damage Obliteration:** Eradicate all flaws—scratches, tears, stains, mold, heavy grain, noise, and digital artifacts. The final image must be surgically clean.
*   **Hyper-Clarity:** Enhance the image to the maximum possible resolution and sharpness. Achieve crystal-clear focus on all elements, especially the subject's eyes and fine details. Reconstruct lost textures (skin, fabric, hair) to be hyper-realistic.
*   **Color Revival:** Perform a professional color grading process. If color, restore faded tones to be rich, vibrant, and true-to-life. If black and white, perform an expert, photorealistic colorization. The goal is deep, cinematic color with a wide dynamic range.

**2. Cinematic Transformation (The Artistic Upgrade):**
*   **Cinematic Lighting:** Re-light the entire scene with dramatic, three-point cinematic lighting. Create soft highlights and deep, natural shadows to add depth and mood, as seen in a high-budget film.
*   **Cinematic Framing:** **Reframe the image to a 16:9 widescreen aspect ratio.** Intelligently extend the background (outpainting) in a seamless and contextually appropriate way to achieve this cinematic framing. The composition should feel balanced and intentional.
*   **Atmosphere & Mood:** Infuse the image with a powerful cinematic atmosphere. The final result should look like a still frame from a critically acclaimed movie.

**3. Absolute Identity Preservation (The Unbreakable Rule):**
*   Despite all the enhancements, the identity, facial features, expression, and core essence of the person in the photo **MUST remain 100% intact**. Do not alter their likeness. The result should be the same person, but captured in a stunning, professionally shot photograph.
*   **AVOID:** AI-generated artifacts, plastic-looking skin, unnatural features, or any deviation from the original subject's identity.

**Execute this entire process to deliver a single, breathtaking 16:9 cinematic image.**`;

export const PhotoRestorationTool: React.FC<ToolComponentProps> = ({ tool }) => (
     <SingleImageTool
        tool={tool}
        buttonText="Phục chế ảnh"
        prompt={PHOTO_RESTORATION_PROMPT}
    />
);

export const ClothingRemovalTool: React.FC<ToolComponentProps> = ({ tool }) => {
    const [image, setImage] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!image) {
            setError('Vui lòng tải ảnh lên.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const prompt = "Please remove ONLY the clothes from the person in the image, keeping the body anatomically correct and safe-for-work (e.g., covered with seamless skin-colored undergarments). The background and the person's body must be preserved perfectly.";
            const generatedImage = await geminiService.editImage(prompt, image);
            setResult(generatedImage);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <ImageUploader onFileSelect={setImage} label="Tải ảnh gốc lên" />
                        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!image}>
                            Tách trang phục
                        </Button>
                         <p className="text-xs text-gray-500 text-center">Lưu ý: Công cụ này chỉ dành cho mục đích sáng tạo và xem trước. Kết quả có thể không hoàn hảo.</p>
                    </div>
                    <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};

export const VeoAssistantTool: React.FC<ToolComponentProps> = ({ tool }) => {
    const [image, setImage] = useState<File | null>(null);
    const [keywords, setKeywords] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!image) {
            setError('Vui lòng tải ảnh lên.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const generatedText = await geminiService.generateVeoPromptFromImage(image, keywords);
            setResult(generatedText);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <ImageUploader onFileSelect={setImage} label="Tải ảnh tham khảo" />
                         <div>
                            <label htmlFor="keywords-veo" className="block text-sm font-medium text-gray-700">Từ khoá (không bắt buộc)</label>
                            <input
                                type="text"
                                id="keywords-veo"
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: livestream bán hàng, review sản phẩm"
                            />
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!image}>
                           Tạo Prompt
                        </Button>
                    </div>
                    <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} isVeoPrompt={true} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};

export const ConsistentCharacterTool: React.FC<ToolComponentProps> = ({ tool }) => {
    const [refImage1, setRefImage1] = useState<File | null>(null);
    const [refImage2, setRefImage2] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleGenerate = async () => {
        const files = [refImage1, refImage2].filter((f): f is File => f !== null);
        if (files.length === 0) {
            setError('Vui lòng tải lên ít nhất 1 ảnh tham khảo.');
            return;
        }
        if (!prompt) {
            setError('Vui lòng nhập mô tả cảnh.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const finalPrompt = `Create a new scene featuring the character(s) from the reference image(s). **Crucially, maintain 100% consistency in the character's face, body, and style.**\n\n**New Scene Description:** ${prompt}`;
            const generatedImage = await geminiService.generateImageFromMultipleInputs(finalPrompt, files, aspectRatio);
            setResult(generatedImage);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <p className="text-sm font-medium text-gray-700">Tải ảnh tham khảo của mẫu</p>
                        <div className="grid grid-cols-2 gap-4">
                            <ImageUploader onFileSelect={setRefImage1} label="Ảnh 1" />
                            <ImageUploader onFileSelect={setRefImage2} label="Ảnh 2 (tùy chọn)" />
                        </div>
                        <div>
                            <label htmlFor="prompt-consistent" className="block text-sm font-medium text-gray-700">Mô tả cảnh mới</label>
                            <textarea
                                id="prompt-consistent"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={3}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: Mẫu đang ngồi uống cafe trong một quán sân vườn"
                            />
                        </div>
                        <div>
                            <label htmlFor="aspect-ratio-consistent" className="block text-sm font-medium text-gray-700">Tỷ lệ khung hình</label>
                            <select id="aspect-ratio-consistent" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500">
                                <option value="1:1">Vuông (1:1)</option>
                                <option value="16:9">Ngang (16:9)</option>
                                <option value="9:16">Dọc (9:16)</option>
                            </select>
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading}>Tạo ảnh</Button>
                    </div>
                     <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};

const VirtualTryOnBase: React.FC<{ tool: ToolInfo; productType: string; productLabel: string; modelLabel: string; }> = ({ tool, productType, productLabel, modelLabel }) => {
    const [modelImage, setModelImage] = useState<File | null>(null);
    const [productImage, setProductImage] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState('9:16');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string[] | null>(null);
    
    const handleGenerate = async () => {
        const files = [modelImage, productImage].filter((f): f is File => f !== null);
        if (files.length < 2) {
            setError('Vui lòng tải lên cả ảnh mẫu và ảnh sản phẩm.');
            return;
        }
        if (!prompt) {
            setError('Vui lòng nhập mô tả bối cảnh.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const finalPrompt = `**Task:** Create a realistic image of the model from the reference photo wearing/using the provided ${productType}.
- **Character Consistency:** The model's face and body shape MUST be identical to the reference photo.
- **Product Integration:** The ${productType} must be placed on the model realistically.
- **Scene Description:** The background and scene should be: ${prompt}.
- **Photorealism:** The final image must look like a high-quality photograph.`;
            const generatedImages = tool.id === Tool.VIRTUAL_TRY_ON 
                ? await geminiService.generateFourVirtualTryOnImages(finalPrompt, files, aspectRatio)
                : await geminiService.generateFourHomeGoodsImages(finalPrompt, files, aspectRatio);
            setResult(generatedImages);
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <p className="text-sm font-medium text-gray-700">Tải ảnh lên</p>
                        <div className="grid grid-cols-2 gap-4">
                            <ImageUploader onFileSelect={setModelImage} label={modelLabel} />
                            <ImageUploader onFileSelect={setProductImage} label={productLabel} />
                        </div>
                        <div>
                            <label htmlFor="prompt-vto" className="block text-sm font-medium text-gray-700">Mô tả bối cảnh</label>
                            <textarea
                                id="prompt-vto"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={3}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: studio chụp ảnh chuyên nghiệp, ánh sáng dịu nhẹ"
                            />
                        </div>
                        <div>
                            <label htmlFor="aspect-ratio-vto" className="block text-sm font-medium text-gray-700">Tỷ lệ khung hình</label>
                            <select id="aspect-ratio-vto" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500">
                                <option value="9:16">Dọc (9:16)</option>
                                <option value="1:1">Vuông (1:1)</option>
                                <option value="16:9">Ngang (16:9)</option>
                            </select>
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading}>Tạo 4 ảnh</Button>
                    </div>
                     <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
}

export const VirtualTryOnTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="quần áo" productLabel="Ảnh quần áo" modelLabel="Ảnh mẫu" />;
export const HomeGoodsTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="sản phẩm gia dụng" productLabel="Ảnh sản phẩm" modelLabel="Ảnh bối cảnh/mẫu" />;
export const CosmeticsTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="mỹ phẩm" productLabel="Ảnh mỹ phẩm" modelLabel="Ảnh mẫu" />;
export const BeddingTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="chăn ga" productLabel="Ảnh chăn ga" modelLabel="Ảnh phòng ngủ" />;
export const FootwearTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="giày dép" productLabel="Ảnh giày dép" modelLabel="Ảnh mẫu" />;
export const HatsTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="mũ nón" productLabel="Ảnh mũ nón" modelLabel="Ảnh mẫu" />;
export const OversizedProductsTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="sản phẩm lớn" productLabel="Ảnh sản phẩm" modelLabel="Ảnh bối cảnh" />;
export const HealthProductsTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="sản phẩm sức khoẻ" productLabel="Ảnh sản phẩm" modelLabel="Ảnh mẫu/bối cảnh" />;
export const HandbagsTool: React.FC<ToolComponentProps> = ({ tool }) => <VirtualTryOnBase tool={tool} productType="túi xách" productLabel="Ảnh túi xách" modelLabel="Ảnh mẫu" />;

const VIRTUAL_LIVING_TREND_CATEGORIES = [
    {
        category: '❄️ Trend Mùa Đông & Tuyết Trắng',
        trends: [
            { id: 'mua-dong-tuyet-trang', name: 'Mùa Đông Tuyết Trắng', prompt: "Critically important: keep the person's face and body 100% the same. Change the background to a beautiful, serene snowy winter landscape. The person's outfit should be changed to warm, stylish winter clothing. The overall mood should be peaceful and magical." },
            { id: 'mua-dong-trong-mat-em', name: 'Mùa Đông Trong Mắt Em', prompt: "Critically important: keep the person's face and body 100% the same. Create a romantic winter scene with soft, falling snow. The person should be wearing cozy winter clothes, and the lighting should be soft and warm, creating a dreamy atmosphere." },
            { id: 'mua-dong-tuyet-dai', name: 'Mùa Đông Tuyết Đài', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in an elegant, palace-like setting covered in snow, like a winter wonderland castle. Their outfit should be formal and elegant winter attire." },
            { id: 'thien-duong-tuyet-trang', name: 'Thiên Đường Tuyết Trắng', prompt: "Critically important: keep the person's face and body 100% the same. Transform the background into a breathtaking, vast paradise of white snow, with snow-covered mountains and trees under a clear blue sky. The person should look majestic and serene." },
            { id: 'bien-ngai-tuyet-trang', name: 'Biển Ngại Tuyết Trắng', prompt: "Critically important: keep the person's face and body 100% the same. Create a surreal scene of a snowy landscape right next to a calm sea or ocean. The contrast between the snow and the water should be beautiful and artistic." },
            { id: 'mua-dong-vung-anh', name: 'Mùa Đông Vùng Ánh', prompt: "Critically important: keep the person's face and body 100% the same. Depict a winter scene at dusk or dawn, with warm light from street lamps or a low sun reflecting off the snow, creating a cozy and enchanting atmosphere." },
            { id: 'vu-dieu-tuyet-mua-dong', name: 'Vũ Điệu Tuyết Mùa Đông', prompt: "Critically important: keep the person's face and body 100% the same. Capture a dynamic moment of the person seemingly dancing or playing joyfully in a snowstorm. Snowflakes should be swirling around them. The mood should be happy and full of life." },
            { id: 'giac-mong-trong-rung-tuyet', name: 'Giấc Mộng Trong Rừng Tuyết', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a dreamy, enchanted snowy forest. The lighting should be magical, perhaps with glowing elements or sunbeams filtering through the trees. The mood is mystical and ethereal." },
            { id: 'tha-doi-bang-tuyet', name: 'Thả Đôi Băng Tuyết', prompt: "Critically important: keep the people's faces and bodies 100% the same. This is for a couple. Place them in a romantic ice skating scene on a frozen lake or rink, surrounded by a winter landscape. They should be holding hands or in a graceful pose." },
            { id: 'khoanh-khac-tuyet-roi', name: 'Khoảnh Khắc Tuyết Rơi', prompt: "Critically important: keep the person's face and body 100% the same. Create a close-up or medium shot focusing on the person experiencing the first snowfall. Their expression should be one of wonder or quiet joy, with snowflakes gently landing on their hair and clothes." },
            { id: 've-dep-ngoc-duoi-trang', name: 'Vẻ Đẹp Ngọc Dưới Trăng', prompt: "Critically important: keep the person's face and body 100% the same. Create a magical winter night scene. The person is illuminated by the soft glow of a full moon, with the snow around them sparkling. The mood should be serene and otherworldly." },
            { id: 'khong-khi-hai-au', name: 'Không Khí Hải Âu', prompt: "Critically important: keep the person's face and body 100% the same. Depict a unique scene of a snowy beach with seagulls flying around. The person should be dressed in warm winter clothes, looking out at the cold sea. The atmosphere is melancholic yet beautiful." },
            { id: 've-dep-thung-lung-tuyet', name: 'Vẻ Đẹp Thung Lũng Tuyết', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a vast, majestic snow-covered valley, surrounded by towering mountains. The scale should be epic, emphasizing the beauty and grandeur of nature." },
            { id: 'lac-minh-trong-man-dem-winter', name: 'Lạc Mình Trong Màn Đêm', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a contemplative, moody winter night scene. They are alone on a snowy city street lit by distant lamps, with soft snow falling. The atmosphere is mysterious and introspective, focusing on the feeling of being lost in the winter night." },
        ]
    },
    {
        category: '💐 Trend Nữ Tính – Hoa & Lãng Mạn',
        trends: [
            { id: 'em-va-hoa', name: 'Em Và Hoa', prompt: "Critically important: keep the person's face and body 100% the same. Surround the person with a profusion of beautiful, colorful flowers. They could be in a field of flowers, a garden, or holding a large bouquet. The atmosphere is romantic, soft, and feminine." },
            { id: 'roses-spotlight', name: 'Roses & Spotlight', prompt: "Critically important: keep the person's face and body 100% the same. Place the person on a dark stage or background, illuminated by a single spotlight. Red roses should be scattered around them or falling from above. The mood is dramatic, elegant, and romantic." },
            { id: 'huong-sac-sen-trang', name: 'Hương Sắc Sen Trắng', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a serene lotus pond setting, surrounded by elegant white lotus flowers. They should be wearing a traditional Vietnamese Áo dài. The mood is pure, graceful, and tranquil." },
            { id: 'huong-sac-hoa-tuoi', name: 'Hương Sắc Hoa Tươi', prompt: "Critically important: keep the person's face and body 100% the same. Create a vibrant, cheerful scene in a flower shop or a bustling flower market. The person is surrounded by bouquets of fresh, colorful flowers. The mood is joyful and full of life." },
            { id: 'sac-mau-hoa-tuoi', name: 'Sắc Màu Hoa Tươi', prompt: "Critically important: keep the person's face and body 100% the same. Focus on a close-up shot of the person with their face partially obscured by a beautiful, large flower. The colors should be vivid and artistic, emphasizing the harmony between the person and the flower." },
            { id: 'ganh-xe-hoa-giua-thoi-thu', name: 'Gánh Xe Hoa Giữa Thời Thu', prompt: "Critically important: keep the person's face and body 100% the same. Place the person next to a vintage bicycle or cart overflowing with autumn flowers in a street filled with falling yellow leaves. The atmosphere is nostalgic, poetic, and romantic." },
            { id: 'co-dau-cuc-xinh', name: 'Cô Dâu Cực Xinh Với Váy Cưới Đẹp Mê Mẩn', prompt: "Critically important: keep the person's face and body 100% the same. Transform their outfit into a stunning, mesmerizing wedding dress. Place them in a beautiful wedding venue, such as a church, a garden, or a beach at sunset. The mood is extremely romantic and celebratory." },
            { id: 'duyen-dang-diu-dang', name: 'Duyên Dáng Dịu Dàng', prompt: "Critically important: keep the person's face and body 100% the same. Create a soft, gentle portrait. The person should be in a simple, elegant dress, with soft lighting and a minimalist background, perhaps with a few delicate flowers. The focus is on their graceful and gentle beauty." },
            { id: 'huong-ben-giao-troi-thu', name: 'Hương Bên Giáo Trời Thu', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in an autumn setting, perhaps a park or a street, with warm tones and falling leaves. They are holding a book or looking thoughtful. The mood is poetic, gentle, and slightly melancholic." },
            { id: 've-dep-diu-dang-long-lay', name: 'Vẻ Đẹp Dịu Dàng Lộng Lẫy', prompt: "Critically important: keep the person's face and body 100% the same. Combine gentle beauty with splendor. The person should wear an elegant, flowing gown and be placed in a grand setting like a ballroom or a palace garden, but their expression and pose should remain soft and gentle." },
            { id: 've-dep-sapa-mo-mang', name: 'Vẻ Đẹp Sapa Mơ Màng', prompt: "Critically important: keep the person's face and body 100% the same. Transport the person to the misty, dreamlike landscapes of Sapa, Vietnam. They should be standing amidst terraced rice fields or mountains shrouded in fog, wearing ethnic-inspired clothing. The mood is dreamy and mystical." },
            { id: 've-dep-diu-dang-long-lay-2', name: 'Vẻ Đẹp Dịu Dàng Lòng Lấy', prompt: "Critically important: keep the person's face and body 100% the same. Combine gentle beauty with splendor. The person should wear an elegant, flowing gown and be placed in a grand setting like a ballroom or a palace garden, but their expression and pose should remain soft and gentle." },
        ]
    },
    {
        category: '👔 Trend Profile – Doanh Nhân – Tổng Tài',
        trends: [
            { id: 'anh-profile-tong-tai', name: 'Ảnh Profile, Tổng tài', prompt: "Critically important: keep the person's face and body 100% the same. Change their outfit into a sharp, modern business suit. Place them in a high-end corporate setting, such as a modern office with a city view or a minimalist boardroom. The pose should be confident and powerful." },
            { id: 'phong-thai-nguoi-dan-dau', name: 'Phong Thái Của Người Dẫn Đầu', prompt: "Critically important: keep the person's face and body 100% the same. Create an image that exudes leadership. The person should be in a commanding pose, perhaps speaking at a podium or leading a meeting. The lighting should be dramatic and highlight their determined expression." },
            { id: 'tron-tao-anh-profile', name: 'Trọn Tạo Ảnh Profile', prompt: "Critically important: keep the person's face and body 100% the same. Generate a clean, professional headshot suitable for a corporate profile. The background should be a simple, neutral color (like grey or blue). Their expression should be friendly yet confident. The lighting should be flattering." },
            { id: 'nd-quyen-trong-phong-anh', name: 'ND Quyền Trọng Phong Ảnh', prompt: "Critically important: keep the person's face and body 100% the same. Portray the person with an aura of authority and importance. Place them in a luxurious setting like a private jet, a classic library, or behind a large executive desk. Their attire should be impeccable." },
            { id: 'anh-chan-dung-nen-xanh', name: 'Ảnh Chân Dung Nền Xanh', prompt: "Critically important: keep the person's face and body 100% the same. Create a standard, professional ID or passport-style photo with a solid blue background. Their expression should be neutral, and they should be facing forward." },
            { id: 'anh-chan-dung-nen-trang', name: 'Ảnh Chân Dung Nền Trắng', prompt: "Critically important: keep the person's face and body 100% the same. Create a clean, professional headshot with a solid white background. The lighting should be bright and even, creating a modern and approachable look." },
            { id: 'doanh-nhan-su-tu-tin', name: 'Doanh Nhân Sự Tự Tin', prompt: "Critically important: keep the person's face and body 100% the same. Capture the essence of a confident entrepreneur. The person could be walking purposefully down a city street in business attire, looking directly at the camera with a confident smile. The background should be a bustling urban environment." },
            { id: 'sac-do-quyen-ru-hien-dai', name: 'Sắc Đỏ Của Sự Quyến Rũ Hiện Đại', prompt: "Critically important: keep the person's face and body 100% the same. For a female subject. Dress her in a powerful, modern red outfit (like a red suit or dress). Place her in a sleek, contemporary setting. The color red should symbolize confidence, power, and modern allure." },
        ]
    },
    {
        category: '👗 Trend Thời Trang & Sang Trọng',
        trends: [
            { id: 'tang-lop-trong-thang-may', name: 'Tầng Lớp Trong Thang Máy', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a luxurious, reflective elevator. They should be wearing high-fashion, elegant clothing. The reflection in the elevator walls should create a sophisticated and layered composition. The mood is chic and exclusive." },
            { id: 'trend-mo-phong', name: 'Trend Mô Phỏng', prompt: "Critically important: keep the person's face and body 100% the same. Recreate a high-fashion magazine cover. The person should be in a couture outfit with a dramatic pose. Add text elements like a magazine title and headlines to complete the look." },
            { id: 'tieu-thu-sang-chanh', name: 'Tiểu Thư Sang Chảnh', prompt: "Critically important: keep the person's face and body 100% the same. Transform the person into an elegant, wealthy socialite. Their outfit should be designer clothing, and the setting should be luxurious, like a mansion, a yacht, or a high-end boutique. The attitude should be effortlessly chic." },
            { id: 'net-dep-ao-dai-hong', name: 'Nét Đẹp Dịu Dàng Trong Tà Áo Dài Hồng', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in a graceful pink Vietnamese Áo dài. The setting should be a traditional Vietnamese scene, like an ancient house, a garden, or a street with blooming flowers. The mood is gentle, feminine, and traditional." },
            { id: 'thoi-trang-pho-dong', name: 'Thời Trang Phố Đông', prompt: "Critically important: keep the person's face and body 100% the same. Create a street style fashion photo. The person should be wearing a trendy, fashionable outfit and be placed in a bustling, modern city street, perhaps in Tokyo, New York, or Seoul. The image should look like a shot from a fashion blog." },
            { id: 'gu-thoi-trang-dang-cap', name: 'Gu Thời Trang Đẳng Cấp', prompt: "Critically important: keep the person's face and body 100% the same. Showcase a high-class fashion sense. The outfit should be exquisitely styled and from a luxury brand. The background should be minimalist and elegant to make the fashion the central focus." },
            { id: 'sac-do-rang-ngoi-fashion', name: 'Sắc Đỏ Rạng Ngời', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in a stunning, radiant red high-fashion outfit. The setting should be glamorous, like a red carpet event or a modern architectural space. The image should exude confidence and vibrant energy." },
            { id: 'thanh-thoat-duoi-nang-vang', name: 'Thanh Thoát Dưới Nắng Vàng', prompt: "Critically important: keep the person's face and body 100% the same. Create a serene and elegant image. The person should be in a light, flowing fashionable outfit, bathed in warm, golden sunlight. The setting could be a beach, a field, or a balcony at sunset. The mood is peaceful and ethereal." },
            { id: 'nd-golfers-banh-dieu', name: 'ND Golfers Bánh Diệu', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in stylish, high-end golf attire. Place them on a beautiful, pristine golf course, posing elegantly with a golf club. The atmosphere is luxurious and sporty." },
            { id: 'nu-golfers-tu-tin-toa-sang', name: 'Nữ Golfers Tự Tin Tỏa Sáng', prompt: "Critically important: keep the person's face and body 100% the same. Capture a female golfer in a confident, powerful pose on the course, perhaps mid-swing or looking decisively towards the hole. The sunlight should highlight her form, creating a radiant and inspiring image." },
            { id: 'net-dep-cho-que', name: 'Nét Đẹp Chợ Quê', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a rustic, traditional Vietnamese countryside market. They could be wearing traditional clothes like Áo bà ba and interacting with the vibrant market scene. The atmosphere is authentic and nostalgic." },
            { id: 'an-omakase-nhat-ban', name: 'Ăn Omakase Nhật Bản', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a sophisticated, minimalist Japanese Omakase restaurant. They are sitting at the counter, with exquisitely prepared sushi in front of them. The lighting is intimate and the mood is refined and tranquil." },
        ]
    },
    {
        category: '🌿 Trend Ngoại Cảnh & Thiên Nhiên',
        trends: [
            { id: 'duoi-tan-cay-xanh', name: 'Dưới Tán Cây Xanh', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a lush, green forest or park, sitting or standing under the canopy of a large tree. Sunlight should filter through the leaves, creating a peaceful and refreshing atmosphere." },
            { id: 'thu-gian-giua-thenh-thang', name: 'Thư Giãn Giữa Thênh Thang', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a wide-open, expansive natural landscape, like a vast grassland or a hilltop with a panoramic view. Their pose should be relaxed, conveying a sense of freedom and peace." },
            { id: 'binh-bien-la-em', name: 'Bình Biển Là Em', prompt: "Critically important: keep the person's face and body 100% the same. Create an exceptionally tranquil scene on a peaceful beach at dawn. The person is standing still, looking out at the calm sea as the sun rises, casting a soft, warm glow. The atmosphere is serene, calm, and meditative." },
            { id: 'tinh-tam-giua-thien-mon', name: 'Tĩnh Tâm Giữa Thiền Môn', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a serene and spiritual setting like a Buddhist temple or a zen garden. Their pose should be meditative or respectful, and the atmosphere should be profoundly peaceful and quiet." },
            { id: 'huong-long-thanh-kinh', name: 'Hương Lòng Thành Kính', prompt: "Critically important: keep the person's face and body 100% the same. Depict the person in a moment of sincere reverence, perhaps at a temple or pagoda, holding incense sticks. The lighting should be soft, and the focus should be on their respectful expression." },
            { id: 'huong-sac-troi-may', name: 'Hướng Sắc Trời Mây', prompt: "Critically important: keep the person's face and body 100% the same. Create a dramatic image with the person looking up at a spectacular sky filled with clouds, perhaps during a sunset or a storm. The image should emphasize the grandeur of the sky." },
            { id: 'nang-thu-em-diu', name: 'Nắng Thu Êm Dịu', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a gentle autumn scene, bathed in soft, warm autumn sunlight. The background should be filled with yellow and red leaves. The mood is cozy, warm, and peaceful." },
            { id: 'co-gai-ben-rang-mo', name: 'Cô Gái Bên Rặng Mơ', prompt: "Critically important: keep the person's face and body 100% the same. Place the person next to a row of blooming apricot or plum trees. The scene should be filled with delicate white or pink blossoms, creating a pure, gentle, and poetic atmosphere." },
        ]
    },
    {
        category: '💞 Trend Couple – Lãng Mạn – Kỷ Niệm',
        trends: [
            { id: 'ky-niem-cuoi-tuan', name: 'Kỷ Niệm Cuối Tuần', prompt: "Critically important: keep the people's faces and bodies 100% the same. Create a cozy, happy scene of a couple enjoying a weekend together, perhaps having a picnic in a park, drinking coffee at a cafe, or cooking together at home. The mood is warm, relaxed, and full of love." },
            { id: 'chuyen-di-day-hoai-niem', name: 'Chuyến Đi Đầy Hoài Niệm', prompt: "Critically important: keep the people's faces and bodies 100% the same. Place the couple in a nostalgic travel setting, like on a vintage train, an old street in a foreign country, or looking at a map together. The image should have a slightly faded, retro photo effect to enhance the feeling of a cherished memory." },
            { id: 'quyen-loi-trang', name: 'Quyện Lời Trăng', prompt: "Critically important: keep the people's faces and bodies 100% the same. Create a highly romantic night scene. The couple is together under a beautiful full moon, perhaps on a balcony, a beach, or in a garden. The moonlight should create a magical and intimate atmosphere." },
            { id: 'giai-dieu-hanh-phuc', name: 'Giai Điệu Hạnh Phúc', prompt: "Critically important: keep the people's faces and bodies 100% the same. Depict the couple sharing a happy moment related to music, like dancing together, listening to music with shared headphones, or one playing an instrument for the other. The mood is joyful and harmonious." },
            { id: 'cap-doi-song-hanh', name: 'Cặp Đôi Song Hành', prompt: "Critically important: keep the people's faces and bodies 100% the same. Show the couple walking side-by-side, holding hands, down a beautiful path, street, or beach. The focus is on their companionship and shared journey. The shot could be from behind to emphasize their unity." },
            { id: 'dong-hanh-cung-anh', name: 'Đồng Hành Cùng Anh', prompt: "Critically important: keep the people's faces and bodies 100% the same. Create an image that symbolizes partnership and support. The couple could be hiking a mountain together, helping each other, or looking towards a shared future. The mood is supportive and strong." },
            { id: 'cap-doi-phong-cach-tay', name: 'Cặp Đôi Phong Cách Tây', prompt: "Critically important: keep the people's faces and bodies 100% the same. Dress the couple in stylish, coordinated Western-style outfits. Place them in a chic, modern urban setting, like a European city street or a contemporary art gallery. The mood is fashionable and sophisticated." },
        ]
    },
    {
        category: '🧧 Trend Văn Hóa – Áo Dài – Cổ Điển',
        trends: [
            { id: 'sac-do-rang-ngoi-ad', name: 'Sắc Đỏ Rạng Ngời', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in a radiant, traditional red Vietnamese Áo dài, possibly for the Tết holiday. The background should be a festive, traditional setting with elements like peach blossoms or red lanterns." },
            { id: 'net-dep-co-truyen', name: 'Nét Đẹp Cổ Truyền', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a historical Vietnamese setting, like the Imperial City of Hue or an ancient temple. Their outfit should be traditional, and the image should have a timeless, classic feel." },
            { id: 'thanh-thoat-duoi-nang-vang-ad', name: 'Thanh Thoát Dưới Nắng Vàng', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in an elegant, flowing Vietnamese Áo dài. Place them in a scene bathed in warm, golden sunlight, perhaps in an ancient courtyard or a field at sunset. The mood is graceful, peaceful, and ethereal." },
            { id: 'ao-dai-diu-dang', name: 'Áo Dài Dịu Dàng', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in a simple, elegant Áo dài in a soft, gentle color. Place them in a peaceful setting like a schoolyard with poinciana trees or a quiet, old street. The mood is graceful and nostalgic." },
            { id: 'ao-dai-sen-trang-ad', name: 'Áo Dài Sen Trắng', prompt: "Critically important: keep the person's face and body 100% the same. Dress the person in a pure white Áo dài and place them in a serene lotus pond setting, surrounded by white lotus flowers. The mood is pure, graceful, and deeply Vietnamese." },
            { id: 've-dep-a-dong', name: 'Vẻ Đẹp Á Đông', prompt: "Critically important: keep the person's face and body 100% the same. Create a portrait that captures the essence of classic East Asian beauty. The person could be wearing traditional attire (like a Cheongsam or Kimono), with elegant hair and makeup, in a setting with traditional architecture or art. The mood is refined and timeless." },
            { id: 'tram-mac-dang-viet', name: 'Trầm Mặc Dáng Việt', prompt: "Critically important: keep the person's face and body 100% the same. Create a contemplative and artistic image. The person, wearing a simple Áo dài, is in a dimly lit, traditional Vietnamese house. Their pose is thoughtful and still, creating a deep, quiet, and soulful mood." },
        ]
    },
    {
        category: '📸 Trend Check-in – Du Lịch – Trải Nghiệm',
        trends: [
            { id: 'checkin', name: 'Checkin', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in front of a famous global landmark like the Eiffel Tower, the Colosseum, or the Statue of Liberty. They should be posing like a happy tourist. The image should be bright and clear." },
            { id: 'trai-nghiem-mua-dong', name: 'Trải Nghiệm Mùa Đông', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a classic winter travel scene, like skiing on a mountain, sitting by a fireplace in a log cabin, or drinking hot chocolate in a European winter market. Their outfit should be appropriate for the cold." },
            { id: 'khuc-hat-hai-au', name: 'Khúc Hát Hải Âu', prompt: "Critically important: keep the person's face and body 100% the same. Place the person on a boat or a pier, with seagulls flying in the sky around them. The setting is a bright, sunny day at sea. The mood is free, joyful, and adventurous." },
            { id: 'chuyen-di-day-hoi-uc', name: 'Chuyến Đi Đầy Hồi Ức', prompt: "Critically important: keep the person's face and body 100% the same. Create an image that looks like a frame from a travel vlog or a nostalgic travel photo. The person could be looking out of a train window or standing on a hill overlooking a new city. Apply a warm, slightly faded filter to evoke a cherished memory." },
            { id: 'ben-bien-la-em', name: 'Bên Biển Là Em', prompt: "Critically important: keep the person's face and body 100% the same. Create a beautiful beach vacation photo. The person is relaxing on a pristine beach with white sand and turquoise water, perhaps under a palm tree or in a hammock. The mood is relaxed and blissful." },
            { id: 'tha-hon-giua-thenh-thang', name: 'Thả Hồn Giữa Thênh Thang', prompt: "Critically important: keep the person's face and body 100% the same. Place the person in a vast, open landscape during their travels—like the Scottish Highlands, the American desert, or the plains of Africa. Their pose should convey a sense of awe and freedom." },
        ]
    },
    {
        category: '❤️ Trend Cảm Xúc – Nghệ Thuật – Tự Sự',
        trends: [
            { id: 'lac-minh-trong-man-dem-cs', name: 'Lạc Mình Trong Màn Đêm', prompt: "Critically important: keep the person's face and body 100% the same. Create a moody, introspective scene at night. The person is alone in a city street lit by neon signs or in a dark room with a single light source. Their expression is thoughtful or melancholic. The mood is cinematic and enigmatic." },
            { id: 'bong-toi-va-duong-mat', name: 'Bông Tối Và Đường Mắt', prompt: "Critically important: keep the person's face and body 100% the same. Create a dramatic, high-contrast, black and white portrait. Use chiaroscuro lighting to create deep shadows and highlight the person's features, especially their eyes. The focus must be on their intense, emotional gaze." },
            { id: 'khoanh-khac-binh-yen', name: 'Khoảnh Khắc Bình Yên', prompt: "Critically important: keep the person's face and body 100% the same. Capture a moment of perfect tranquility. The person could be reading a book by a window with rain outside, sipping tea in a quiet garden, or watching a sunset. The atmosphere is calm, cozy, and peaceful." },
            { id: 'giac-mo-hoa-tuyet', name: 'Giấc Mơ Hoa Tuyết', prompt: "Critically important: keep the person's face and body 100% the same. Create a surreal, dreamlike image. The person is surrounded by fantastical elements, like floating glowing flowers or snowflakes that turn into butterflies. The colors should be soft and pastel, and the atmosphere utterly magical and ethereal." },
            { id: 'anh-nhin-say-dam', name: 'Ánh Nhìn Say Đắm', prompt: "Critically important: keep the person's face and body 100% the same. Create a romantic, close-up portrait. The person is looking at someone or something off-camera with an expression of deep love and adoration. The lighting is soft and flattering, and the background is blurred to focus on their emotional expression." },
        ]
    }
];

export const VirtualLivingTool: React.FC<ToolComponentProps> = ({ tool }) => {
    const [image, setImage] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('');
    const [trend, setTrend] = useState('none');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | string[] | null>(null);

    const handleGenerate = async () => {
        if (!image) {
            setError('Vui lòng tải ảnh lên.');
            return;
        }
        if (trend === 'none' && !prompt) {
            setError('Vui lòng chọn trend hoặc nhập mô tả.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            if (trend === 'anime') {
                const generatedImages = await geminiService.generateMultipleAnimeStyles(image, '9:16');
                setResult(generatedImages);
            } else {
                let finalPrompt = prompt;
                if (trend !== 'none') {
                    for (const category of VIRTUAL_LIVING_TREND_CATEGORIES) {
                        const foundTrend = category.trends.find(t => t.id === trend);
                        if (foundTrend) {
                            finalPrompt = foundTrend.prompt;
                            break;
                        }
                    }
                }
                const generatedImage = await geminiService.editImage(finalPrompt, image);
                setResult(generatedImage);
            }
        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ToolWrapper tool={tool}>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <ImageUploader onFileSelect={setImage} label="Tải ảnh gốc lên" />
                        <div>
                            <label htmlFor="trend" className="block text-sm font-medium text-gray-700">Chọn Trend TikTok</label>
                            <select id="trend" value={trend} onChange={(e) => setTrend(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500">
                                <option value="none">-- Tự nhập mô tả --</option>
                                <option value="anime">Trend Hoạt Hình Anime (4 kiểu)</option>
                                 {VIRTUAL_LIVING_TREND_CATEGORIES.map(category => (
                                    <optgroup label={category.category} key={category.category}>
                                        {category.trends.map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </div>
                         <div>
                            <label htmlFor="prompt-living" className="block text-sm font-medium text-gray-700">Hoặc mô tả ý tưởng của bạn</label>
                            <textarea
                                id="prompt-living"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={3}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="VD: biến tôi thành một chiến binh viking"
                                disabled={trend !== 'none'}
                            />
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!image}>Tạo ảnh</Button>
                    </div>
                     <Card className="min-h-[350px] md:min-h-[400px] flex items-center justify-center bg-gray-50/50">
                        <ResultDisplay result={result} isLoading={isLoading} error={error} />
                    </Card>
                </div>
            </Card>
        </ToolWrapper>
    );
};