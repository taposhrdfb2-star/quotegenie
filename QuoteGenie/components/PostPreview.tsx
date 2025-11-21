
import React, { useEffect, useRef, useState } from 'react';
import { GeneratedPost, StyleConfig } from '../types';
import { drawPostOnCanvas } from '../utils/canvasUtils';
import { Download, Edit3, X, Check } from 'lucide-react';

interface PostPreviewProps {
  post: GeneratedPost;
  styleConfig: StyleConfig;
  onUpdatePost?: (id: string, newText: string, newTags: string[]) => void;
}

export const PostPreview: React.FC<PostPreviewProps> = ({ post, styleConfig, onUpdatePost }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(post.quote.text);
  const [editedTags, setEditedTags] = useState(post.quote.hashtags?.join(' ') || '');

  // Sync local state if props change externally
  useEffect(() => {
    setEditedText(post.quote.text);
    setEditedTags(post.quote.hashtags?.join(' ') || '');
  }, [post.quote]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Pass the current (potentially edited) post data to drawer
      const currentPostData = {
        ...post.quote,
        text: editedText,
        hashtags: editedTags.split(' ').filter(t => t.length > 0).map(t => t.startsWith('#') ? t.substring(1) : t)
      };

      drawPostOnCanvas(canvas, post.backgroundImage.url, currentPostData, styleConfig, 540)
        .catch(console.error);
    }
  }, [post, styleConfig, editedText, editedTags]);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const highResCanvas = document.createElement('canvas');
    
    const currentPostData = {
        ...post.quote,
        text: editedText,
        hashtags: editedTags.split(' ').filter(t => t.length > 0).map(t => t.startsWith('#') ? t.substring(1) : t)
    };

    await drawPostOnCanvas(highResCanvas, post.backgroundImage.url, currentPostData, styleConfig);
    
    const link = document.createElement('a');
    link.download = `genie-${post.id}.${styleConfig.exportFormat}`;
    link.href = highResCanvas.toDataURL(`image/${styleConfig.exportFormat}`);
    link.click();
  };

  const saveEdits = () => {
    setIsEditing(false);
    if (onUpdatePost) {
        const tagsArray = editedTags.split(' ').filter(t => t.length > 0).map(t => t.startsWith('#') ? t.substring(1) : t);
        onUpdatePost(post.id, editedText, tagsArray);
    }
  };

  return (
    <div className="group relative shadow-2xl bg-white transition-all duration-500 hover:-translate-y-2">
      
      {/* Canvas Area */}
      <div className="relative overflow-hidden cursor-pointer" onClick={() => setIsEditing(true)}>
        <canvas 
          ref={canvasRef} 
          className="w-full h-auto block bg-slate-900"
          style={{ aspectRatio: styleConfig.aspectRatio.replace(':', '/') }}
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-brand-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center backdrop-blur-[2px]">
          <span className="text-white text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
            <Edit3 size={14} /> Click to Edit Text
          </span>
          <button 
            onClick={handleDownload}
            className="px-6 py-3 bg-brand-blue text-white rounded-full shadow-lg font-bold text-xs uppercase tracking-widest hover:bg-white hover:text-brand-black transition-all"
          >
            Download
          </button>
        </div>
      </div>

      {/* Quick Edit Modal Overlay */}
      {isEditing && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-md p-6 flex flex-col justify-center animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-black text-brand-black uppercase">Quick Edit</h4>
            <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-red-500"><X size={18}/></button>
          </div>
          
          <textarea 
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="w-full h-32 bg-slate-50 border border-slate-200 p-3 text-sm font-medium text-slate-800 rounded-lg mb-3 focus:border-brand-blue outline-none resize-none"
            placeholder="Edit quote text..."
          />
          
          <input 
            type="text"
            value={editedTags}
            onChange={(e) => setEditedTags(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 p-3 text-xs font-medium text-brand-blue rounded-lg mb-4 focus:border-brand-blue outline-none"
            placeholder="Hashtags (space separated)..."
          />

          <button 
            onClick={saveEdits}
            className="w-full py-3 bg-brand-black text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-brand-blue transition-colors flex items-center justify-center gap-2"
          >
            <Check size={14} /> Apply Changes
          </button>
        </div>
      )}
    </div>
  );
};
