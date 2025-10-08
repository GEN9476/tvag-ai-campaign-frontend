import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Plus, Loader2, Bot, User, Sparkles, CheckCircle, Hash, Eye } from 'lucide-react';
import { icpService } from '../../api/icpService';
import { clientService } from '../../api/clientService';
import type { Client } from '../../types/client';
import type { CreateICPRequest, AIGenerateResponse } from '../../types/icp';
import LoadingSpinner from '../../components/LoadingSpineer';

const ICPGeneration = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedICPs, setGeneratedICPs] = useState<AIGenerateResponse | null>(null);
  const [generationMode, setGenerationMode] = useState<'manual' | 'ai'>('manual');
  const [numberOfICPs, setNumberOfICPs] = useState(3);
  const [existingICPsCount, setExistingICPsCount] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateICPRequest>();

  useEffect(() => {
    if (clientId) {
      fetchClient();
    }
  }, [clientId]);

  const fetchClient = async () => {
    try {
      setLoading(true);
      const data = await clientService.getClient(parseInt(clientId!));
      setClient(data);
      
      // Fetch existing ICPs count for guardrails
      const existingICPs = await icpService.getICPsByClient(data.id);
      setExistingICPsCount(existingICPs.length);
      
      reset({
        version: 1,
        status: 'draft',
        agencyId: data.agencyId,
        clientId: data.id,
        description: `Ideal Customer Profile for ${data.company}:
        
Industry: ${data.industry}
Primary Offer: ${data.primaryOffer}
Target Market: ${data.targetMarket}
${data.additionalContext ? `Additional Context: ${data.additionalContext}` : ''}`
      });
    } catch (err) {
      setError('Failed to fetch client details');
      console.error('Error fetching client:', err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: CreateICPRequest) => {
    if (!clientId) return;

    try {
      setCreating(true);
      setError(null);

      await icpService.createICP(data);
      navigate(`/clients/${clientId}/icps`);
    } catch (err) {
      setError('Failed to create ICP. Please try again.');
      console.error('Error creating ICP:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleAIGeneration = async () => {
    if (!clientId || !client) return;

    const maxICPsPerGeneration = 5;
    const maxICPsPerClient = 20;
    
    if (numberOfICPs > maxICPsPerGeneration) {
      setError(`Maximum ${maxICPsPerGeneration} ICPs allowed per generation`);
      return;
    }
    
    if (existingICPsCount + numberOfICPs > maxICPsPerClient) {
      setError(`Maximum ${maxICPsPerClient} ICPs allowed per client. Currently have ${existingICPsCount}, trying to generate ${numberOfICPs}`);
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      const result = await icpService.generateICP({
        clientId: parseInt(clientId),
        agencyId: client.agencyId,
        numberOfICPs: numberOfICPs,
        industry: client.industry,
        context: `Company: ${client.company}, Industry: ${client.industry}, Primary Offer: ${client.primaryOffer}, Target Market: ${client.targetMarket}`
      });
      console.log("generateICP ::", result);

      setGeneratedICPs(result);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to generate ICPs. Please try again.');
      console.error('Error generating ICPs:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleAcceptAll = async () => {
    if (!generatedICPs || !clientId) return;

    try {
      setCreating(true);
      setError(null);
      for (const generatedICP of generatedICPs.icps) {
        console.log("generatedICP ::", generatedICP);
        await icpService.createICP({
          version: generatedICP.version,
          status: generatedICP.status,
          agencyId: generatedICP.agencyId,
          clientId: generatedICP.clientId,
          description: generatedICP.description,
          adjustedDescription: generatedICP.adjustedDescription
        });
      }

      navigate(`/clients/${clientId}/icps`);
    } catch (err) {
      setError('Failed to create ICPs. Please try again.');
      console.error('Error creating ICPs:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleReviewICPs = () => {
    if (!generatedICPs) return;
    
    navigate(`/clients/${clientId}/icps/review`, {
      state: {
        generatedICPs: generatedICPs.icps,
        fromGeneration: true
      }
    });
  };

  if (loading) return <LoadingSpinner />;

  if (error && !client) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(`/clients/${clientId}/icps`)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New ICP</h1>
          <p className="text-gray-600">for {client?.company}</p>
        </div>
      </div>
      <div className="mb-8">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            onClick={() => setGenerationMode('manual')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
              generationMode === 'manual'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <User className="w-4 h-4" />
            Manual Creation
          </button>
          <button
            onClick={() => setGenerationMode('ai')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
              generationMode === 'ai'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Bot className="w-4 h-4" />
            AI Generation
          </button>
        </div>
      </div>
      {generationMode === 'ai' && (
        <div className="space-y-6">
          {!generatedICPs ? (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Bot className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">AI-Generated ICPs</h2>
                  <p className="text-gray-600">Let AI create multiple ideal customer profiles based on client information.</p>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Client Context</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Company: <span className="font-medium">{client?.company}</span></p>
                    <p className="text-gray-600">Industry: <span className="font-medium">{client?.industry}</span></p>
                  </div>
                  <div>
                    <p className="text-gray-600">Primary Offer: <span className="font-medium">{client?.primaryOffer}</span></p>
                    <p className="text-gray-600">Target Market: <span className="font-medium">{client?.targetMarket}</span></p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Existing ICPs:</span>
                    <span className="font-medium">{existingICPsCount}/20</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(existingICPsCount / 20) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of ICPs to Generate
                </label>
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-gray-400" />
                  <select
                    value={numberOfICPs}
                    onChange={(e) => setNumberOfICPs(parseInt(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={1}>1 ICP</option>
                    <option value={2}>2 ICPs</option>
                    <option value={3}>3 ICPs</option>
                    <option value={4}>4 ICPs</option>
                    <option value={5}>5 ICPs (Max)</option>
                  </select>
                </div>
                <p className="text-xs text-gray-500 mt-1">Maximum 5 ICPs per generation</p>
                {existingICPsCount + numberOfICPs > 20 && (
                  <p className="text-xs text-red-500 mt-1">
                    ⚠️ This would exceed the 20 ICP limit per client
                  </p>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                  {error}
                </div>
              )}

              <button
                onClick={handleAIGeneration}
                disabled={generating || existingICPsCount + numberOfICPs > 20}
                className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating {numberOfICPs} ICP{numberOfICPs > 1 ? 's' : ''}...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate {numberOfICPs} ICP{numberOfICPs > 1 ? 's' : ''} with AI
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Generated ICPs</h2>
                      <p className="text-gray-600">AI has created {generatedICPs.totalGenerated} ideal customer profile{generatedICPs.totalGenerated > 1 ? 's' : ''} for you.</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Remaining Quota</div>
                    <div className="text-2xl font-bold text-blue-600">{generatedICPs.remainingQuota}</div>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {
                    !generatedICPs.icps || generatedICPs.icps.length === 0 ? (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <p className="text-gray-600">No ICPs generated</p>
                      </div>
                    ) : (
                      generatedICPs.icps.map((generatedICP:any, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-medium text-gray-900">ICP #{index + 1}</h3>
                          </div>
                          
                          <div className="mb-3">
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Description</h4>
                            <div className="bg-gray-50 rounded p-3 max-h-32 overflow-y-auto">
                              <pre className="whitespace-pre-wrap text-xs text-gray-700">
                                {generatedICP?.description || 'No description available'}
                              </pre>
                            </div>
                          </div>
                          
                        </div>
                      ))
                    )
                  }
                </div>
                {generatedICPs?.suggestions && generatedICPs.suggestions.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-1">Suggestions</h4>
                              <ul className="space-y-1">
                                {generatedICPs.suggestions.slice(0, 2).map((suggestion, suggestionIndex) => (
                                  <li key={suggestionIndex} className="flex items-start gap-1 text-xs text-gray-600">
                                    <span className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                                    {suggestion}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={handleReviewICPs}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                    Review & Edit ICPs
                  </button>
                  <button
                    onClick={handleAcceptAll}
                    disabled={creating}
                    className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                  >
                    {creating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Accept All ICPs
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setGeneratedICPs(null)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {generationMode === 'manual' && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Plus className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Create Ideal Customer Profile</h2>
                <p className="text-gray-600">Define the ideal customer profile for this client.</p>
              </div>
            </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Version *
                </label>
                <input
                  type="number"
                  {...register('version', { required: 'Version is required', valueAsNumber: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
                {errors.version && (
                  <p className="mt-1 text-sm text-red-600">{errors.version.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status *
                </label>
                <select
                  {...register('status', { required: 'Status is required' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="review">Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                {...register('description', { required: 'Description is required' })}
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe the ideal customer profile..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adjusted Description (Optional)
              </label>
              <textarea
                {...register('adjustedDescription')}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Any adjustments or refinements to the description..."
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => navigate(`/clients/${clientId}/icps`)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
              >
                {creating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Create ICP
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
      )}

      <div className="mt-6 bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">Client Information Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Company: <span className="font-medium">{client?.company}</span></p>
            <p className="text-gray-600">Industry: <span className="font-medium">{client?.industry}</span></p>
          </div>
          <div>
            <p className="text-gray-600">Primary Offer: <span className="font-medium">{client?.primaryOffer}</span></p>
            <p className="text-gray-600">Target Market: <span className="font-medium">{client?.targetMarket}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ICPGeneration;
