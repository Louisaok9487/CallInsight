import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { CallCard } from './components/CallCard';
import { analyzeAudio } from './services/geminiService';
import { CallAnalysis } from './types';
import { ListFilter } from 'lucide-react';

const App: React.FC = () => {
  const [analyses, setAnalyses] = useState<CallAnalysis[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState<{current: number, total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = useCallback(async (files: File[]) => {
    setIsProcessing(true);
    setError(null);
    setCurrentFileIndex({ current: 0, total: files.length });

    const newAnalyses: CallAnalysis[] = [];

    for (let i = 0; i < files.length; i++) {
      setCurrentFileIndex({ current: i + 1, total: files.length });
      try {
        const result = await analyzeAudio(files[i]);
        newAnalyses.push(result);
        // Update state incrementally to show progress in list if needed, 
        // but typically better to batch at end or use functional update
        setAnalyses(prev => [result, ...prev]);
      } catch (err) {
        console.error("Error analyzing file:", files[i].name, err);
        setError(`Failed to analyze ${files[i].name}. Please try again.`);
      }
    }

    setIsProcessing(false);
    setCurrentFileIndex(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl">
        
        {/* Top Section: Upload and Status */}
        <div className="mb-10 max-w-2xl mx-auto">
          <FileUpload 
            onFilesSelected={handleFilesSelected} 
            isProcessing={isProcessing} 
          />
          
          {isProcessing && currentFileIndex && (
            <div className="mt-4 text-center">
              <div className="w-full bg-slate-200 rounded-full h-2.5 mb-2">
                <div 
                  className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${(currentFileIndex.current / currentFileIndex.total) * 100}%` }}
                ></div>
              </div>
              <p className="text-sm text-slate-600 font-medium">
                Analyzing recording {currentFileIndex.current} of {currentFileIndex.total}...
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm text-center">
              {error}
            </div>
          )}
        </div>

        {/* Dashboard Section */}
        {analyses.length > 0 && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-xl font-bold text-slate-900">Performance Dashboard</h2>
              <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                Live
              </span>
            </div>
            <AnalyticsDashboard data={analyses} />
            
            <div className="flex items-center justify-between mb-6 mt-12">
              <h2 className="text-xl font-bold text-slate-900">Recent Calls</h2>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <ListFilter className="w-4 h-4" />
                <span>Sort by: Newest</span>
              </div>
            </div>

            <div className="space-y-4">
              {analyses.map((analysis) => (
                <CallCard key={analysis.id} analysis={analysis} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isProcessing && analyses.length === 0 && (
          <div className="text-center mt-12 opacity-60">
            <p className="text-slate-400">No calls analyzed yet. Upload an MP3 to get started.</p>
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-400">
          &copy; {new Date().getFullYear()} CallInsight AI. Built with React & Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;
