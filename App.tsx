
import React, { useState, useEffect } from 'react';
import { Tool } from './types';
import { TOOLS } from './constants';
import { 
    BackgroundRemovalTool, 
    ClothingRemovalTool, 
    ConsistentCharacterTool, 
    HomeGoodsTool, 
    ImageEditTool, 
    ImageEnhanceTool, 
    TextToImageTool, 
    VeoAssistantTool, 
    VirtualLivingTool, 
    VirtualTryOnTool,
    CosmeticsTool,
    BeddingTool,
    FootwearTool,
    HatsTool,
    OversizedProductsTool,
    HealthProductsTool,
    HandbagsTool,
    PhotoRestorationTool,
} from './components/Tools';
import { ApiKeyManager } from './components/ApiKeyManager';

const Header = ({ onMenuClick, onApiKeyClick }: { onMenuClick: () => void; onApiKeyClick: () => void; }) => {
    const [onlineUsers, setOnlineUsers] = useState(0);

    useEffect(() => {
        const initialUsers = Math.floor(Math.random() * 500) + 1000;
        setOnlineUsers(initialUsers);

        const interval = setInterval(() => {
            setOnlineUsers(prevUsers => {
                const fluctuation = Math.floor(Math.random() * 21) - 10;
                const newUsers = prevUsers + fluctuation;
                return newUsers > 500 ? newUsers : 500;
            });
        }, Math.random() * 2000 + 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-4 h-16 flex-shrink-0 z-20 flex items-center">
            <div className="flex items-center justify-between w-full relative">
                 <div className="flex items-center">
                    <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 mr-2 rounded-md text-gray-600 hover:bg-gray-200 hover:text-gray-800">
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                    </button>
                    <div className="hidden sm:flex items-center text-xs text-green-600">
                        <span className="relative flex h-2 w-2 mr-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        {onlineUsers} người đang online
                    </div>
                </div>

                <div className="hidden lg:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                    <p className="text-gray-800 text-lg font-semibold tracking-wider">xây app của thức</p>
                </div>

                <div className="flex items-center space-x-2 sm:space-x-4">
                    <button onClick={onApiKeyClick} className="flex items-center text-sm font-medium text-gray-700 hover:text-indigo-600 p-2 rounded-md hover:bg-gray-100 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7h2a2 2 0 012 2v10a2 2 0 01-2 2H7a2 2 0 01-2-2V9a2 2 0 012-2h2m4-4h-4a2 2 0 00-2 2v2h8V5a2 2 0 00-2-2z" />
                        </svg>
                        <span className="hidden sm:inline">Quản lý API Key</span>
                    </button>
                    <div className="hidden lg:flex items-center space-x-1.5">
                        <span className="text-xs font-medium text-gray-800">Join nhóm:</span>
                        <a href="https://zalo.me/g/nuxnwm750" target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">
                            https://zalo.me/g/nuxnwm750
                        </a>
                    </div>
                    <div className="hidden md:block">
                        <p className="text-sm font-semibold text-gray-900">Zalo: 0858.258.666</p>
                    </div>
                </div>
            </div>
        </header>
    );
};

const Icon = ({ path, className }: { path: React.ReactNode, className?: string }) => (
    <svg className={`w-5 h-5 mr-3 transition-colors duration-200 shrink-0 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" strokeWidth="2">
      {path}
    </svg>
);

const Sidebar = ({ activeTool, onToolSelect }: { activeTool: Tool; onToolSelect: (tool: Tool) => void; }) => {
    const imageEditingTools = [
        Tool.BACKGROUND_REMOVAL, Tool.CLOTHING_REMOVAL, Tool.IMAGE_ENHANCE, Tool.PHOTO_RESTORATION, Tool.IMAGE_EDIT
    ];
    const generativeAITools = [
        Tool.TEXT_TO_IMAGE, Tool.CONSISTENT_CHARACTER, Tool.VIRTUAL_TRY_ON, Tool.VIRTUAL_LIVING, Tool.VEO_ASSISTANT
    ];
    const eCommerceTools = [
        Tool.HOME_GOODS, Tool.COSMETICS, Tool.BEDDING, Tool.FOOTWEAR, Tool.HATS, Tool.OVERSIZED_PRODUCTS, Tool.HEALTH_PRODUCTS, Tool.HANDBAGS
    ];

    const renderToolList = (title: string, toolIds: Tool[]) => {
        const tools = toolIds.map(id => TOOLS.find(t => t.id === id)).filter((t): t is NonNullable<typeof t> => t !== undefined);
        return (
            <div>
                <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{title}</h3>
                {tools.map(tool => (
                    <button
                        key={tool.id}
                        onClick={() => onToolSelect(tool.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-md group transition-all duration-200 mb-1 ${
                            activeTool === tool.id
                                ? tool.activeClasses.replace(/border-[\w-]+/, '')
                                : `${tool.color} hover:bg-gray-100`
                        }`}
                    >
                        <Icon path={tool.iconPath} className={activeTool === tool.id ? 'text-white' : tool.color} />
                        <span className="truncate">{tool.name}</span>
                    </button>
                ))}
            </div>
        );
    };

    return (
        <div className="w-72 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col">
            <div className="p-4 flex-grow overflow-y-auto">
                <div className="space-y-6">
                    {renderToolList('Chỉnh Sửa & Tối Ưu Hoá', imageEditingTools)}
                    {renderToolList('Sáng Tạo AI', generativeAITools)}
                    {renderToolList('Thương Mại Điện Tử', eCommerceTools)}
                </div>
            </div>
        </div>
    );
};

