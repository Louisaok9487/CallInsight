import React, { useState } from 'react';
import { CallAnalysis, SentimentType, ResolutionStatus, ChurnRisk, TranscriptEntry } from '../types';
import { 
  User, Mic, ChevronDown, ChevronUp, 
  CheckCircle2, XCircle, AlertTriangle, 
  Tag, Lightbulb, GraduationCap, Clock,
  MessageSquare, ShieldCheck, BarChart2, MessageCircle
} from 'lucide-react';

interface CallCardProps {
  analysis: CallAnalysis;
}

const StatusBadge: React.FC<{ status: ResolutionStatus }> = ({ status }) => {
  const styles = {
    [ResolutionStatus.RESOLVED]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    [ResolutionStatus.UNRESOLVED]: 'bg-red-100 text-red-800 border-red-200',
    [ResolutionStatus.FOLLOW_UP_REQUIRED]: 'bg-amber-100 text-amber-800 border-amber-200',
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border flex items-center gap-1.5 ${styles[status]}`}>
      {status === ResolutionStatus.RESOLVED ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
      {status}
    </span>
  );
};

const ChurnBadge: React.FC<{ risk: ChurnRisk }> = ({ risk }) => {
  if (risk === ChurnRisk.LOW) return null;
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border flex items-center gap-1.5 ${
      risk === ChurnRisk.HIGH ? 'bg-red-50 text-red-700 border-red-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'
    }`}>
      <AlertTriangle className="w-3 h-3" />
      {risk} Churn Risk
    </span>
  );
};

// --- Sub-Components for Tabs ---

const AnalysisTab: React.FC<{ analysis: CallAnalysis }> = ({ analysis }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
    {/* Column 1: Agent Performance Scorecard */}
    <div className="p-5 bg-indigo-50/20">
      <div className="flex items-center gap-2 mb-4">
        <GraduationCap className="w-4 h-4 text-indigo-600" />
        <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Agent Scorecard</h5>
      </div>
      
      <div className="space-y-4">
        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
            <div className="text-xs text-slate-500 mb-1">Empathy</div>
            <div className="flex items-end gap-1">
              <span className="text-xl font-bold text-slate-900">{analysis.agentPerformance.empathyScore}</span>
              <span className="text-xs text-slate-300 mb-1">/10</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2">
              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${analysis.agentPerformance.empathyScore * 10}%` }}></div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
            <div className="text-xs text-slate-500 mb-1">Clarity</div>
            <div className="flex items-end gap-1">
              <span className="text-xl font-bold text-slate-900">{analysis.agentPerformance.clarityScore}</span>
              <span className="text-xs text-slate-300 mb-1">/10</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2">
              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${analysis.agentPerformance.clarityScore * 10}%` }}></div>
            </div>
          </div>
        </div>

        {/* Script Check */}
        <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100">
          <span className="text-sm text-slate-600">Script Adherence</span>
          {analysis.agentPerformance.scriptAdherence ? (
            <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">
              <CheckCircle2 className="w-3 h-3" /> Pass
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
              <XCircle className="w-3 h-3" /> Fail
            </span>
          )}
        </div>

        {/* Coaching Tips */}
        <div>
           <h6 className="text-xs font-semibold text-slate-500 mb-2 mt-2">Coaching Opportunities</h6>
           <ul className="space-y-2">
             {analysis.agentPerformance.coachingTips.map((tip, idx) => (
               <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 bg-white p-2 rounded border border-slate-100">
                 <Lightbulb className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                 <span>{tip}</span>
               </li>
             ))}
           </ul>
        </div>
      </div>
    </div>

    {/* Column 2: Business Intelligence */}
    <div className="p-5">
      <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">Business Intelligence</h5>
      
      <div className="space-y-4">
        <div>
          <h6 className="text-xs font-semibold text-slate-500 mb-1">Call Purpose</h6>
          <p className="text-sm text-slate-800">{analysis.callPurpose}</p>
        </div>

        {analysis.churnRisk !== ChurnRisk.LOW && (
          <div className="bg-red-50 p-3 rounded-lg border border-red-100">
            <h6 className="text-xs font-bold text-red-800 mb-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Churn Risk Reasoning
            </h6>
            <p className="text-sm text-red-700">{analysis.churnReasoning}</p>
          </div>
        )}

        <div>
           <h6 className="text-xs font-semibold text-slate-500 mb-2">Key Topics</h6>
           <div className="flex flex-wrap gap-1.5">
             {analysis.keyTopics.map((topic, i) => (
               <span key={i} className="px-2 py-1 bg-slate-50 text-slate-600 text-xs rounded border border-slate-200">
                 {topic}
               </span>
             ))}
           </div>
        </div>
      </div>
    </div>

    {/* Column 3: Action Plan */}
    <div className="p-5">
      <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">Next Steps</h5>
      <ul className="space-y-2">
        {analysis.actionItems.length > 0 ? (
          analysis.actionItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
              <div className="min-w-[1.25rem] h-5 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded text-xs font-bold mt-0.5">
                {i + 1}
              </div>
              <span>{item}</span>
            </li>
          ))
        ) : (
          <li className="text-sm text-slate-400 italic">No specific actions detected.</li>
        )}
      </ul>
    </div>
  </div>
);

