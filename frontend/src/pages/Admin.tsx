import { useState, useEffect } from 'react';
import { Lock, Unlock, Save, Search, CheckCircle, AlertCircle, Download, Upload } from 'lucide-react';
import { adminApi } from '../api';
import { useCandidates } from '../hooks/useCandidates';
import { getPartyColor, cn, formatNumber, states } from '../utils';

const STATUS_OPTIONS = [
  { value: 'counting', label: 'Counting' },
  { value: 'leading', label: 'Leading' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState<number | null>(null);
  const [editingCandidates, setEditingCandidates] = useState<Record<number, { votes: number; status: string }>>({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { candidates, loading } = useCandidates({
    state: selectedState || undefined,
    search: search || undefined,
  });

  // Check if already logged in
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    
    try {
      const result = await adminApi.login(username, password);
      localStorage.setItem('adminToken', result.token);
      setIsLoggedIn(true);
      setUsername('');
      setPassword('');
    } catch (err: any) {
      setLoginError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
  };

  const handleVoteChange = (candidateId: number, votes: number) => {
    setEditingCandidates(prev => ({
      ...prev,
      [candidateId]: { ...prev[candidateId], votes }
    }));
  };

  const handleStatusChange = (candidateId: number, status: string) => {
    setEditingCandidates(prev => ({
      ...prev,
      [candidateId]: { ...prev[candidateId], status }
    }));
  };

  const handleSaveSingle = async (candidateId: number) => {
    const edit = editingCandidates[candidateId];
    if (!edit) return;

    try {
      setSaveLoading(true);
      await adminApi.updateResult(candidateId, edit.votes, edit.status);
      setSaveMessage({ type: 'success', text: 'Result updated successfully!' });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err: any) {
      setSaveMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleSaveAll = async () => {
    const results = Object.entries(editingCandidates).map(([id, data]) => ({
      candidate_id: parseInt(id),
      live_votes: data.votes,
      status: data.status,
    }));

    if (results.length === 0) {
      setSaveMessage({ type: 'error', text: 'No changes to save' });
      return;
    }

    try {
      setSaveLoading(true);
      await adminApi.updateResultsBulk(results);
      setSaveMessage({ type: 'success', text: `${results.length} results updated successfully!` });
      setEditingCandidates({});
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err: any) {
      setSaveMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(candidates, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `candidates-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
              <p className="text-gray-600 mt-1">Enter credentials to manage election results</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="admin"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••"
                />
              </div>

              {loginError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-sm text-red-700">{loginError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className={cn(
                  "w-full py-2 px-4 rounded-lg font-medium text-white transition-colors",
                  loginLoading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                )}
              >
                {loginLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-4">
              Default: admin / admin123
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-3">
              <Unlock className="w-6 h-6 text-green-400" />
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-gray-400 text-sm">Manage election results and data</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleExportData}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Status Message */}
        {saveMessage && (
          <div className={cn(
            "mb-6 p-4 rounded-lg flex items-center space-x-2",
            saveMessage.type === 'success' ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
          )}>
            {saveMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <p className={saveMessage.type === 'success' ? "text-green-700" : "text-red-700"}>
              {saveMessage.text}
            </p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={selectedState || ''}
              onChange={(e) => setSelectedState(e.target.value ? parseInt(e.target.value) : null)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Provinces</option>
              {states.map(state => (
                <option key={state.id} value={state.id}>
                  {state.id}. {state.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Save All Button */}
        {Object.keys(editingCandidates).length > 0 && (
          <div className="mb-6 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800">
              You have unsaved changes for {Object.keys(editingCandidates).length} candidate(s)
            </p>
            <button
              onClick={handleSaveAll}
              disabled={saveLoading}
              className={cn(
                "flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors",
                saveLoading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              )}
            >
              <Save className="w-4 h-4" />
              <span>{saveLoading ? 'Saving...' : 'Save All Changes'}</span>
            </button>
          </div>
        )}

        {/* Candidates Table */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Candidate
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Party
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Constituency
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Live Votes
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {candidates.map((candidate) => (
                    <tr key={candidate.candidate_id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            src={candidate.photo_path ? `/media/${candidate.photo_path}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=32`}
                            alt={candidate.name}
                            className="h-8 w-8 rounded-full"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=32`;
                            }}
                          />
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">{candidate.name}</p>
                            <p className="text-xs text-gray-500">ID: {candidate.candidate_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white"
                          style={{ backgroundColor: getPartyColor(candidate.party) }}
                        >
                          {candidate.party.length > 25 ? candidate.party.slice(0, 25) + '...' : candidate.party}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {candidate.district} - Constituency {candidate.constituency_name}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="number"
                          defaultValue={candidate.live_votes || 0}
                          onChange={(e) => handleVoteChange(candidate.candidate_id, parseInt(e.target.value) || 0)}
                          className="w-32 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <select
                          defaultValue={candidate.status || 'counting'}
                          onChange={(e) => handleStatusChange(candidate.candidate_id, e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                        >
                          {STATUS_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        {editingCandidates[candidate.candidate_id] && (
                          <button
                            onClick={() => handleSaveSingle(candidate.candidate_id)}
                            disabled={saveLoading}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-blue-600 hover:bg-blue-700"
                          >
                            Save
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
