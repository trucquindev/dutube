'use client';

import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';

interface AskAiButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function AskAiButton({ onClick, disabled = false }: AskAiButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg transition-all duration-200 group"
    >
      <MessageCircle 
        size={20} 
        className={`transition-transform ${isHovered ? 'scale-110' : 'scale-100'}`}
      />
      <span>Hỏi AI</span>
    </button>
  );
}
