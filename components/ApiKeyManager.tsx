
import React, { useState, useEffect } from 'react';

interface ApiKeyManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ isOpen, onClose }) => {
  const [apiKeys, setApiKeys] = useState<string[]>([]);
  const [newApiKey, setNewApiKey] = useState('');

  useEffect(() => {
    if (isOpen) {
      const storedKeys = localStorage.getItem('gemini-api-keys');
      if (storedKeys) {
        setApiKeys(JSON.parse(storedKeys));
      }
    }
  }, [isOpen]);

  const saveKeys = (keys: string[]) => {
    const uniqueKeys = [...new Set(keys.filter(key => key.trim() !== ''))];
    setApiKeys(uniqueKeys);
    localStorage.setItem('gemini-api-keys', JSON.stringify(uniqueKeys));
  };

  const handleAddKey = () => {
    if (newApiKey.trim()) {
      saveKeys([...apiKeys, newApiKey.trim()]);
      setNewApiKey('');
    }
  };

  const handleRemoveKey = (indexToRemove: number) => {
    saveKeys(apiKeys.filter((_, index) => index !== indexToRemove));
  };

  const maskApiKey = (key: string) => {
    if (key.length > 8) {
      return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
    }
    return key;
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Quản lý API Key</h2>
            <p className="mt-1 text-sm text-gray-600">
                Thêm API Key của bạn từ Google AI Studio. App sẽ tự động thử các key theo thứ tự nếu một key gặp lỗi.
            </p>
        </div>

        <div className="p-6 space-y-4">
            <div>
                <label htmlFor="api-key-input" className="block text-sm font-medium text-gray-700 mb-1">
                    API Key mới
                </label>
                <div className="flex space-x-2">
                    <input
                        id="api-key-input"
                        type="password"
                        value={newApiKey}
                        onChange={(e) => setNewApiKey(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddKey()}
                        className="flex-grow block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Dán API Key của bạn vào đây"
                    />
                    <button
                        onClick={handleAddKey}
                        className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Thêm
                    </button>
                </div>
                 <p className="mt-2 text-xs text-gray-500">
                    Chưa có key?{' '}
                    <a 
                        href="https://aistudio.google.com/app/apikey" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="font-medium text-indigo-600 hover:underline"
                    >
                        Lấy API Key tại đây
                    </a>
                </p>
            </div>

            <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-800">Các key đã lưu:</h3>
                {apiKeys.length > 0 ? (
                    <ul className="max-h-40 overflow-y-auto space-y-2 pr-2">
                    {apiKeys.map((key, index) => (
                        <li
                            key={index}
                            className="flex items-center justify-between bg-gray-50 p-2 rounded-md border border-gray-200"
                        >
                        <span className="font-mono text-sm text-gray-700">{maskApiKey(key)}</span>
                        <button
                            onClick={() => handleRemoveKey(index)}
                            className="text-red-500 hover:text-red-700"
                            aria-label="Xoá key"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        </li>
                    ))}
                    </ul>
                ) : (
                    <p className="text-sm text-gray-400 text-center py-4">Chưa có API Key nào được thêm.</p>
                )}
            </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-right rounded-b-xl">
            <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
            Đóng
            </button>
        </div>
      </div>
    </div>
  );
};
