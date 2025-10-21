import { useState, useEffect } from 'react';
import { agencyService, Agency } from '../api/agencyService';
import LoadingSpinner from './LoadingSpineer';

interface AgencyDropdownProps {
  value?: string;
  onChange: (agencyId: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string;
}

const AgencyDropdown: React.FC<AgencyDropdownProps> = ({
  value,
  onChange,
  placeholder = "Select an agency",
  className = "",
  required = false,
  error: errorProp
}) => {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAgencies();
  }, []);

  const fetchAgencies = async () => {
    try {
      setLoading(true);
      const data = await agencyService.getAgencies();
      setAgencies(data);
    } catch (err: any) {
      setError('Failed to fetch agencies');
      console.error('Error fetching agencies:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading agencies..." />;
  }

  if (error) {
    return (
      <div className="text-red-600 text-sm">
        {error}
      </div>
    );
  }

  return (
    <div>
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${className}`}
        required={required}
      >
        <option value="">{placeholder}</option>
        {agencies.map((agency) => (
          <option key={agency.id} value={agency.id}>
            {agency.username} - {agency.name}
          </option>
        ))}
      </select>
      {errorProp && (
        <p className="mt-1 text-sm text-red-600">{errorProp}</p>
      )}
    </div>
  );
};

export default AgencyDropdown;
