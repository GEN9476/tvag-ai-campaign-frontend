import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Mail, Mic, FileText, CheckCircle, Loader2 } from 'lucide-react';
import { clientService } from '../../api/clientService';
import { icpService } from '../../api/icpService';
import { campaignService } from '../../api/campaignService';
import type { Client } from '../../types/client';
import type { MarketingChannel, CampaignData } from '../../types/campaign';
import type { ICP } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';

interface CampaignFormData extends CampaignData {}

const CampaignCreation = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [icps, setICPs] = useState<ICP[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<CampaignFormData>();

  const selectedClientId = watch('clientId');

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchICPs(selectedClientId);
    } else {
      setICPs([]);
    }
  }, [selectedClientId]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await clientService.getClients();
      setClients(data);
    } catch (err: any) {
      setError('Failed to fetch clients');
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchICPs = async (clientId: number) => {
    try {
      const data = await icpService.getICPs(clientId);
      setICPs(data);
    } catch (err: any) {
      setError('Failed to fetch ICPs');
      console.error('Error fetching ICPs:', err);
    }
  };

  const marketingChannels: MarketingChannel[] = [
    {
      id: 'email',
      name: 'Email',
      type: 'email',
      enabled: true,
      description: 'Send personalized cold emails to prospects'
    },
    {
      id: 'ai_voice',
      name: 'AI Voice',
      type: 'ai_voice',
      enabled: false,
      description: 'Make automated voice calls to prospects'
    },
    {
      id: 'form_submission',
      name: 'Form Submissions',
      type: 'form_submission',
      enabled: false,
      description: 'Submit forms on behalf of prospects'
    }
  ];

  const handleChannelToggle = (channelId: string) => {
    setSelectedChannels(prev => 
      prev.includes(channelId) 
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  };

  const onSubmit = async (data: CampaignFormData) => {
    if (selectedChannels.length === 0) {
      setError('Please select at least one marketing channel');
      return;
    }

    try {
      setCreating(true);
      setError(null);

      // Create campaign in draft status first
      const campaignRequest = {
        name: data.name,
        clientId: data.clientId,
        icpId: data.icpId,
        campaignGoal: data.campaignGoal,
        startDate: data.startDate,
        endDate: data.endDate,
        status: 'draft',
        agencyId: clients.find(c => c.id === data.clientId)?.agencyId || 1
      };

      const createdCampaign = await campaignService.createCampaign(campaignRequest);

      // Navigate to email account selection with campaign data and campaign ID
      navigate('/campaigns/new/accounts', {
        state: {
          campaignData: {
            name: data.name,
            clientId: data.clientId,
            icpId: data.icpId,
            campaignGoal: data.campaignGoal,
            startDate: data.startDate,
            endDate: data.endDate,
            channels: selectedChannels
          },
          campaignId: createdCampaign.id, // Pass the real campaign ID
          // Pass client and ICP details for display on next pages
          client: clients.find(c => c.id === data.clientId),
          icp: icps.find(i => i.id === data.icpId)
        }
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create campaign');
      console.error('Error creating campaign:', err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading clients..." />;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/campaigns')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create New Campaign</h1>
          <p className="text-gray-600 mt-1">Set up your marketing campaign</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="bg-white shadow-sm rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Campaign Information</h2>
          
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Name *
              </label>
              <input
                {...register('name', { required: 'Campaign name is required' })}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter campaign name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client *
              </label>
              <select
                {...register('clientId', { required: 'Client selection is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} - {client.company}
                  </option>
                ))}
              </select>
              {errors.clientId && (
                <p className="mt-1 text-sm text-red-600">{errors.clientId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ICP *
              </label>
              <select
                {...register('icpId', { required: 'ICP selection is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                disabled={!selectedClientId}
              >
                <option value="">Select an ICP</option>
                {icps.map((icp) => (
                  <option key={icp.id} value={icp.id}>
                    ICP #{icp.id} - {icp.description.substring(0, 50)}...
                  </option>
                ))}
              </select>
              {errors.icpId && (
                <p className="mt-1 text-sm text-red-600">{errors.icpId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Goal *
              </label>
              <input
                {...register('campaignGoal', { required: 'Campaign goal is required' })}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Generate 50 qualified leads"
              />
              {errors.campaignGoal && (
                <p className="mt-1 text-sm text-red-600">{errors.campaignGoal.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                {...register('startDate', { required: 'Start date is required' })}
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date *
              </label>
              <input
                {...register('endDate', { required: 'End date is required' })}
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Marketing Channels</h2>
          <p className="text-gray-600 mb-6">Choose which marketing channels you want to use for this campaign.</p>
          
          <div className="space-y-4">
            {marketingChannels.map((channel) => (
              <div
                key={channel.id}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  selectedChannels.includes(channel.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${!channel.enabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => channel.enabled && handleChannelToggle(channel.id)}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${
                    selectedChannels.includes(channel.id) ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    {channel.type === 'email' && <Mail className="w-5 h-5 text-gray-600" />}
                    {channel.type === 'ai_voice' && <Mic className="w-5 h-5 text-gray-600" />}
                    {channel.type === 'form_submission' && <FileText className="w-5 h-5 text-gray-600" />}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">{channel.name}</h3>
                      {selectedChannels.includes(channel.id) && (
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                      )}
                      {!channel.enabled && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{channel.description}</p>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedChannels.includes(channel.id)}
                      onChange={() => channel.enabled && handleChannelToggle(channel.id)}
                      disabled={!channel.enabled}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {selectedChannels.length > 0 && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Selected Channels:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedChannels.map(channelId => {
                  const channel = marketingChannels.find(c => c.id === channelId);
                  return (
                    <span
                      key={channelId}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {channel?.type === 'email' && <Mail className="w-3 h-3" />}
                      {channel?.type === 'ai_voice' && <Mic className="w-3 h-3" />}
                      {channel?.type === 'form_submission' && <FileText className="w-3 h-3" />}
                      {channel?.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/campaigns')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={creating || selectedChannels.length === 0}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {creating && <Loader2 className="w-4 h-4 animate-spin" />}
            {creating ? 'Creating Campaign...' : 'Create Campaign & Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CampaignCreation;
