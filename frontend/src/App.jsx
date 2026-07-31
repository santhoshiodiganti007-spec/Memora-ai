import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/chat/ChatInterface';
import UploadCenter from './components/upload/UploadCenter';
import MemoryTimeline from './components/timeline/MemoryTimeline';
import KnowledgeGraphView from './components/graph/KnowledgeGraphView';
import DailySummaryView from './components/summary/DailySummaryView';
import AuthModal from './components/auth/AuthModal';

const AppContent = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('chat');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'chat':
        return <ChatInterface />;
      case 'upload':
        return <UploadCenter onMemoryAdded={() => setActiveTab('timeline')} />;
      case 'timeline':
        return <MemoryTimeline />;
      case 'graph':
        return <KnowledgeGraphView />;
      case 'summary':
        return <DailySummaryView />;
      default:
        return <ChatInterface />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0d14] text-gray-100 overflow-hidden">
      <Navbar onOpenAuth={() => setAuthModalOpen(true)} />

      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-950/40">
          {renderActiveTab()}
        </main>
      </div>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
