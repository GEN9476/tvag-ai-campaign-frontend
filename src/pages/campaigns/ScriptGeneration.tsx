import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Bot, FileText, Building, Target, Calendar, Loader2, Sparkles, Edit3, Save, X, Mail, Users, ToggleLeft, ToggleRight } from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import { clientService } from '../../api/clientService';
import { icpService } from '../../api/icpService';
import type { Client } from '../../types/client';
import type { ScriptGenerationResponse, EmailAccount, CampaignData, BatchScriptGenerationResponse } from '../../types/campaign';
import type { ICP } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';

const ScriptGeneration = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [campaignData, setCampaignData] = useState<CampaignData | null>(null);
  const [realCampaignId, setRealCampaignId] = useState<string | undefined>(undefined);
  const [client, setClient] = useState<Client | null>(null);
  const [icp, setICP] = useState<ICP | null>(null);
  const [availableICPs, setAvailableICPs] = useState<ICP[]>([]);
  const [selectedICPs, setSelectedICPs] = useState<string[]>([]);
  const [selectedEmailAccounts, setSelectedEmailAccounts] = useState<EmailAccount[]>([]);
  const [generatedScript, setGeneratedScript] = useState<ScriptGenerationResponse | null>(null);
  const [batchResults, setBatchResults] = useState<BatchScriptGenerationResponse | null>(null);
  const [batchMode, setBatchMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [editingSubject, setEditingSubject] = useState(false);
  const [editingContent, setEditingContent] = useState(false);
  const [editedSubject, setEditedSubject] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (location.state?.campaignData) {
      setCampaignData(location.state.campaignData);
      setRealCampaignId(location.state.campaignId);
      setSelectedEmailAccounts(location.state.selectedEmailAccounts || []);
      fetchRelatedData(location.state.campaignData);
    } else {
      navigate('/campaigns/new');
    }
  }, [location.state, navigate]);

  const fetchRelatedData = async (data: CampaignData) => {
    try {
      setLoading(true);
      const [clientData, icpData, availableICPsData] = await Promise.all([
        clientService.getClient(data.clientId),
        icpService.getICP(data.icpId),
        icpService.getICPsByClient(data.clientId)
      ]);
      
      setClient(clientData);
      setICP(icpData);
      setAvailableICPs(availableICPsData);
      setSelectedICPs([data.icpId]);
    } catch (err: any) {
      setError('Failed to fetch campaign data');
      console.error('Error fetching campaign data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!campaignData || !client) return;

    try {
      setGenerating(true);
      setError(null);

      if (batchMode) {
        if (selectedICPs.length === 0) {
          setError('Please select at least one ICP for batch generation');
          return;
        }

        const batchRequests = selectedICPs.map(icpId => {
          const icpData = availableICPs.find(icp => icp.id === icpId);
          if (!icpData) throw new Error(`ICP ${icpId} not found`);
          
          return {
            icpId: icpId,
            clientId: campaignData.clientId,
            campaignGoal: campaignData.campaignGoal,
            clientContext: {
              company: client.company,
              industry: client.industry,
              primaryOffer: client.primaryOffer,
              targetMarket: client.targetMarket,
              website: client.website,
              additionalContext: client.additionalContext
            },
            icpContext: {
              description: icpData.description,
              adjustedDescription: icpData.adjustedDescription,
              status: icpData.status,
              version: icpData.version
            },
            emailAccounts: {
              selectedAccounts: selectedEmailAccounts,
              totalDailyVolume: selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0),
              emailsPerICP: Math.floor(selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0) / selectedICPs.length)
            },
            campaignContext: {
              name: campaignData.name,
              startDate: campaignData.startDate,
              endDate: campaignData.endDate,
              channels: campaignData.channels
            }
          };
        });

        const batchResponse = await campaignService.generateScriptsBatch(batchRequests);
        setBatchResults(batchResponse);
      } else {
        if (!icp) {
          setError('ICP not found');
          return;
        }

        const scriptData = await campaignService.generateScript({
          campaignId: realCampaignId || '0',
          icpId: campaignData.icpId,
          clientId: campaignData.clientId,
          campaignGoal: campaignData.campaignGoal,
          clientContext: {
            company: client.company,
            industry: client.industry,
            primaryOffer: client.primaryOffer,
            targetMarket: client.targetMarket,
            website: client.website,
            additionalContext: client.additionalContext
          },
          icpContext: {
            description: icp.description,
            adjustedDescription: icp.adjustedDescription,
            status: icp.status,
            version: icp.version
          },
          emailAccounts: {
            selectedAccounts: selectedEmailAccounts,
            totalDailyVolume: selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0),
            emailsPerICP: Math.floor(selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0) / 1)
          },
          campaignContext: {
            name: campaignData.name,
            startDate: campaignData.startDate,
            endDate: campaignData.endDate,
            channels: campaignData.channels
          }
        });

        setGeneratedScript(scriptData);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to generate scripts');
      console.error('Error generating scripts:', err);
    } finally {
      setGenerating(false);
    }
  };

  const toggleBatchMode = () => {
    setBatchMode(!batchMode);
    setGeneratedScript(null);
    setBatchResults(null);
  };

  const handleICPSelection = (icpId: string) => {
    setSelectedICPs(prev => 
      prev.includes(icpId) 
        ? prev.filter(id => id !== icpId)
        : [...prev, icpId]
    );
  };

  const selectAllICPs = () => {
    setSelectedICPs(availableICPs.map(icp => icp.id));
  };

  const deselectAllICPs = () => {
    setSelectedICPs([]);
  };

  const handleContinue = () => {
    if (!campaignData) return;
    
    if (batchMode && batchResults) {
      navigate('/campaigns/new/confirm', {
        state: {
          campaignData,
          campaignId: realCampaignId,
          client,
          icp: null, 
          generatedScript: null,
          batchResults,
          selectedEmailAccounts,
          batchMode: true
        }
      });
    } else if (!batchMode && generatedScript) {
      navigate('/campaigns/new/confirm', {
        state: {
          campaignData,
          campaignId: realCampaignId,
          client,
          icp,
          generatedScript,
          selectedEmailAccounts,
          batchMode: false
        }
      });
    }
  };

  const handleEditSubject = () => {
    if (!generatedScript) return;
    setEditedSubject(generatedScript.script.subject);
    setEditingSubject(true);
  };

  const handleEditContent = () => {
    if (!generatedScript) return;
    setEditedContent(generatedScript.script.content);
    setEditingContent(true);
  };

  const handleSaveSubject = () => {
    if (!generatedScript) return;
    setGeneratedScript({
      ...generatedScript,
      script: {
        ...generatedScript.script,
        subject: editedSubject
      }
    });
    setEditingSubject(false);
  };

  const handleSaveContent = () => {
    if (!generatedScript) return;
    setGeneratedScript({
      ...generatedScript,
      script: {
        ...generatedScript.script,
        content: editedContent
      }
    });
    setEditingContent(false);
  };

  const handleCancelEdit = () => {
    setEditingSubject(false);
    setEditingContent(false);
    setEditedSubject('');
    setEditedContent('');
  };

  if (loading) {
    return <LoadingSpinner label="Loading campaign data..." />;
  }

  if (!campaignData || !client || !icp) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Campaign Data Not Found</h2>
        <p className="text-gray-600 mb-4">Unable to load campaign information.</p>
        <button
          onClick={() => navigate('/campaigns/new')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Back to Campaign Creation
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/campaigns/new/accounts')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Generate Email Script</h1>
          <p className="text-gray-600 mt-1">{campaignData.name}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {batchMode ? (
                <ToggleRight className="w-6 h-6 text-blue-600" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-gray-400" />
              )}
              <span className="font-medium text-gray-900">Batch Mode</span>
            </div>
            <span className="text-sm text-gray-600">
              {batchMode ? 'Generate scripts for multiple ICPs' : 'Generate script for single ICP'}
            </span>
          </div>
          <button
            onClick={toggleBatchMode}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              batchMode 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {batchMode ? 'Disable Batch' : 'Enable Batch'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Campaign Summary</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900">{campaignData.name}</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{client.name}</span>
                </div>
                
                {batchMode ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {selectedICPs.length} ICP{selectedICPs.length !== 1 ? 's' : ''} selected
                      </span>
                    </div>
                    {selectedICPs.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-sm font-medium text-gray-900 mb-2">Selected ICPs:</div>
                        <div className="space-y-1">
                          {selectedICPs.map(icpId => {
                            const icpData = availableICPs.find(icp => icp.id === icpId);
                            return (
                              <div key={icpId} className="text-xs text-gray-600">
                                ICP #{icpId} - {icpData?.description?.substring(0, 30)}...
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">ICP #{icp.id}</span>
                  </div>
                )}
                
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
                
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {selectedEmailAccounts.length} email accounts selected
                  </span>
                </div>
                
                {selectedEmailAccounts.length > 0 && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-sm font-medium text-blue-900 mb-1">Daily Volume</div>
                    <div className="text-lg font-bold text-blue-900">
                      {selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0)} emails/day
                    </div>
                    <div className="text-xs text-blue-700">
                      {Math.floor(selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0) / (batchMode ? Math.max(selectedICPs.length, 1) : 1))} emails per ICP
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Script Generation</h2>
            {batchMode && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-md font-medium text-gray-900">Select ICPs for Batch Generation</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={selectAllICPs}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Select All
                    </button>
                    <button
                      onClick={deselectAllICPs}
                      className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>
                
                <div className="grid gap-3 max-h-60 overflow-y-auto">
                  {availableICPs.map((icpItem) => (
                    <div
                      key={icpItem.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedICPs.includes(icpItem.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleICPSelection(icpItem.id)}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={selectedICPs.includes(icpItem.id)}
                          onChange={() => handleICPSelection(icpItem.id)}
                          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-gray-900">ICP #{icpItem.id}</span>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              icpItem.status === 'approved' ? 'bg-green-100 text-green-800' :
                              icpItem.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {icpItem.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {icpItem.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {selectedICPs.length === 0 && (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    Please select at least one ICP to generate scripts
                  </div>
                )}
              </div>
            )}
            
            {!generatedScript && !batchResults ? (
              <div className="text-center py-12">
                <Bot className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {batchMode ? 'Generate Cold Email Scripts' : 'Generate Cold Email Script'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {batchMode 
                    ? `AI will create personalized cold email scripts for ${selectedICPs.length} selected ICPs based on your campaign goals.`
                    : 'AI will create a personalized cold email script based on your ICP and campaign goals.'
                  }
                </p>
                
                <button
                  onClick={handleGenerateScript}
                  disabled={generating || (batchMode && selectedICPs.length === 0)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 mx-auto transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generating && <Loader2 className="w-5 h-5 animate-spin" />}
                  <Sparkles className="w-5 h-5" />
                  {generating 
                    ? (batchMode ? 'Generating Scripts...' : 'Generating Script...')
                    : (batchMode ? `Generate ${selectedICPs.length} Scripts` : 'Generate Script')
                  }
                </button>
              </div>
            ) : batchResults ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Generated Scripts ({batchResults.totalGenerated})</h3>
                  <div className="text-sm text-green-600 font-medium">
                    Batch completed successfully
                  </div>
                </div>
                
                <div className="space-y-4">
                  {batchResults.scripts.map((scriptResult, index) => {
                    const icpData = availableICPs.find(icp => icp.id === selectedICPs[index]);
                    return (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">
                            ICP #{icpData?.id} - {icpData?.description?.substring(0, 40)}...
                          </h4>
                          <div className="text-sm text-green-600 font-medium">
                            {scriptResult.confidence}% confidence
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject Line</label>
                            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-900">
                              {scriptResult.script.subject}
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Content</label>
                            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-900 whitespace-pre-wrap">
                              {scriptResult.script.content}
                            </div>
                          </div>
                          
                          {scriptResult.suggestions && scriptResult.suggestions.length > 0 && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Suggestions</label>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {scriptResult.suggestions.map((suggestion, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-blue-500 mt-1">•</span>
                                    <span>{suggestion}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Generated Script</h3>
                  <div className="text-sm text-green-600 font-medium">
                    {generatedScript?.confidence || 0}% confidence
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Subject Line</label>
                      <button
                        onClick={handleEditSubject}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit
                      </button>
                    </div>
                    
                    {editingSubject ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editedSubject}
                          onChange={(e) => setEditedSubject(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter subject line"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveSubject}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 flex items-center gap-1"
                          >
                            <Save className="w-3 h-3" />
                            Save
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 flex items-center gap-1"
                          >
                            <X className="w-3 h-3" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900 font-medium">{generatedScript?.script?.subject || ''}</p>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Email Content</label>
                      <button
                        onClick={handleEditContent}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit
                      </button>
                    </div>
                    
                    {editingContent ? (
                      <div className="space-y-2">
                        <textarea
                          value={editedContent}
                          onChange={(e) => setEditedContent(e.target.value)}
                          rows={12}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter email content"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveContent}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 flex items-center gap-1"
                          >
                            <Save className="w-3 h-3" />
                            Save
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 flex items-center gap-1"
                          >
                            <X className="w-3 h-3" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-sm text-gray-700">
                          {generatedScript?.script?.content || ''}
                        </pre>
                      </div>
                    )}
                  </div>
                  
                  {generatedScript?.suggestions && generatedScript.suggestions.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">AI Suggestions</label>
                      <ul className="space-y-2">
                        {generatedScript.suggestions.map((suggestion, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={handleGenerateScript}
                    disabled={generating}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    {batchMode ? 'Regenerate Scripts' : 'Regenerate Script'}
                  </button>
                  <button
                    onClick={handleContinue}
                    disabled={batchMode ? !batchResults : !generatedScript}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue to Confirmation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScriptGeneration;
