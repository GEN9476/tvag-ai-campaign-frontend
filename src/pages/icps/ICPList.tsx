import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Edit, Eye, Target, CheckCircle, XCircle, Clock, User } from 'lucide-react';
import { icpService } from '../../api/icpService';
import { clientService } from '../../api/clientService';
import type { ICP } from '../../types/icp';
import type { Client } from '../../types/client';
import LoadingSpinner from '../../components/LoadingSpineer';

const ICPList = () => {
  const { clientId } = useParams();
  const [icps, setICPs] = useState<ICP[]>([]);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (clientId) {
      fetchData();
    }
  }, [clientId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [icpsData, clientData] = await Promise.all([
        icpService.getICPsByClient(clientId!),
        clientService.getClient(clientId!)
      ]);
      setICPs(icpsData);
      setClient(clientData);
    } catch (err) {
      setError('Failed to fetch ICPs');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: ICP['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'review':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: ICP['status']) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      case 'review':
        return <Clock className="w-4 h-4" />;
      default:
        return <Target className="w-4 h-4" />;
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ideal Customer Profiles</h1>
          {client && (
            <p className="text-gray-600 mt-1">for {client.company}</p>
          )}
        </div>
        <Link
          to={`/clients/${clientId}/icps/generate`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Generate New ICPs
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {icps.length === 0 ? (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No ICPs found</h3>
          <p className="text-gray-500 mb-4">Generate your first Ideal Customer Profile to get started.</p>
          <Link
            to={`/clients/${clientId}/icps/generate`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Generate ICPs
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {icps.map((icp) => (
            <div key={icp.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{icp.name}</h3>
                    <p className="text-sm text-gray-500">Version {icp.version}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/clients/${clientId}/icps/${icp.id}`}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/clients/${clientId}/icps/${icp.id}/edit`}
                    className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 line-clamp-3">{icp.description}</p>
              </div>

              <div className="flex items-center justify-between mb-4">
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(icp.status)}`}>
                  {getStatusIcon(icp.status)}
                  {icp.status.charAt(0).toUpperCase() + icp.status.slice(1)}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(icp.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="border-t pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Age Range</p>
                    <p className="font-medium">{icp.demographics.ageRange}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Income</p>
                    <p className="font-medium">{icp.demographics.income}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Link
                  to={`/clients/${clientId}/icps/${icp.id}`}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded text-center text-sm transition-colors"
                >
                  View Details
                </Link>
                {icp.status === 'draft' && (
                  <Link
                    to={`/clients/${clientId}/icps/${icp.id}/edit`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-center text-sm transition-colors"
                  >
                    Edit
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ICPList;
