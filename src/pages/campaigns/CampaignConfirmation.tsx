import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Building, FileText, Target, Calendar, Mail, Users, Loader2, Calculator, AlertCircle, Database, Rocket, Upload, X } from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { Client } from '../../types/client';
import type { ScriptGenerationResponse, EmailAccount, CampaignData, CampaignReviewResponse, DataGapAnalysis, DataRequirementsResponse, LeadUploadResponse } from '../../types/campaign';
import type { ICP } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';
import LeadUpload from '../../components/LeadUpload';

const CampaignConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [campaignData, setCampaignData] = useState<CampaignData | null>(null);
  const [realCampaignId, setRealCampaignId] = useState<string | undefined>(undefined);
  const [client, setClient] = useState<Client | null>(null);
  const [icp, setICP] = useState<ICP | null>(null);
  const [generatedScript, setGeneratedScript] = useState<ScriptGenerationResponse | null>(null);
  const [selectedEmailAccounts, setSelectedEmailAccounts] = useState<EmailAccount[]>([]);
  
  const [campaignReview, setCampaignReview] = useState<CampaignReviewResponse | null>(null);
  const [dataGapAnalysis, setDataGapAnalysis] = useState<DataGapAnalysis | null>(null);
  const [dataRequirements, setDataRequirements] = useState<DataRequirementsResponse | null>(null);
  const [showLeadUpload, setShowLeadUpload] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [calculatingNeeds, setCalculatingNeeds] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (location.state?.campaignData) {
      setCampaignData(location.state.campaignData);
      setRealCampaignId(location.state.campaignId);
      setClient(location.state.client);
      setICP(location.state.icp);
      setGeneratedScript(location.state.generatedScript);
      setSelectedEmailAccounts(location.state.selectedEmailAccounts || []);
      
      
      if (location.state.campaignId) {
        loadCampaignReview(location.state.campaignId);
      }
    } else {
      navigate('/campaigns/new');
    }
  }, [location.state, navigate]);

  const loadCampaignReview = async (campaignId: string) => {
    try {
      setLoading(true);
      setError(null);
      const review = await campaignService.getCampaignReview(campaignId);
      setCampaignReview(review);
      
      
      if (review.dataNeeds) {
        try {
          const requirements = await campaignService.getDataRequirements(campaignId);
          setDataRequirements(requirements);
        } catch (err) {
      
          console.log('Data requirements not available yet');
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load campaign review');
      console.error('Error loading campaign review:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateDataNeeds = async () => {
    if (!realCampaignId || !campaignData) return;

    try {
      setCalculatingNeeds(true);
      setError(null);
      
      const totalDailyVolume = selectedEmailAccounts.reduce((sum, acc) => sum + acc.dailyLimit, 0);
      
      await campaignService.calculateDataNeeds(realCampaignId, {
        dailySendLimit: totalDailyVolume,
        totalCampaignGoal: 1000, 
      });
      
      await loadCampaignReview(realCampaignId);
      
      if (icp) {
        await handleAnalyzeDataGap();
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to calculate data needs');
      console.error('Error calculating data needs:', err);
    } finally {
      setCalculatingNeeds(false);
    }
  };

  const handleAnalyzeDataGap = async () => {
    if (!realCampaignId || !icp) return;

    try {
      setError(null);
      
      const gapAnalysis = await campaignService.analyzeDataGap(realCampaignId, icp.id);
      setDataGapAnalysis(gapAnalysis);
      
      
      const requirements = await campaignService.getDataRequirements(realCampaignId);
      setDataRequirements(requirements);
      
      await loadCampaignReview(realCampaignId);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to analyze data gap');
      console.error('Error analyzing data gap:', err);
    }
  };

  const handleLaunchCampaign = async () => {
    if (!realCampaignId) return;

    try {
      setLaunching(true);
      setError(null);

      const result = await campaignService.launchCampaign(realCampaignId);
  
      navigate(`/campaigns/${realCampaignId}`, {
        state: { message: result.message }
      });
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'Failed to launch campaign';
      setError(errorMessage);
      console.error('Error launching campaign:', err);
    } finally {
      setLaunching(false);
    }
  };

  const handleLeadUploadComplete = async (response: LeadUploadResponse) => {
    // Reload campaign review to update data availability
    if (realCampaignId) {
      await loadCampaignReview(realCampaignId);
      if (icp) {
        await handleAnalyzeDataGap();
      }
    }
  };

  if (loading && !campaignData) {
    return <LoadingSpinner label="Loading campaign data..." />;
  }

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
                  <span className="text-sm text-gray-600">
                    {campaignReview?.client?.company || client.company}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    ICP #{campaignReview?.icp?.id || icp.id}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {campaignReview?.campaign?.goal || campaignData.campaignGoal}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {campaignReview?.campaign?.startDate && campaignReview?.campaign?.endDate
                      ? `${new Date(campaignReview.campaign.startDate).toLocaleDateString()} - ${new Date(campaignReview.campaign.endDate).toLocaleDateString()}`
                      : `${new Date(campaignData.startDate).toLocaleDateString()} - ${new Date(campaignData.endDate).toLocaleDateString()}`
                    }
                  </span>
                </div>
                
                {campaignReview && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${
                      campaignReview.campaign.status === 'draft' ? 'text-blue-400' :
                      campaignReview.campaign.status === 'active' ? 'text-green-400' :
                      'text-gray-400'
                    }`} />
                    <span className="text-sm text-gray-600 capitalize">
                      Status: {campaignReview.campaign.status}
                    </span>
                  </div>
                )}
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
            <h2 className="text-lg font-semibold text-gray-900">Email Scripts</h2>
            {campaignReview && (
              <div className="text-sm text-gray-600">
                {campaignReview.emailScripts.total} script{campaignReview.emailScripts.total !== 1 ? 's' : ''} generated
              </div>
            )}
          </div>
          
          <div className="space-y-4">
            
            {campaignReview && campaignReview.emailScripts.scripts.length > 0 ? (
              campaignReview.emailScripts.scripts.map((script, index) => (
                <div key={script.id || index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-medium text-gray-700">Script #{index + 1}</div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      script.status === 'approved' ? 'bg-green-100 text-green-800' :
                      script.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {script.status}
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject Line</label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900 font-medium">{script.subject}</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Content</label>
                      <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-sm text-gray-700">
                          {script.content}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : generatedScript ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-sm text-green-600 font-medium">
                    {generatedScript.confidence}% confidence
                  </div>
                </div>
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
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No email scripts available
              </div>
            )}
          </div>
        </div>
        {campaignReview && campaignReview.leads.assigned > 0 && (
          <div className="bg-white shadow-sm rounded-lg p-6">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">Assigned Leads</h2>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {campaignReview.leads.assigned.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600 mt-1">Leads currently assigned to this campaign</div>
          </div>
        )}

        
        {campaignReview && (
          <>
            {!campaignReview.dataNeeds ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-medium text-yellow-900 mb-2">Calculate Data Needs</h3>
                    <p className="text-sm text-yellow-700 mb-4">
                      Before launching, we need to calculate the data requirements for your campaign.
                    </p>
                    <button
                      onClick={handleCalculateDataNeeds}
                      disabled={calculatingNeeds}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                    >
                      {calculatingNeeds && <Loader2 className="w-4 h-4 animate-spin" />}
                      {calculatingNeeds ? 'Calculating...' : 'Calculate Data Needs'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white shadow-sm rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Data Requirements</h2>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Data Need Statement:</p>
                    <p className="text-gray-900 font-medium">{campaignReview.dataNeeds.statement}</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Required Count</div>
                      <div className="text-xl font-bold text-gray-900">
                        {campaignReview.dataNeeds.requiredCount.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Daily Send Limit</div>
                      <div className="text-xl font-bold text-blue-600">
                        {campaignReview.dataNeeds.resourceConstraints.dailySendLimit.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Campaign Goal</div>
                      <div className="text-xl font-bold text-purple-600">
                        {campaignReview.dataNeeds.resourceConstraints.totalCampaignGoal.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Duration (Days)</div>
                      <div className="text-xl font-bold text-green-600">
                        {campaignReview.dataNeeds.resourceConstraints.duration}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {campaignReview.dataAvailability && (
              <div className="bg-white shadow-sm rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Database className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Data Availability</h2>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-900">
                      {campaignReview.dataAvailability.totalRequired.toLocaleString()}
                    </div>
                    <div className="text-sm text-blue-700">Total Required</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-900">
                      {campaignReview.dataAvailability.availableFromInternal.toLocaleString()}
                    </div>
                    <div className="text-sm text-green-700">Internal DB</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-purple-900">
                      {campaignReview.dataAvailability.availableFromSmartLead.toLocaleString()}
                    </div>
                    <div className="text-sm text-purple-700">SmartLead</div>
                  </div>
                  <div className={`rounded-lg p-4 ${campaignReview.dataAvailability.stillNeeded > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
                    <div className={`text-2xl font-bold ${campaignReview.dataAvailability.stillNeeded > 0 ? 'text-red-900' : 'text-gray-900'}`}>
                      {campaignReview.dataAvailability.stillNeeded.toLocaleString()}
                    </div>
                    <div className={`text-sm ${campaignReview.dataAvailability.stillNeeded > 0 ? 'text-red-700' : 'text-gray-700'}`}>
                      Still Needed
                    </div>
                  </div>
                </div>

                {campaignReview.dataAvailability.isFullyFunded ? (
                  <div className="flex items-center gap-2 text-green-600 bg-green-50 rounded-lg p-3">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">Data requirements fully met!</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-yellow-600 bg-yellow-50 rounded-lg p-3">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">
                        Additional data needed: {campaignReview.dataAvailability.stillNeeded.toLocaleString()} leads
                      </span>
                    </div>
                    {!showLeadUpload ? (
                      <button
                        type="button"
                        onClick={() => setShowLeadUpload(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        Upload Leads (CSV or S3)
                      </button>
                    ) : (
                      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-medium text-gray-900">Upload Leads</h3>
                          <button
                            type="button"
                            onClick={() => setShowLeadUpload(false)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        {client && (
                          <LeadUpload
                            clientId={campaignData?.clientId || client.id}
                            agencyId={client.agencyId}
                            onUploadComplete={handleLeadUploadComplete}
                            onError={(err) => setError(err)}
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {dataRequirements && dataRequirements.requirements.length > 0 && (
                  <div className="mt-4 space-y-3">
                    <h3 className="font-medium text-gray-900">Requirements by ICP</h3>
                    {dataRequirements.requirements.map((req, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4">
                        <div className="text-sm text-gray-700 mb-2">{req.dataNeedStatement}</div>
                        <div className="grid grid-cols-4 gap-2 text-xs">
                          <div>
                            <span className="text-gray-600">Required:</span>{' '}
                            <span className="font-medium">{req.requiredCount.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Internal:</span>{' '}
                            <span className="font-medium">{req.availableFromInternal.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">SmartLead:</span>{' '}
                            <span className="font-medium">{req.availableFromSmartLead.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Still Need:</span>{' '}
                            <span className={`font-medium ${req.stillNeeded > 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {req.stillNeeded.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {dataGapAnalysis && (
              <div className="bg-white shadow-sm rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Gap Analysis</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Required</div>
                      <div className="text-xl font-bold text-gray-900">{dataGapAnalysis.requiredCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Available</div>
                      <div className="text-xl font-bold text-green-600">{dataGapAnalysis.availableCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Gap</div>
                      <div className={`text-xl font-bold ${dataGapAnalysis.gap > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {dataGapAnalysis.gap > 0 ? '+' : ''}{dataGapAnalysis.gap.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Gap %</div>
                      <div className={`text-xl font-bold ${dataGapAnalysis.gapPercentage > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {dataGapAnalysis.gapPercentage > 0 ? '+' : ''}{dataGapAnalysis.gapPercentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 mt-4">
                    <p className="font-medium mb-1">Data Need Statement:</p>
                    <p>{dataGapAnalysis.dataNeedStatement}</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex justify-end gap-4">
          <button
            onClick={() => navigate('/campaigns/new/script')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back to Script
          </button>
          {campaignReview?.canLaunch ? (
            <button
              onClick={handleLaunchCampaign}
              disabled={launching}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {launching && <Loader2 className="w-4 h-4 animate-spin" />}
              <Rocket className="w-4 h-4" />
              {launching ? 'Launching Campaign...' : 'Launch Campaign'}
            </button>
          ) : (
            <div className="flex flex-col items-end gap-2">
              <button
                disabled
                className="px-6 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                Cannot Launch
              </button>
              {campaignReview && (
                <div className="text-xs text-gray-500 text-right">
                  {!campaignReview.dataNeeds && '• Data needs not calculated'}
                  {campaignReview.dataNeeds && !campaignReview.dataAvailability?.isFullyFunded && '• Data requirements not fully met'}
                  {campaignReview.emailScripts.total === 0 && '• No email scripts generated'}
                  {campaignReview.campaign.status !== 'draft' && `• Campaign status is ${campaignReview.campaign.status}`}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignConfirmation;
