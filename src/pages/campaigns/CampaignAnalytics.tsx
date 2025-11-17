import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BarChart3, 
  Mail, 
  Eye, 
  MousePointer,
  Reply,
  Users,
  Calendar,
  Download,
  RefreshCw,
  Filter,
  X,
  CheckCircle,
  AlertCircle,
  Ban,
  TrendingUp
} from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { 
  Campaign, 
  CampaignStatistics,
  CampaignAnalytics as CampaignAnalyticsType,
  CampaignAnalyticsByDate,
  CampaignStatisticsOptions
} from '../../types/campaign';
import LoadingSpinner from '../../components/LoadingSpineer';

const CampaignAnalytics = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [analytics, setAnalytics] = useState<CampaignAnalyticsType | null>(null);
  const [statistics, setStatistics] = useState<CampaignStatistics | null>(null);
  const [analyticsByDate, setAnalyticsByDate] = useState<CampaignAnalyticsByDate | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [statisticsFilters, setStatisticsFilters] = useState<CampaignStatisticsOptions>({
    offset: 0,
    limit: 50
  });
  const [emailStatusFilter, setEmailStatusFilter] = useState<string>('');

  useEffect(() => {
    if (id) {
      const end = new Date().toISOString().split('T')[0];
      const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      setStartDate(start);
      setEndDate(end);
      fetchAnalyticsData();
    }
  }, [id]);

  useEffect(() => {
    if (id && startDate && endDate) {
      fetchAnalyticsByDate();
    }
  }, [id, startDate, endDate]);

  useEffect(() => {
    if (id) {
      fetchStatistics();
    }
  }, [id, statisticsFilters, emailStatusFilter]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [campaignData, analyticsData] = await Promise.all([
        campaignService.getCampaign(id!),
        campaignService.getCampaignAnalytics(id!)
      ]);
      
      setCampaign(campaignData);
      setAnalytics(analyticsData);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch analytics data');
      console.error('Error fetching analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalyticsByDate = async () => {
    if (!id || !startDate || !endDate) return;
    
    try {
      const data = await campaignService.getCampaignAnalyticsByDate(id, startDate, endDate);
      setAnalyticsByDate(data);
    } catch (err: any) {
      console.error('Error fetching analytics by date:', err);
    }
  };

  const fetchStatistics = async () => {
    if (!id) return;
    
    try {
      const options: CampaignStatisticsOptions = {
        ...statisticsFilters,
        email_status: emailStatusFilter ? emailStatusFilter as any : undefined
      };
      const data = await campaignService.getCampaignStatistics(id, options);
      setStatistics(data);
    } catch (err: any) {
      console.error('Error fetching statistics:', err);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchAnalyticsData(),
      fetchAnalyticsByDate(),
      fetchStatistics()
    ]);
    setRefreshing(false);
  };

  const calculateRate = (count: string, total: string): number => {
    const countNum = parseInt(count) || 0;
    const totalNum = parseInt(total) || 0;
    return totalNum > 0 ? (countNum / totalNum) * 100 : 0;
  };

  const formatNumber = (value: string | number): string => {
    const num = typeof value === 'string' ? parseInt(value) || 0 : value;
    return num.toLocaleString();
  };

  if (loading) {
    return <LoadingSpinner label="Loading analytics..." />;
  }

  if (error || !campaign) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error || 'Campaign not found'}
        </div>
        <button
          onClick={() => navigate('/campaigns')}
          className="text-blue-600 hover:text-blue-700"
        >
          ← Back to Campaigns
        </button>
      </div>
    );
  }

  const sentCount = analytics ? parseInt(analytics.sent_count) : 0;
  const openCount = analytics ? parseInt(analytics.open_count) : 0;
  const clickCount = analytics ? parseInt(analytics.click_count) : 0;
  const replyCount = analytics ? parseInt(analytics.reply_count) : 0;
  const bounceCount = analytics ? parseInt(analytics.bounce_count) : 0;
  const unsubscribedCount = analytics ? parseInt(analytics.unsubscribed_count) : 0;
  const totalCount = analytics ? parseInt(analytics.total_count) : 0;

  const openRate = calculateRate(analytics?.open_count || '0', analytics?.sent_count || '0');
  const clickRate = calculateRate(analytics?.click_count || '0', analytics?.sent_count || '0');
  const replyRate = calculateRate(analytics?.reply_count || '0', analytics?.sent_count || '0');
  const bounceRate = calculateRate(analytics?.bounce_count || '0', analytics?.sent_count || '0');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/campaigns/${campaign.id}`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Campaign Analytics</h1>
            <p className="text-gray-600 mt-1">{campaign.name}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Emails Sent</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(sentCount)}</p>
            </div>
          </div>
          {analytics && (
            <p className="text-xs text-gray-500">Total: {formatNumber(analytics.total_count)}</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Open Rate</p>
              <p className="text-2xl font-bold text-gray-900">{openRate.toFixed(1)}%</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">{formatNumber(openCount)} opens</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
              <MousePointer className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Click Rate</p>
              <p className="text-2xl font-bold text-gray-900">{clickRate.toFixed(1)}%</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">{formatNumber(clickCount)} clicks</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
              <Reply className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Reply Rate</p>
              <p className="text-2xl font-bold text-gray-900">{replyRate.toFixed(1)}%</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">{formatNumber(replyCount)} replies</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Additional Metrics */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Engagement Metrics</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Unique Opens</span>
              <span className="text-sm font-semibold text-gray-900">
                {analytics ? formatNumber(analytics.unique_open_count) : '0'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Unique Clicks</span>
              <span className="text-sm font-semibold text-gray-900">
                {analytics ? formatNumber(analytics.unique_click_count) : '0'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Bounce Rate</span>
              <span className="text-sm font-semibold text-red-600">{bounceRate.toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Unsubscribed</span>
              <span className="text-sm font-semibold text-orange-600">
                {formatNumber(unsubscribedCount)}
              </span>
            </div>
          </div>
        </div>

        {/* Lead Stats */}
        {analytics?.campaign_lead_stats && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Lead Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total</span>
                <span className="text-sm font-semibold text-gray-900">
                  {analytics.campaign_lead_stats.total}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Completed</span>
                <span className="text-sm font-semibold text-green-600">
                  {analytics.campaign_lead_stats.completed}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">In Progress</span>
                <span className="text-sm font-semibold text-blue-600">
                  {analytics.campaign_lead_stats.inprogress}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Not Started</span>
                <span className="text-sm font-semibold text-gray-600">
                  {analytics.campaign_lead_stats.notStarted}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Stopped</span>
                <span className="text-sm font-semibold text-yellow-600">
                  {analytics.campaign_lead_stats.stopped}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Blocked</span>
                <span className="text-sm font-semibold text-red-600">
                  {analytics.campaign_lead_stats.blocked}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Campaign Info</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                analytics?.status === 'active' ? 'bg-green-100 text-green-800' :
                analytics?.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {analytics?.status || campaign.status}
              </span>
            </div>
            {analytics?.client_name && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Client</span>
                <span className="text-sm font-semibold text-gray-900">
                  {analytics.client_name}
                </span>
              </div>
            )}
            {analytics?.tags && analytics.tags.length > 0 && (
              <div>
                <span className="text-sm text-gray-600 mb-2 block">Tags</span>
                <div className="flex flex-wrap gap-2">
                  {analytics.tags.map(tag => (
                    <span
                      key={tag.id}
                      className="px-2 py-1 rounded text-xs font-medium"
                      style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Calendar className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Date Range Analytics</h2>
        </div>
        <div className="flex items-center gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        {analyticsByDate && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-gray-600">Sent</p>
              <p className="text-lg font-bold text-gray-900">
                {formatNumber(analyticsByDate.sent_count)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Opened</p>
              <p className="text-lg font-bold text-green-600">
                {formatNumber(analyticsByDate.open_count)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Clicked</p>
              <p className="text-lg font-bold text-purple-600">
                {formatNumber(analyticsByDate.click_count)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Replied</p>
              <p className="text-lg font-bold text-orange-600">
                {formatNumber(analyticsByDate.reply_count)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Statistics Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Email Statistics
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={emailStatusFilter}
              onChange={(e) => setEmailStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="opened">Opened</option>
              <option value="clicked">Clicked</option>
              <option value="replied">Replied</option>
              <option value="unsubscribed">Unsubscribed</option>
              <option value="bounced">Bounced</option>
            </select>
          </div>
        </div>

        {statistics && statistics.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lead
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sequence
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sent Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Opens
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Clicks
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {statistics.data.map((stat, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{stat.lead_name}</div>
                        <div className="text-sm text-gray-500">{stat.lead_email}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      #{stat.sequence_number}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                      {stat.email_subject}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {new Date(stat.sent_time).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {stat.open_count}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {stat.click_count}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {stat.is_bounced && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <Ban className="w-3 h-3" />
                            Bounced
                          </span>
                        )}
                        {stat.is_unsubscribed && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            <X className="w-3 h-3" />
                            Unsubscribed
                          </span>
                        )}
                        {stat.reply_time && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3" />
                            Replied
                          </span>
                        )}
                        {stat.click_time && !stat.reply_time && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            <MousePointer className="w-3 h-3" />
                            Clicked
                          </span>
                        )}
                        {stat.open_time && !stat.click_time && !stat.reply_time && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            <Eye className="w-3 h-3" />
                            Opened
                          </span>
                        )}
                        {!stat.open_time && !stat.is_bounced && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            <Mail className="w-3 h-3" />
                            Sent
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {statistics.total_stats && (
              <div className="mt-4 text-sm text-gray-600">
                Total: {statistics.total_stats}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No statistics data available
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignAnalytics;