const TranscriptTab: React.FC<{ transcript: TranscriptEntry[] }> = ({ transcript }) => {
  if (!transcript || transcript.length === 0) {
    return <div className="p-10 text-center text-slate-400">No transcript available.</div>;
  }

  return (
    <div className="p-5 max-h-[500px] overflow-y-auto bg-slate-50">
      <div className="space-y-4 max-w-3xl mx-auto">
        {transcript.map((entry, idx) => (
          <div key={idx} className={`flex gap-3 ${entry.speaker === 'Customer' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${
              entry.speaker === 'Customer' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'
            }`}>
              {entry.speaker === 'Customer' ? 'C' : 'A'}
            </div>
            <div className={`p-3 rounded-2xl max-w-[80%] text-sm ${
              entry.speaker === 'Customer' 
                ? 'bg-indigo-600 text-white rounded-tr-sm' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm'
            }`}>
              <p>{entry.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ComplianceTab: React.FC<{ analysis: CallAnalysis }> = ({ analysis }) => {
  const { compliance } = analysis;
  
  const Item = ({ label, passed, critical = false }: { label: string, passed: boolean, critical?: boolean }) => (
    <div className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-lg shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${passed ? 'bg-green-50 text-green-600' : critical ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
          {passed ? <CheckCircle2 className="w-5 h-5" /> : critical ? <AlertTriangle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
        </div>
        <div>
          <h6 className="text-sm font-semibold text-slate-900">{label}</h6>
          <p className="text-xs text-slate-500">
            {passed ? 'Verified in conversation' : critical ? 'Critical failure detected' : 'Not detected in transcript'}
          </p>
        </div>
      </div>
      <div className={`text-xs font-bold px-3 py-1 rounded-full ${passed ? 'bg-green-100 text-green-700' : critical ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>
        {passed ? 'PASS' : 'FAIL'}
      </div>
    </div>
  );

  return (
    <div className="p-5 bg-slate-50">
      <div className="max-w-2xl mx-auto space-y-3">
        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" /> Compliance & Safety Check
        </h4>
        
        <Item label="Recording Consent Statement" passed={compliance.recordingConsent} />
        <Item label="Customer Identity Authentication" passed={compliance.authentication} />
        
        {/* For negative checks (Profanity/Threats), 'passed' means FALSE (not detected) */}
        <Item 
          label="No Profanity / Abusive Language" 
          passed={!compliance.profanity} 
          critical={compliance.profanity}
        />
         <Item 
          label="No Security / Legal Threats" 
          passed={!compliance.threats} 
          critical={compliance.threats}
        />
      </div>
    </div>
  );
};

// --- Main Component ---

export const CallCard: React.FC<CallCardProps> = ({ analysis }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'insights' | 'transcript' | 'compliance'>('insights');

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Card Header */}
      <div 
        className={`p-5 cursor-pointer transition-colors ${isExpanded ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-3">
          
          {/* Identity Section */}
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl ${analysis.satisfactionScore >= 7 ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900">{analysis.customerName}</h4>
                <span className="text-slate-400 text-xs font-normal">spoke with</span>
                <span className="text-slate-700 text-xs font-medium bg-slate-100 px-2 py-0.5 rounded-full">{analysis.agentName || 'Agent'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                 <Mic className="w-3 h-3" />
                 <span className="truncate max-w-[200px]">{analysis.fileName}</span>
              </div>
            </div>
          </div>

          {/* KPI Section */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <ChurnBadge risk={analysis.churnRisk} />
            <StatusBadge status={analysis.resolutionStatus} />
            <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg border ${
              analysis.satisfactionScore >= 8 ? 'bg-green-50 border-green-200 text-green-700' : 
              analysis.satisfactionScore >= 5 ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 
              'bg-red-50 border-red-200 text-red-700'
            }`}>
              <span className="text-lg font-bold leading-none">{analysis.satisfactionScore}</span>
              <span className="text-[10px] uppercase font-bold opacity-70">CSAT</span>
            </div>
          </div>
        </div>
        
        {/* Quick Summary & Tags */}
        <div className="pl-0 md:pl-[58px]">
          <p className="text-slate-600 text-sm mb-3 line-clamp-2">{analysis.summary}</p>
          <div className="flex flex-wrap gap-2">
            {analysis.tags.slice(0, 4).map((tag, i) => (
              <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                <Tag className="w-3 h-3 mr-1 opacity-50" />
                {tag}
              </span>
            ))}
            {analysis.tags.length > 4 && (
              <span className="text-xs text-slate-400 flex items-center">+{analysis.tags.length - 4} more</span>
            )}
          </div>
        </div>

        <div className="flex justify-center mt-3 text-slate-400">
           {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </div>

      {/* Expanded Details with Tabs */}
      {isExpanded && (
        <div className="border-t border-slate-200 bg-white">
          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 px-5">
            <button
              onClick={() => setActiveTab('insights')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'insights' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <BarChart2 className="w-4 h-4" /> Insights
            </button>
            <button
              onClick={() => setActiveTab('transcript')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'transcript' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <MessageCircle className="w-4 h-4" /> Transcript
            </button>
            <button
              onClick={() => setActiveTab('compliance')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'compliance' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Compliance
            </button>
          </div>

          {/* Tab Content */}
          <div className="min-h-[300px]">
            {activeTab === 'insights' && <AnalysisTab analysis={analysis} />}
            {activeTab === 'transcript' && <TranscriptTab transcript={analysis.transcript} />}
            {activeTab === 'compliance' && <ComplianceTab analysis={analysis} />}
          </div>
        </div>
      )}
    </div>
  );
};
