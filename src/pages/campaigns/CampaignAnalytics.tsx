import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Mail, 
  Eye, 
  MousePointer,
  Users,
  Calendar,
  Download,
  RefreshCw,
  Target,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { campaignService } from '../../api/campaignService';
import type { Campaign } from '../../types/campaign';
import LoadingSpinner from '../../components/LoadingSpineer';

interface CampaignMetrics {
  emailsSent: number;
  emailsDelivered: number;
  emailsOpened: number;
  emailsClicked: number;
  emailsReplied: number;
  leadsGenerated: number;
  openRate: number;
  clickRate: number;
  replyRate: number;
  deliveryRate: number;
  leadConversionRate: number;
}

interface DailyMetrics {
  date: string;
  emailsSent: number;
  emailsOpened: number;
  emailsClicked: number;
  emailsReplied: number;
}

const CampaignAnalytics = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [metrics, setMetrics] = useState<CampaignMetrics | null>(null);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    if (id) {
      fetchAnalyticsData();
    }
  }, [id, timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const [campaignData, metricsData, dailyData] = await Promise.all([
        campaignService.getCampaign(id!),
        
        Promise.resolve({
          emailsSent: 1250,
          emailsDelivered: 1180,
          emailsOpened: 342,
          emailsClicked: 89,
          emailsReplied: 23,
          leadsGenerated: 8,
          openRate: 29.0,
          clickRate: 7.5,
          replyRate: 1.9,
          deliveryRate: 94.4,
          leadConversionRate: 0.6
        }
        ),
        Promise.resolve([
          { date: '2024-01-01', emailsSent: 50, emailsOpened: 15, emailsClicked: 4, emailsReplied: 1 },
          { date: '2024-01-02', emailsSent: 45, emailsOpened: 12, emailsClicked: 3, emailsReplied: 0 },
          { date: '2024-01-03', emailsSent: 60, emailsOpened: 18, emailsClicked: 5, emailsReplied: 2 },
          { date: '2024-01-04', emailsSent: 55, emailsOpened: 16, emailsClicked: 4, emailsReplied: 1 },
          { date: '2024-01-05', emailsSent: 40, emailsOpened: 11, emailsClicked: 2, emailsReplied: 0 },
          { date: '2024-01-06', emailsSent: 35, emailsOpened: 9, emailsClicked: 2, emailsReplied: 1 },
          { date: '2024-01-07', emailsSent: 50, emailsOpened: 14, emailsClicked: 3, emailsReplied: 0 }
        ])
      ]);
      
      setCampaign(campaignData);
      setMetrics(metricsData);
      setDailyMetrics(dailyData);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch analytics data');
      console.error('Error fetching analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAnalyticsData();
    setRefreshing(false);
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'emailsSent': return <Mail className="w-5 h-5" />;
      case 'emailsOpened': return <Eye className="w-5 h-5" />;
      case 'emailsClicked': return <MousePointer className="w-5 h-5" />;
      case 'emailsReplied': return <CheckCircle className="w-5 h-5" />;
      case 'leadsGenerated': return <Users className="w-5 h-5" />;
      default: return <BarChart3 className="w-5 h-5" />;
    }
  };

  const getMetricColor = (metric: string) => {
    switch (metric) {
      case 'emailsSent': return 'text-blue-600 bg-blue-100';
      case 'emailsOpened': return 'text-green-600 bg-green-100';
      case 'emailsClicked': return 'text-purple-600 bg-purple-100';
      case 'emailsReplied': return 'text-orange-600 bg-orange-100';
      case 'leadsGenerated': return 'text-pink-600 bg-pink-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (value: number) => {
    return value > 0 ? (
      <TrendingUp className="w-4 h-4 text-green-600" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-600" />
    );
  };

  if (loading) {
    return <LoadingSpinner label="Loading analytics..." />;
  }

  if (error || !campaign || !metrics) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error || 'Analytics data not found'}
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
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as '7d' | '30d' | '90d')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${getMetricColor('emailsSent')}`}>
              {getMetricIcon('emailsSent')}
            </div>
            <div>
              <p className="text-sm text-gray-600">Emails Sent</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.emailsSent.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-green-600">
            {getTrendIcon(5.2)}
            <span>+5.2% vs last period</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${getMetricColor('emailsOpened')}`}>
              {getMetricIcon('emailsOpened')}
            </div>
            <div>
              <p className="text-sm text-gray-600">Open Rate</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.openRate}%</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-green-600">
            {getTrendIcon(2.1)}
            <span>+2.1% vs last period</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${getMetricColor('emailsClicked')}`}>
              {getMetricIcon('emailsClicked')}
            </div>
            <div>
              <p className="text-sm text-gray-600">Click Rate</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.clickRate}%</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-red-600">
            {getTrendIcon(-0.8)}
            <span>-0.8% vs last period</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${getMetricColor('emailsReplied')}`}>
              {getMetricIcon('emailsReplied')}
            </div>
            <div>
              <p className="text-sm text-gray-600">Reply Rate</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.replyRate}%</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-green-600">
            {getTrendIcon(0.3)}
            <span>+0.3% vs last period</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${getMetricColor('leadsGenerated')}`}>
              {getMetricIcon('leadsGenerated')}
            </div>
            <div>
              <p className="text-sm text-gray-600">Leads Generated</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.leadsGenerated}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm text-green-600">
            {getTrendIcon(2)}
            <span>+2 vs last period</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Daily Performance
            </h2>
            <div className="h-64 flex items-end justify-between gap-2">
              {dailyMetrics.map((day) => (
                <div key={day.date} className="flex flex-col items-center gap-2 flex-1">
                  <div className="w-full flex flex-col gap-1">
                    <div 
                      className="bg-blue-500 rounded-t"
                      style={{ height: `${(day.emailsSent / 60) * 100}px` }}
                      title={`Sent: ${day.emailsSent}`}
                    ></div>
                    <div 
                      className="bg-green-500"
                      style={{ height: `${(day.emailsOpened / 60) * 100}px` }}
                      title={`Opened: ${day.emailsOpened}`}
                    ></div>
                    <div 
                      className="bg-purple-500"
                      style={{ height: `${(day.emailsClicked / 60) * 100}px` }}
                      title={`Clicked: ${day.emailsClicked}`}
                    ></div>
                    <div 
                      className="bg-orange-500 rounded-b"
                      style={{ height: `${(day.emailsReplied / 60) * 100}px` }}
                      title={`Replied: ${day.emailsReplied}`}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span>Sent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span>Opened</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded"></div>
                <span>Clicked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded"></div>
                <span>Replied</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Performance Breakdown
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Delivery Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${metrics.deliveryRate}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{metrics.deliveryRate}%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Open Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${metrics.openRate}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{metrics.openRate}%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Click Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full" 
                      style={{ width: `${metrics.clickRate}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{metrics.clickRate}%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Reply Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: `${metrics.replyRate}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{metrics.replyRate}%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Lead Conversion Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-pink-500 h-2 rounded-full" 
                      style={{ width: `${metrics.leadConversionRate}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{metrics.leadConversionRate}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Campaign Insights
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Strong Open Rate</p>
                  <p className="text-xs text-gray-600">Your open rate of {metrics.openRate}% is above industry average (20-25%)</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Low Click Rate</p>
                  <p className="text-xs text-gray-600">Consider improving email content and CTAs to increase engagement</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Peak Performance</p>
                  <p className="text-xs text-gray-600">Best performance observed on Tuesdays and Thursdays</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                to={`/campaigns/${campaign.id}/edit`}
                className="w-full flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Target className="w-4 h-4" />
                Optimize Campaign
              </Link>
              
              <button className="w-full flex items-center gap-2 px-4 py-2 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <Mail className="w-4 h-4" />
                A/B Test Emails
              </button>
              
              <button className="w-full flex items-center gap-2 px-4 py-2 text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                <Download className="w-4 h-4" />
                Export Report
              </button>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Campaign Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                  campaign.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                  campaign.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {campaign.status}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Created</span>
                <span className="text-sm font-semibold text-gray-900">
                  {new Date(campaign.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Updated</span>
                <span className="text-sm font-semibold text-gray-900">
                  {new Date(campaign.updatedAt).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Campaign Duration</span>
                <span className="text-sm font-semibold text-gray-900">
                  {Math.ceil((new Date().getTime() - new Date(campaign.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignAnalytics;
