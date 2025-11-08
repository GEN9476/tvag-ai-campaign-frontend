import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle, AlertCircle, Calculator, Users, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { EmailAccount, EmailAccountSelection, CampaignData } from '../../types/campaign';
import LoadingSpinner from '../../components/LoadingSpineer';

const ITEMS_PER_PAGE = 15;

const EmailAccountSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [campaignData, setCampaignData] = useState<CampaignData | null>(null);
  const [realCampaignId, setRealCampaignId] = useState<number | null>(null);
  const [emailAccounts, setEmailAccounts] = useState<EmailAccount[]>([]);
  const [selectedAccounts, setSelectedAccounts] = useState<EmailAccount[]>([]);
  const [volumeCalculation, setVolumeCalculation] = useState<EmailAccountSelection | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    limit: ITEMS_PER_PAGE,
    offset: 0,
    hasMore: false
  });

  useEffect(() => {
    if (location.state?.campaignData) {
      setCampaignData(location.state.campaignData);
      setRealCampaignId(location.state.campaignId);
      fetchEmailAccounts();
    } else {
      navigate('/campaigns/new');
    }
  }, [location.state, navigate]);
  
  useEffect(() => {
    if (selectedAccounts.length > 0) {
      const calculation = campaignService.calculateEmailVolume(selectedAccounts, 1);
      setVolumeCalculation(calculation);
    } else {
      setVolumeCalculation(null);
    }
  }, [selectedAccounts]);

  const fetchEmailAccounts = async (offset: number = 0, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      const response = await campaignService.getSmartLeadAccounts({
        limit: ITEMS_PER_PAGE,
        offset: offset
      });
      
      if (append) {
        setEmailAccounts(prev => [...prev, ...response.accounts]);
      } else {
        setEmailAccounts(response.accounts);
      }
      
      setPagination({
        total: response.total,
        limit: response.limit,
        offset: response.offset,
        hasMore: response.hasMore
      });
    } catch (err: any) {
      setError('Failed to fetch email accounts from SmartLead');
      console.error('Error fetching email accounts:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (pagination.hasMore && !loadingMore) {
      fetchEmailAccounts(pagination.offset + pagination.limit, true);
    }
  };

  const handlePreviousPage = () => {
    const newOffset = Math.max(0, pagination.offset - pagination.limit);
    fetchEmailAccounts(newOffset, false);
  };

  const handleNextPage = () => {
    if (pagination.hasMore) {
      fetchEmailAccounts(pagination.offset + pagination.limit, false);
    }
  };

  const handleAccountToggle = (account: EmailAccount) => {
    if (account.status !== 'available') return;

    setSelectedAccounts(prev => {
      const isSelected = prev.some(acc => acc.id === account.id);
      
      if (isSelected) {
        return prev.filter(acc => acc.id !== account.id);
      } else {
        return [...prev, { ...account, isSelected: true }];
      }
    });
    
  };

  const handleSelectAllAvailable = async () => {
    
    const availableAccounts = emailAccounts.filter(account => account.status === 'available');
    const newSelectedAccounts = availableAccounts.map(acc => ({ ...acc, isSelected: true }));
    
    
    setSelectedAccounts(prev => {
      const existingIds = new Set(prev.map(acc => acc.id));
      const uniqueNew = newSelectedAccounts.filter(acc => !existingIds.has(acc.id));
      return [...prev, ...uniqueNew];
    });
  };

  const handleDeselectAll = () => {
    setSelectedAccounts([]);
    setVolumeCalculation(null);
  };

  const handleContinue = async () => {
    if (selectedAccounts.length === 0) {
      setError('Please select at least one email account');
      return;
    }

    if (!realCampaignId) {
      setError('Campaign ID is missing');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      const emailAccounts = selectedAccounts.map(acc => ({
        emailAccountId: Number(acc.id),
        fromName: acc.fromName,
        email: acc.email
      }));
      
      await campaignService.assignEmailAccounts({
        campaignId: String(realCampaignId),
        emailAccounts
      });
      
      navigate('/campaigns/new/script', {
        state: {
          campaignData,
          campaignId: realCampaignId,
          selectedEmailAccounts: selectedAccounts,
          volumeCalculation
        }
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to assign email accounts to campaign');
      console.error('Error assigning email accounts:', err);
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-100';
      case 'in_use': return 'text-yellow-600 bg-yellow-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="w-4 h-4" />;
      case 'in_use': return <AlertCircle className="w-4 h-4" />;
      case 'suspended': return <AlertCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading SmartLead accounts..." />;
  }

  if (!campaignData) {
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
          onClick={() => navigate('/campaigns/new')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Select Email Accounts</h1>
          <p className="text-gray-600 mt-1">{campaignData.name}</p>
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
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Volume Calculation</h2>
            
            {volumeCalculation ? (
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calculator className="w-5 h-5 text-blue-600" />
                    <h3 className="font-medium text-blue-900">Daily Volume</h3>
                  </div>
                  <div className="text-2xl font-bold text-blue-900">
                    {volumeCalculation.totalDailyVolume} emails/day
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Selected Accounts:</span>
                    <span className="font-medium">{volumeCalculation.selectedAccounts.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Emails per Account:</span>
                    <span className="font-medium">20</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Emails per ICP:</span>
                    <span className="font-medium">{volumeCalculation.emailsPerICP}</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={handleDeselectAll}
                    className="w-full text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    Deselect All
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Select email accounts to see volume calculation</p>
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">SmartLead Email Accounts</h2>
              <button
                onClick={handleSelectAllAvailable}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Select All Available
              </button>
            </div>
            
            {emailAccounts.length > 0 && (
              <div className="mb-4 text-sm text-gray-600">
                Showing {pagination.offset + 1}-{Math.min(pagination.offset + emailAccounts.length, pagination.total)} of {pagination.total} accounts
              </div>
            )}
            
            <div className="space-y-3">
              {emailAccounts.map((account) => (
                <div
                  key={account.id}
                  className={`border-2 rounded-lg p-4 transition-all ${
                    selectedAccounts.some(acc => acc.id === account.id)
                      ? 'border-blue-500 bg-blue-50'
                      : account.status === 'available'
                      ? 'border-gray-200 hover:border-gray-300'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        selectedAccounts.some(acc => acc.id === account.id) ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <Mail className="w-5 h-5 text-gray-600" />
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900">{account.email}</h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(account.status)}`}>
                            {getStatusIcon(account.status)}
                            {account.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Daily Limit: {account.dailyLimit}</span>
                          <span>Provider: {account.provider}</span>
                          {account.currentUsage > 0 && (
                            <span>Used: {account.currentUsage}/{account.dailyLimit}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedAccounts.some(acc => acc.id === account.id)}
                        onChange={() => handleAccountToggle(account)}
                        disabled={account.status !== 'available'}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {pagination.total > 0 && (
              <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePreviousPage}
                    disabled={pagination.offset === 0 || loading || loadingMore}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  
                  <span className="text-sm text-gray-600 px-4">
                    Page {Math.floor(pagination.offset / pagination.limit) + 1} of {Math.ceil(pagination.total / pagination.limit)}
                  </span>
                  
                  <button
                    onClick={handleNextPage}
                    disabled={!pagination.hasMore || loading || loadingMore}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                
                {pagination.hasMore && (
                  <button
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      'Load More'
                    )}
                  </button>
                )}
              </div>
            )}
            
            {emailAccounts.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500">
                No email accounts found
              </div>
            )}
            
            {emailAccounts.length > 0 && selectedAccounts.length === 0 && (
              <div className="text-center py-8 mt-4 border-t border-gray-200 pt-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Accounts Selected</h3>
                <p className="text-gray-600 mb-4">Select email accounts above to calculate sending volume.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-4 mt-8">
        <button
          onClick={() => navigate('/campaigns/new')}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back to Campaign
        </button>
        <button
          onClick={handleContinue}
          disabled={selectedAccounts.length === 0 || saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving...' : 'Continue to Script Generation'}
        </button>
      </div>
    </div>
  );
};

export default EmailAccountSelection;
