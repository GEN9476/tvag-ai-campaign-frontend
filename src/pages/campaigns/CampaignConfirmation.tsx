import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Building, FileText, Target, Calendar, Mail, Users, Loader2, Calculator } from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { Client } from '../../types/client';
import type { ScriptGenerationResponse, EmailAccount, CampaignData } from '../../types/campaign';
import type { ICP } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';

const CampaignConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [campaignData, setCampaignData] = useState<CampaignData | null>(null);
  const [realCampaignId, setRealCampaignId] = useState<string | undefined>(undefined);
  const [client, setClient] = useState<Client | null>(null);
  const [icp, setICP] = useState<ICP | null>(null);
  const [generatedScript, setGeneratedScript] = useState<ScriptGenerationResponse | null>(null);
  const [selectedEmailAccounts, setSelectedEmailAccounts] = useState<EmailAccount[]>([]);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (location.state?.campaignData) {
      setCampaignData(location.state.campaignData);
      setRealCampaignId(location.state.campaignId);
      setClient(location.state.client);
      setICP(location.state.icp);
      setGeneratedScript(location.state.generatedScript);
      setSelectedEmailAccounts(location.state.selectedEmailAccounts || []);
    } else {
      navigate('/campaigns/new');
    }
  }, [location.state, navigate]);

  const handleFinalizeCampaign = async () => {
    if (!realCampaignId || !generatedScript) return;

    try {
      setUpdating(true);
      setError(null);

      // Update campaign with final details (email accounts, scripts, etc.)
      const updateData = {
        status: 'active', // Change from draft to active
        // Add any additional fields needed for finalization
      };

      await campaignService.updateCampaign(realCampaignId, updateData);
      
      navigate('/campaigns');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to finalize campaign');
      console.error('Error finalizing campaign:', err);
    } finally {
      setUpdating(false);
    }
  };

  if (!campaignData || !client || !icp || !generatedScript) {
    return <LoadingSpinner label="Loading campaign data..." />;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/campaigns/new/script')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Confirm Campaign</h1>
          <p className="text-gray-600 mt-1">Review and create your campaign</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white shadow-sm rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Campaign Overview</h2>
          
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900">{campaignData.name}</h3>
                <p className="text-sm text-gray-600">Campaign ID: {realCampaignId}</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{client.company}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">ICP #{icp.id}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{campaignData.campaignGoal}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {new Date(campaignData.startDate).toLocaleDateString()} - {new Date(campaignData.endDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Marketing Channels</h4>
              <div className="flex flex-wrap gap-2">
                {campaignData.channels.map(channelId => (
                  <span
                    key={channelId}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    <Mail className="w-3 h-3" />
                    {channelId === 'email' ? 'Email' : channelId}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white shadow-sm rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">ICP Details</h2>
          
          <div className="space-y-3">
            <div>
              <h3 className="font-medium text-gray-900">ICP #{icp.id}</h3>
              <p className="text-sm text-gray-600 mt-1">{icp.description}</p>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-gray-600">
              {/* <div className="flex items-center gap-1">
                <Building className="w-4 h-4" />
                Industry: {icp.industry || 'Not specified'}
              </div> */}
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                Status: {icp.status}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white shadow-sm rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Account Details</h2>
          
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-5 h-5 text-blue-600" />
                <h3 className="font-medium text-blue-900">Sending Volume</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold text-blue-900">
                    {selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0)}
                  </div>
                  <div className="text-sm text-blue-700">emails per day</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-900">
                    {selectedEmailAccounts.length}
                  </div>
                  <div className="text-sm text-blue-700">email accounts</div>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Selected Email Accounts</h3>
              <div className="space-y-2">
                {selectedEmailAccounts.map((account) => (
                  <div key={account.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <div>
                        <div className="font-medium text-gray-900">{account.email}</div>
                        <div className="text-sm text-gray-600">
                          {account.provider} • {account.dailyLimit} emails/day
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      <CheckCircle className="w-3 h-3" />
                      Available
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Generated Email Script</h2>
            <div className="text-sm text-green-600 font-medium">
              {generatedScript.confidence}% confidence
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject Line</label>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-900 font-medium">{generatedScript.script.subject}</p>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Content</label>
              <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-700">
                  {generatedScript.script.content}
                </pre>
              </div>
            </div>
            
            {generatedScript.suggestions && generatedScript.suggestions.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">AI Suggestions</label>
                <ul className="space-y-1">
                  {generatedScript.suggestions.slice(0, 3).map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={() => navigate('/campaigns/new/script')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back to Script
          </button>
          <button
            onClick={handleFinalizeCampaign}
            disabled={updating}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {updating && <Loader2 className="w-4 h-4 animate-spin" />}
            <CheckCircle className="w-4 h-4" />
            {updating ? 'Finalizing Campaign...' : 'Activate Campaign'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampaignConfirmation;
