import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  Square, 
  Edit, 
  Trash2, 
  Calendar, 
  Users, 
  Mail, 
  Target,
  TrendingUp,
  Clock,
  FileText,
  Building,
  BarChart3,
  Settings
} from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { Campaign } from '../../types/campaign';
import LoadingSpinner from '../../components/LoadingSpineer';
import { toast } from 'react-toastify';

const CampaignDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCampaignDetails();
    }
  }, [id]);

  const fetchCampaignDetails = async () => {
    try {
      setLoading(true);
      const [campaignData] = await Promise.all([
        campaignService.getCampaign(id || ''),
        Promise.resolve(null),
        Promise.resolve(null)
      ]);
      
      setCampaign(campaignData);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch campaign details');
      console.error('Error fetching campaign details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!campaign) return;

    try {
      setUpdating(true);
      await campaignService.updateCampaign(campaign.id, { status: newStatus });
      setCampaign({ ...campaign, status: newStatus as any });
      toast.success(`Campaign ${newStatus} successfully`);
    } catch (err: any) {
      toast.error('Failed to update campaign status');
      console.error('Error updating campaign:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!campaign) return;
    
    if (!window.confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
      return;
    }

    try {
      await campaignService.deleteCampaign(campaign.id);
      toast.success('Campaign deleted successfully');
      navigate('/campaigns');
    } catch (err: any) {
      toast.error('Failed to delete campaign');
      console.error('Error deleting campaign:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'paused': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-blue-600 bg-blue-100';
      case 'draft': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Play className="w-4 h-4" />;
      case 'paused': return <Pause className="w-4 h-4" />;
      case 'completed': return <Square className="w-4 h-4" />;
      case 'draft': return <Edit className="w-4 h-4" />;
      default: return <Edit className="w-4 h-4" />;
    }
  };

  const getStatusActions = (currentStatus: string) => {
    switch (currentStatus) {
      case 'draft':
        return [
          { label: 'Activate', status: 'active', icon: Play, color: 'text-green-600 hover:text-green-700' }
        ];
      case 'active':
        return [
          { label: 'Pause', status: 'paused', icon: Pause, color: 'text-yellow-600 hover:text-yellow-700' },
          { label: 'Complete', status: 'completed', icon: Square, color: 'text-blue-600 hover:text-blue-700' }
        ];
      case 'paused':
        return [
          { label: 'Resume', status: 'active', icon: Play, color: 'text-green-600 hover:text-green-700' },
          { label: 'Complete', status: 'completed', icon: Square, color: 'text-blue-600 hover:text-blue-700' }
        ];
      case 'completed':
        return [];
      default:
        return [];
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading campaign details..." />;
  }

  if (error || !campaign) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error || 'Campaign not found'}
        </div>
        <Link
          to="/campaigns"
          className="text-blue-600 hover:text-blue-700"
        >
          ← Back to Campaigns
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/campaigns')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
            <p className="text-gray-600 mt-1">Campaign ID: {campaign.id}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(campaign.status)}`}>
            {getStatusIcon(campaign.status)}
            {campaign.status}
          </span>
          
          <div className="flex items-center gap-2">
            {getStatusActions(campaign.status).map((action) => (
              <button
                key={action.status}
                onClick={() => handleStatusChange(action.status)}
                disabled={updating}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg border transition-colors ${action.color} border-current hover:bg-current hover:bg-opacity-10 disabled:opacity-50`}
              >
                <action.icon className="w-4 h-4" />
                {action.label}
              </button>
            ))}
            
            <Link
              to={`/campaigns/${campaign.id}/edit`}
              className="flex items-center gap-1 px-3 py-1 text-gray-600 hover:text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit
            </Link>
            
            <button
              onClick={handleDelete}
              className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-700 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Campaign Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Campaign Goal</p>
              <p className="text-lg font-semibold text-gray-900">Lead Generation</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Target ICPs</p>
              <p className="text-lg font-semibold text-gray-900">{campaign.selectedICPs?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Mail className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Email Accounts</p>
              <p className="text-lg font-semibold text-gray-900">{campaign.emailAccounts?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-lg font-semibold text-gray-900">30 days</p>
            </div>
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Campaign Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Name</label>
                <p className="text-sm text-gray-900">{campaign.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                  {getStatusIcon(campaign.status)}
                  {campaign.status}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
                <p className="text-sm text-gray-900">{new Date(campaign.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
                <p className="text-sm text-gray-900">{new Date(campaign.updatedAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building className="w-5 h-5" />
              Client Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client ID</label>
                <p className="text-sm text-gray-900">{campaign.clientId}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                <p className="text-sm text-gray-900">Technology</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              ICP Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ICP ID</label>
                <p className="text-sm text-gray-900">{campaign.selectedICPs?.[0] || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Role</label>
                <p className="text-sm text-gray-900">VP of Operations</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Email Scripts
            </h2>
            {campaign.scripts && campaign.scripts.length > 0 ? (
              <div className="space-y-4">
                 {campaign.scripts.map((script) => (
                  <div key={script.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">Script #{script.id}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        script.status === 'approved' ? 'bg-green-100 text-green-800' :
                        script.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {script.status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                        <p className="text-sm text-gray-900">{script.subject}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                        <p className="text-sm text-gray-900">{script.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No email scripts generated yet.</p>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Campaign Analytics
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Emails Sent</span>
                <span className="text-sm font-semibold text-gray-900">0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Open Rate</span>
                <span className="text-sm font-semibold text-gray-900">0%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Response Rate</span>
                <span className="text-sm font-semibold text-gray-900">0%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Leads Generated</span>
                <span className="text-sm font-semibold text-gray-900">0</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                to={`/campaigns/${campaign.id}/edit`}
                className="w-full flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit Campaign
              </Link>
              
              <button className="w-full flex items-center gap-2 px-4 py-2 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <TrendingUp className="w-4 h-4" />
                View Analytics
              </button>
              
              <button className="w-full flex items-center gap-2 px-4 py-2 text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                <FileText className="w-4 h-4" />
                Export Data
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Campaign Timeline
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Campaign Created</p>
                  <p className="text-xs text-gray-500">{new Date(campaign.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Script Generated</p>
                  <p className="text-xs text-gray-500">Pending</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Campaign Launched</p>
                  <p className="text-xs text-gray-500">Pending</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;
