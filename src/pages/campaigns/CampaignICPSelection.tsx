import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Users, Building, FileText, Loader2 } from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { CampaignICPSelection, Campaign } from '../../types/campaign';
import LoadingSpinner from '../../components/LoadingSpineer';

const CampaignICPSelection = () => {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [availableICPs, setAvailableICPs] = useState<CampaignICPSelection[]>([]);
  const [selectedICPs, setSelectedICPs] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (campaignId) {
      fetchCampaignData();
    }
  }, [campaignId]);

  const fetchCampaignData = async () => {
    try {
      setLoading(true);
      const campaignData = await campaignService.getCampaign(parseInt(campaignId!));
      setCampaign(campaignData);
      const icps = await campaignService.getAvailableICPs(campaignData.clientId);
      setAvailableICPs(icps);
      
      if (campaignData.selectedICPs) {
        setSelectedICPs(campaignData.selectedICPs);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch campaign data');
      console.error('Error fetching campaign data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleICPSelection = (icpId: number) => {
    setSelectedICPs(prev => 
      prev.includes(icpId) 
        ? prev.filter(id => id !== icpId)
        : [...prev, icpId]
    );
  };

  const handleSelectAll = () => {
    if (selectedICPs.length === availableICPs.length) {
      setSelectedICPs([]);
    } else {
      setSelectedICPs(availableICPs.map(icp => icp.icpId));
    }
  };

  const handleContinue = async () => {
    if (selectedICPs.length === 0) {
      setError('Please select at least one ICP for your campaign');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await campaignService.selectCampaignICPs(parseInt(campaignId!), selectedICPs);
      
      navigate(`/campaigns/${campaignId}/select-accounts`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save ICP selection');
      console.error('Error saving ICP selection:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading campaign data..." />;
  }

  if (!campaign) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Campaign Not Found</h2>
        <p className="text-gray-600 mb-4">The campaign you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/campaigns')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Back to Campaigns
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/campaigns')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Select ICPs for Campaign</h1>
          <p className="text-gray-600 mt-1">{campaign.name}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Campaign Summary</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900">{campaign.name}</h3>
                <p className="text-sm text-gray-600">Campaign ID: {campaign.id}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {selectedICPs.length} of {availableICPs.length} ICPs selected
                </span>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={handleSelectAll}
                  className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {selectedICPs.length === availableICPs.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Available ICPs</h2>
            <p className="text-gray-600 mb-6">Select the ICPs you want to include in this campaign.</p>
            
            {availableICPs.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No ICPs Available</h3>
                <p className="text-gray-600 mb-6">This client doesn't have any ICPs created yet.</p>
                <button
                  onClick={() => navigate(`/clients/${campaign.clientId}/icps/generate`)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Create ICPs First
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {availableICPs.map((icp) => (
                  <div
                    key={icp.icpId}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      selectedICPs.includes(icp.icpId)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleICPSelection(icp.icpId)}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${
                        selectedICPs.includes(icp.icpId) ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <FileText className="w-5 h-5 text-gray-600" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-medium text-gray-900">{icp.icpTitle}</h3>
                          {selectedICPs.includes(icp.icpId) && (
                            <CheckCircle className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                          <div className="flex items-center gap-1">
                            <Building className="w-4 h-4" />
                            {icp.industry}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            ICP #{icp.icpId}
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {icp.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedICPs.includes(icp.icpId)}
                          onChange={() => handleICPSelection(icp.icpId)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-4 mt-8">
        <button
          onClick={() => navigate('/campaigns')}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleContinue}
          disabled={saving || selectedICPs.length === 0}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving...' : 'Continue'}
        </button>
      </div>
    </div>
  );
};

export default CampaignICPSelection;
