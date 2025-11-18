
import React from 'react';
import { Tool } from './types';

const allTools = [
  { 
    id: Tool.BACKGROUND_REMOVAL, 
    name: 'Tách nền', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.789-2.756 9.588-1.748-2.799-2.756-6.071-2.756-9.588 0-4.633 2.5-8.412 2.5-8.412S12 6.367 12 11z M12 11c0-4.633-2.5-8.412-2.5-8.412S7 6.367 7 11c0 3.517 1.009 6.789 2.756 9.588C11.491 17.789 12 14.517 12 11z M14 21c-1.333-2-2-4.667-2-7 0-4.667 2-8 2-8s2 3.333 2 8c0 2.333-0.667 5-2 7z"></path>, 
    color: 'text-teal-600',
    activeClasses: 'bg-teal-500 border-teal-300 text-white'
  },
  { 
    id: Tool.CLOTHING_REMOVAL, 
    name: 'Tách trang phục', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 4l6 2v5h-3v8a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1v-8h-3v-5l6 -2a3 3 0 0 0 6 0" />, 
    color: 'text-sky-600',
    activeClasses: 'bg-sky-500 border-sky-300 text-white'
  },
  { 
    id: Tool.VIRTUAL_TRY_ON, 
    name: 'Thử đồ cho mẫu', 
    iconPath: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 4h8l-1 4h-6z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 8h8l2 12H6z" /></>, 
    color: 'text-fuchsia-600',
    activeClasses: 'bg-fuchsia-500 border-fuchsia-300 text-white'
  },
  { 
    id: Tool.HOME_GOODS, 
    name: 'Góc gia dụng', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>, 
    color: 'text-amber-600',
    activeClasses: 'bg-amber-500 border-amber-300 text-white'
  },
  { 
    id: Tool.IMAGE_ENHANCE, 
    name: 'Làm nét ảnh', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M19 3v4M17 5h4M5 21v-4M3 19h4M19 21v-4M17 19h4M12 3v18M3 12h18"></path>, 
    color: 'text-cyan-600',
    activeClasses: 'bg-cyan-500 border-cyan-300 text-white'
  },
  { 
    id: Tool.PHOTO_RESTORATION, 
    name: 'Phục chế ảnh', 
    iconPath: <><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></>,
    color: 'text-yellow-600',
    activeClasses: 'bg-yellow-500 border-yellow-300 text-white'
  },
  { 
    id: Tool.CONSISTENT_CHARACTER, 
    name: 'Đồng nhất mẫu', 
    iconPath: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-5M3 4h5V-1M21 3l-6 6M3 21l6-6"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 12a3 3 0 100-6 3 3 0 000 6z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14c-4.667 0-8 2.667-8 4v2h16v-2c0-1.333-3.333-4-8-4z"></path></>, 
    color: 'text-rose-600',
    activeClasses: 'bg-rose-500 border-rose-300 text-white'
  },
  { 
    id: Tool.VIRTUAL_LIVING, 
    name: 'Góc sống ảo', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>, 
    color: 'text-pink-600',
    activeClasses: 'bg-pink-500 border-pink-300 text-white'
  },
  { 
    id: Tool.VEO_ASSISTANT, 
    name: 'Prompt Veo', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4"></path>, 
    color: 'text-lime-600',
    activeClasses: 'bg-lime-500 border-lime-300 text-white'
  },
  { 
    id: Tool.IMAGE_EDIT, 
    name: 'Sửa ảnh', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z"></path>, 
    color: 'text-orange-600',
    activeClasses: 'bg-orange-500 border-orange-300 text-white'
  },
  { 
    id: Tool.TEXT_TO_IMAGE, 
    name: 'Text to Image', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>, 
    color: 'text-violet-600',
    activeClasses: 'bg-violet-500 border-violet-300 text-white'
  },
  { 
    id: Tool.COSMETICS, 
    name: 'Mỹ phẩm', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" d="M9 21h6v-3H9v3zM10 18V9h4v9h-4zM10 9l2-3 2 3H10z" />,
    color: 'text-red-600',
    activeClasses: 'bg-red-500 border-red-300 text-white'
  },
  { 
    id: Tool.BEDDING, 
    name: 'Chăn ga', 
    iconPath: <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3.5a2.5 2.5 0 1 1 5 0V7m-5 7v4m5-4v4m-8 1h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z" />,
    color: 'text-indigo-600',
    activeClasses: 'bg-indigo-500 border-indigo-300 text-white'
  },
  { 
    id: Tool.FOOTWEAR, 
    name: 'Giày dép', 
    iconPath: (
      <>
        <path d="M10 20H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3.5a2 2 0 0 1 1.7.9l.8 1.2a2 2 0 0 0 1.7.9H18a2 2 0 0 1 2 2v1" />
        <path d="M10 20v-4h8v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2Z" />
      </>
    ),
    color: 'text-green-600',
    activeClasses: 'bg-green-500 border-green-300 text-white'
  },
  { 
    id: Tool.HATS, 
    name: 'Mũ nón', 
    iconPath: (
      <>
        <path d="M22 13.4V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1.6a2 2 0 0 1 1.05-1.75l8-4.5a2 2 0 0 1 1.9 0l8 4.5a2 2 0 0 1 1.05 1.75z" />
        <path d="M2 15v-2.5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2V15" />
      </>
    ),
    color: 'text-red-600',
    activeClasses: 'bg-red-500 border-red-300 text-white'
  },
  { 
    id: Tool.OVERSIZED_PRODUCTS, 
    name: 'Sản phẩm lớn', 
    iconPath: (
      <>
        <path d="M10 21.35A2.35 2.35 0 0 0 7.65 19 2.35 2.35 0 0 0 10 16.65 2.35 2.35 0 0 0 12.35 19a2.35 2.35 0 0 0-2.35 2.35Z" />
        <path d="M21 21.35a2.35 2.35 0 0 0-2.35-2.35 2.35 2.35 0 0 0-2.35 2.35 2.35 2.35 0 0 0 2.35 2.35 2.35 2.35 0 0 0 2.35-2.35Z" />
        <path d="M21 19h-1.85a2.35 2.35 0 0 0-4.3 0H10a2.35 2.35 0 0 0-4.3 0H3V4h15l3 4v8Z" />
        <path d="M3 9h18" />
      </>
    ),
    color: 'text-blue-600',
    activeClasses: 'bg-blue-500 border-blue-300 text-white'
  },
  { 
    id: Tool.HEALTH_PRODUCTS, 
    name: 'Sức khoẻ', 
    iconPath: (
      <>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        <path d="M10 12h4" />
        <path d="M12 10v4" />
      </>
    ),
    color: 'text-emerald-600',
    activeClasses: 'bg-emerald-500 border-emerald-300 text-white'
  },
  {
    id: Tool.HANDBAGS,
    name: 'Túi xách',
    iconPath: (
      <>
        <path d="M8 8a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-1a3 3 0 0 1-6 0H8Z" />
        <path d="M6 14a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4Z" />
      </>
    ),
    color: 'text-purple-600',
    activeClasses: 'bg-purple-500 border-purple-300 text-white'
  },
];

export const TOOLS = allTools;