const App = () => {
    const [activeTool, setActiveTool] = useState<Tool>(Tool.BACKGROUND_REMOVAL);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

    useEffect(() => {
        const storedKeys = localStorage.getItem('gemini-api-keys');
        if (!storedKeys || JSON.parse(storedKeys).length === 0) {
            setIsApiKeyModalOpen(true);
        }
    }, []);

    const handleToolSelect = (tool: Tool) => {
        setActiveTool(tool);
        setIsSidebarOpen(false); // Close sidebar on mobile after selection
    };

    const activeToolInfo = TOOLS.find(tool => tool.id === activeTool)!;

    const renderTool = () => {
        const toolProps = { tool: activeToolInfo };
        switch (activeTool) {
            case Tool.TEXT_TO_IMAGE: return <TextToImageTool {...toolProps} />;
            case Tool.IMAGE_EDIT: return <ImageEditTool {...toolProps} />;
            case Tool.BACKGROUND_REMOVAL: return <BackgroundRemovalTool {...toolProps} />;
            case Tool.CLOTHING_REMOVAL: return <ClothingRemovalTool {...toolProps} />;
            case Tool.VIRTUAL_TRY_ON: return <VirtualTryOnTool {...toolProps} />;
            case Tool.IMAGE_ENHANCE: return <ImageEnhanceTool {...toolProps} />;
            case Tool.PHOTO_RESTORATION: return <PhotoRestorationTool {...toolProps} />;
            case Tool.VEO_ASSISTANT: return <VeoAssistantTool {...toolProps} />;
            case Tool.CONSISTENT_CHARACTER: return <ConsistentCharacterTool {...toolProps} />;
            case Tool.HOME_GOODS: return <HomeGoodsTool {...toolProps} />;
            case Tool.VIRTUAL_LIVING: return <VirtualLivingTool {...toolProps} />;
            case Tool.COSMETICS: return <CosmeticsTool {...toolProps} />;
            case Tool.BEDDING: return <BeddingTool {...toolProps} />;
            case Tool.FOOTWEAR: return <FootwearTool {...toolProps} />;
            case Tool.HATS: return <HatsTool {...toolProps} />;
            case Tool.OVERSIZED_PRODUCTS: return <OversizedProductsTool {...toolProps} />;
            case Tool.HEALTH_PRODUCTS: return <HealthProductsTool {...toolProps} />;
            case Tool.HANDBAGS: return <HandbagsTool {...toolProps} />;
            default: return <BackgroundRemovalTool {...toolProps} />;
        }
    };
    
    return (
        <div className="h-screen w-screen flex flex-col bg-gray-50 text-gray-800 overflow-hidden">
            <Header 
                onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                onApiKeyClick={() => setIsApiKeyModalOpen(true)}
            />
            <div className="flex flex-1 overflow-hidden">
                {/* Mobile Sidebar Overlay */}
                {isSidebarOpen && (
                     <div 
                        className="fixed inset-0 bg-black/50 z-20 lg:hidden" 
                        onClick={() => setIsSidebarOpen(false)}
                        aria-hidden="true"
                    ></div>
                )}

                {/* Sidebar */}
                <aside className={`fixed inset-y-0 left-0 z-30 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:inset-0 transition-transform duration-300 ease-in-out`}>
                    <Sidebar activeTool={activeTool} onToolSelect={handleToolSelect} />
                </aside>
                
                <main className="flex-1 p-4 sm:p-6 overflow-y-auto bg-grid-gray-400/[0.2]">
                    {renderTool()}
                </main>
            </div>
            <ApiKeyManager 
                isOpen={isApiKeyModalOpen} 
                onClose={() => setIsApiKeyModalOpen(false)} 
            />
        </div>
    );
};

export default App;
