import React, { useState } from 'react';
import { memoriesAPI } from '../../services/api';
import { UploadCloud, FileText, Image as ImageIcon, Mic, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const UploadCenter = ({ onMemoryAdded }) => {
  const [activeTab, setActiveTab] = useState('note');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setUploading(true);
    setStatusMsg(null);
    try {
      await memoriesAPI.createNote({ title, content });
      setStatusMsg({ type: 'success', text: 'Text note successfully indexed into ChromaDB vector store!' });
      setTitle('');
      setContent('');
      if (onMemoryAdded) onMemoryAdded();
    } catch (err) {
      console.error(err);
      setStatusMsg({ type: 'error', text: 'Failed to create text note.' });
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!title.trim() || !file) return;

    setUploading(true);
    setStatusMsg(null);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);

    try {
      const res = await memoriesAPI.uploadFile(formData);
      setStatusMsg({
        type: 'success',
        text: `File '${file.name}' processed! Extracted text & vectors indexed.`,
      });
      setTitle('');
      setFile(null);
      if (onMemoryAdded) onMemoryAdded();
    } catch (err) {
      console.error(err);
      setStatusMsg({ type: 'error', text: 'Failed to upload and process file.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto space-y-6 overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold gradient-text">Memory Ingestion Center</h2>
        <p className="text-sm text-gray-400">Record raw notes or upload PDFs, images (OCR), and audio (STT) into your personal vector store.</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-white/10 pb-3">
        {[
          { id: 'note', label: 'Text Note', icon: FileText },
          { id: 'document', label: 'PDF / Document', icon: UploadCloud },
          { id: 'image', label: 'Image (OCR)', icon: ImageIcon },
          { id: 'audio', label: 'Audio (STT)', icon: Mic },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setStatusMsg(null); }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Status Feedback banner */}
      {statusMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center space-x-3 text-sm ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Note Form */}
      {activeTab === 'note' ? (
        <form onSubmit={handleNoteSubmit} className="glass-panel p-6 rounded-2xl space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Note Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Project Architecture Thoughts"
              className="w-full bg-slate-900/90 border border-white/10 rounded-xl p-3 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Content Body</label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note content here..."
              className="w-full bg-slate-900/90 border border-white/10 rounded-xl p-3 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-sm flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
            <span>{uploading ? 'Processing Vector Embeddings...' : 'Index Text Note'}</span>
          </button>
        </form>
      ) : (
        /* File Upload Form (PDF, Image, Audio) */
        <form onSubmit={handleFileUpload} className="glass-panel p-6 rounded-2xl space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-gray-400 mb-1">Memory Label / Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q3 Financial Report PDF or Meeting Recording"
              className="w-full bg-slate-900/90 border border-white/10 rounded-xl p-3 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          {/* Dropzone */}
          <div className="border-2 border-dashed border-white/10 hover:border-indigo-500/50 rounded-2xl p-8 text-center bg-white/5 transition-all cursor-pointer relative">
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              required
            />
            <div className="flex flex-col items-center space-y-3">
              <UploadCloud className="w-10 h-10 text-indigo-400 animate-bounce" />
              <div>
                <p className="text-sm font-semibold text-gray-200">
                  {file ? file.name : 'Click or Drag & Drop File'}
                </p>
                <p className="text-xs text-gray-400 font-mono mt-1">
                  Supports PDF, Images (PNG, JPG), Audio (MP3, WAV)
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-sm flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
            <span>{uploading ? 'Extracting Text & Vector Indexing...' : 'Upload & Process Ingestion'}</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default UploadCenter;
