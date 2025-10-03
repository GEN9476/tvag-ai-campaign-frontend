import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Edit, CheckCircle, XCircle, MessageSquare, Save, Loader2 } from 'lucide-react';
import { icpService } from '../../api/icpService';
import type { ICP } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';

const ICPReview = () => {
  const { clientId, icpId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [icp, setICP] = useState<ICP | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editInstructions, setEditInstructions] = useState('');
  const [conversationalLoading, setConversationalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generatedICPs = location.state?.generatedICPs as ICP[] | undefined;
  const fromGeneration = location.state?.fromGeneration as boolean | undefined;

  useEffect(() => {
    if (icpId) {
      fetchICP();
    } else if (generatedICPs && fromGeneration) {
      setICP(generatedICPs[0]);
      setLoading(false);
    }
  }, [icpId, generatedICPs, fromGeneration]);

  const fetchICP = async () => {
    try {
      setLoading(true);
      const data = await icpService.getICP(parseInt(icpId!));
      setICP(data);
    } catch (err) {
      setError('Failed to fetch ICP details');
      console.error('Error fetching ICP:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!icp || !editInstructions.trim()) return;

    try {
      setConversationalLoading(true);
      const updatedICP = await icpService.updateICP(icp.id, {
        adjustedDescription: editInstructions
      });
      setICP(updatedICP);
      setEditInstructions('');
      setEditing(false);
    } catch (err) {
      setError('Failed to update ICP. Please try again.');
      console.error('Error updating ICP:', err);
    } finally {
      setConversationalLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!icp) return;

    try {
      const updatedICP = await icpService.updateICP(icp.id, { status: 'approved' });
      setICP(updatedICP);
    } catch (err) {
      setError('Failed to approve ICP. Please try again.');
      console.error('Error approving ICP:', err);
    }
  };

  const handleReject = async () => {
    if (!icp) return;

    try {
      const updatedICP = await icpService.updateICP(icp.id, { status: 'rejected' });
      setICP(updatedICP);
    } catch (err) {
      setError('Failed to reject ICP. Please try again.');
      console.error('Error rejecting ICP:', err);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (error && !icp) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  if (!icp) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
          ICP not found
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/clients/${clientId}/icps`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
           <div>
             <h1 className="text-3xl font-bold text-gray-900">ICP #{icp.id}</h1>
             <p className="text-gray-600">Version {icp.version} • {icp.status.charAt(0).toUpperCase() + icp.status.slice(1)}</p>
           </div>
        </div>
        <div className="flex gap-2">
          {icp.status === 'draft' && (
            <button
              onClick={() => setEditing(!editing)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors"
            >
              <Edit className="w-4 h-4" />
              {editing ? 'Cancel Edit' : 'Edit'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
             <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
             <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{icp.description}</p>
           </div>
           
           {icp.adjustedDescription && (
             <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
               <h2 className="text-xl font-semibold text-gray-900 mb-4">Adjusted Description</h2>
               <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{icp.adjustedDescription}</p>
             </div>
           )}
         </div>

        <div className="space-y-6">
          {editing && (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Conversational Edit
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Edit Instructions
                  </label>
                  <textarea
                    value={editInstructions}
                    onChange={(e) => setEditInstructions(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe how you'd like to modify this ICP..."
                  />
                </div>
                 <button
                   onClick={handleUpdate}
                   disabled={conversationalLoading || !editInstructions.trim()}
                   className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                 >
                   {conversationalLoading ? (
                     <>
                       <Loader2 className="w-4 h-4 animate-spin" />
                       Updating...
                     </>
                   ) : (
                     <>
                       <Save className="w-4 h-4" />
                       Update ICP
                     </>
                   )}
                 </button>
              </div>
            </div>
          )}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              {icp.status === 'draft' && (
                <>
                  <button
                    onClick={handleApprove}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve ICP
                  </button>
                  <button
                    onClick={handleReject}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject ICP
                  </button>
                </>
              )}
              {icp.status === 'approved' && (
                <div className="text-center py-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Approved
                  </span>
                </div>
              )}
              {icp.status === 'rejected' && (
                <div className="text-center py-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                    <XCircle className="w-4 h-4" />
                    Rejected
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">ICP Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="font-medium capitalize">{icp.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Version:</span>
                <span className="font-medium">{icp.version}</span>
              </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">Created:</span>
                 <span className="font-medium">{new Date(icp.createdAt).toLocaleDateString()}</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ICPReview;
