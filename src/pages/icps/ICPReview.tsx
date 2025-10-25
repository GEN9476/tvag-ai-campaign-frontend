import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Edit, CheckCircle, XCircle, MessageSquare, Save, Loader2, Users, ToggleLeft, ToggleRight } from 'lucide-react';
import { icpService } from '../../api/icpService';
import type { ICP, BatchICPRevisionResponse } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';

const ICPReview = () => {
  const { clientId, icpId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [icp, setICP] = useState<ICP | null>(null);
  const [availableICPs, setAvailableICPs] = useState<ICP[]>([]);
  const [selectedICPs, setSelectedICPs] = useState<string[]>([]);
  const [batchResults, setBatchResults] = useState<BatchICPRevisionResponse | null>(null);
  const [batchMode, setBatchMode] = useState(false);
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
    
    if (clientId) {
      fetchAvailableICPs();
    }
  }, [icpId, generatedICPs, fromGeneration, clientId]);

  const fetchICP = async () => {
    try {
      setLoading(true);
      const data = await icpService.getICP(icpId || '');
      setICP(data);
    } catch (err) {
      setError('Failed to fetch ICP details');
      console.error('Error fetching ICP:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableICPs = async () => {
    try {
      const data = await icpService.getICPsByClient(clientId || '');
      setAvailableICPs(data);
    
      if (icp) {
        setSelectedICPs([icp.id]);
      }
    } catch (err) {
      console.error('Error fetching available ICPs:', err);
    }
  };

  const handleUpdate = async () => {
    if (!editInstructions.trim()) return;

    try {
      setConversationalLoading(true);
      setError(null);

      if (batchMode) {
        
        if (selectedICPs.length === 0) {
          setError('Please select at least one ICP for batch revision');
          return;
        }

        const revisionRequests = selectedICPs.map(icpId => ({
          icpId: icpId,
          revisionRequest: editInstructions
        }));

        const batchResponse = await icpService.reviseICPsBatch(revisionRequests);
        setBatchResults(batchResponse);
        if (batchResponse?.icps && Array.isArray(batchResponse.icps)) {
          const updatedICPs = availableICPs.map(availableICP => {
            const revisedICP = batchResponse.icps.find((result: any) => result?.icp?.id === availableICP.id);
            return revisedICP?.icp ? revisedICP.icp : availableICP;
          });
          setAvailableICPs(updatedICPs);
          
          
          if (icp && batchResponse.icps.find((result: any) => result?.icp?.id === icp.id)) {
            const revisedICP = batchResponse.icps.find((result: any) => result?.icp?.id === icp.id);
            if (revisedICP?.icp) {
              setICP(revisedICP.icp);
            }
          }
        }
      } else {
        if (!icp) {
          setError('ICP not found');
          return;
        }

        const updatedICP = await icpService.reviseICP(icp.id, {
          revisionRequest: editInstructions
        });
        
        setICP(updatedICP.icp);
        
        
        const updatedICPs = availableICPs.map(availableICP => 
          availableICP.id === icp.id ? updatedICP.icp : availableICP
        );
        setAvailableICPs(updatedICPs);
      }

      setEditInstructions('');
      setEditing(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to revise ICP(s)');
      console.error('Error revising ICP(s):', err);
    } finally {
      setConversationalLoading(false);
    }
  };

  const toggleBatchMode = () => {
    setBatchMode(!batchMode);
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

  const handleApprove = async () => {
    if (!icp) return;

    try {
      const updatedICP = await icpService.approveICP(icp.id);
      setICP(updatedICP);
    } catch (err) {
      setError('Failed to approve ICP. Please try again.');
      console.error('Error approving ICP:', err);
    }
  };

  const handleReject = async () => {
    if (!icp) return;

    try {
      await icpService.rejectICP(icp.id);
      navigate(`/clients/${clientId}/icps`);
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

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {batchMode ? (
                <ToggleRight className="w-6 h-6 text-blue-600" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-gray-400" />
              )}
              <span className="font-medium text-gray-900">Batch Revision Mode</span>
            </div>
            <span className="text-sm text-gray-600">
              {batchMode ? 'Revise multiple ICPs with same instructions' : 'Revise single ICP'}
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
                AI Revision
              </h3>
              <div className="space-y-4">
                {batchMode && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-medium text-gray-900">Select ICPs for Batch Revision</h4>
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
                        Please select at least one ICP to revise
                      </div>
                    )}
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Revision Instructions
                  </label>
                  <textarea
                    value={editInstructions}
                    onChange={(e) => setEditInstructions(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={batchMode ? "Describe how you'd like to revise the selected ICPs..." : "Describe how you'd like to revise this ICP..."}
                  />
                </div>
                 <button
                   onClick={handleUpdate}
                   disabled={conversationalLoading || !editInstructions.trim() || (batchMode && selectedICPs.length === 0)}
                   className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                 >
                   {conversationalLoading ? (
                     <>
                       <Loader2 className="w-4 h-4 animate-spin" />
                       {batchMode ? 'Revising ICPs...' : 'Revising...'}
                     </>
                   ) : (
                     <>
                       <Save className="w-4 h-4" />
                       {batchMode ? `Revise ${selectedICPs.length} ICPs` : 'Revise ICP'}
                     </>
                   )}
                 </button>
              </div>
            </div>
          )}
          
          {batchResults && (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Batch Revision Results ({batchResults.totalRevised})
              </h3>
              
              <div className="space-y-4">
                {batchResults.icps && batchResults.icps.length > 0 ? (
                  batchResults.icps.map((result, index) => {
                    const icpData = availableICPs.find(icp => icp.id === selectedICPs[index]);
                    return (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">
                            ICP #{icpData?.id || 'Unknown'} - {icpData?.description?.substring(0, 40) || 'No description available'}...
                          </h4>
                          <div className="text-sm text-green-600 font-medium">
                            {result?.confidence || 0}% confidence
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Revised Description</label>
                            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-900 whitespace-pre-wrap">
                              {result?.icp?.description || 'No description available'}
                            </div>
                          </div>
                          
                          {result?.icp?.adjustedDescription && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Adjusted Description</label>
                              <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-900 whitespace-pre-wrap">
                                {result.icp.adjustedDescription}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No revision results available
                  </div>
                )}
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
