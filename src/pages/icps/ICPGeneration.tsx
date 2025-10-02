import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Target, Loader2 } from 'lucide-react';
import { icpService } from '../../api/icpService';
import { clientService } from '../../api/clientService';
import type { Client } from '../../types/client';
import LoadingSpinner from '../../components/LoadingSpineer';

const ICPGeneration = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [numberOfICPs, setNumberOfICPs] = useState(3);
  const [context, setContext] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (clientId) {
      fetchClient();
    }
  }, [clientId]);

  const fetchClient = async () => {
    try {
      setLoading(true);
      const data = await clientService.getClient(clientId!);
      setClient(data);
      setContext(`Client: ${data.company}
Industry: ${data.industry}
Primary Offer: ${data.primaryOffer}
Target Market: ${data.targetMarket}
${data.notes ? `Additional Notes: ${data.notes}` : ''}`);
    } catch (err) {
      setError('Failed to fetch client details');
      console.error('Error fetching client:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!clientId) return;

    try {
      setGenerating(true);
      setError(null);
      
      const generatedICPs = await icpService.generateICPs({
        clientId,
        numberOfICPs,
        context,
      });
      navigate(`/clients/${clientId}/icps/review`, { 
        state: { generatedICPs, fromGeneration: true } 
      });
    } catch (err) {
      setError('Failed to generate ICPs. Please try again.');
      console.error('Error generating ICPs:', err);
    } finally {
      setGenerating(false);
    }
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
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(`/clients/${clientId}/icps`)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Generate ICPs</h1>
          <p className="text-gray-600">for {client?.company}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">AI-Powered ICP Generation</h2>
            <p className="text-gray-600">Our AI will analyze your client information and generate targeted Ideal Customer Profiles.</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of ICPs to Generate
            </label>
            <select
              value={numberOfICPs}
              onChange={(e) => setNumberOfICPs(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={1}>1 ICP</option>
              <option value={2}>2 ICPs</option>
              <option value={3}>3 ICPs</option>
              <option value={4}>4 ICPs</option>
              <option value={5}>5 ICPs</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">
              The AI will determine the optimal number based on your target market and services offered.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Context (Optional)
            </label>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              rows={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Provide any additional context that might help generate better ICPs..."
            />
            <p className="mt-1 text-sm text-gray-500">
              Include specific campaign goals, market insights, or any other relevant information.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 mb-2">What the AI will generate:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Detailed demographic profiles</li>
              <li>• Psychographic characteristics</li>
              <li>• Behavioral patterns and preferences</li>
              <li>• Pain points and motivations</li>
              <li>• Buying decision processes</li>
            </ul>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-4">
            <button
              onClick={() => navigate(`/clients/${clientId}/icps`)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate ICPs
                </>
              )}
            </button>
          </div>
        </div>
      </div>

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
