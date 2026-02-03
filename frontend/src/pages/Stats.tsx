import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Users, Vote, Heart, ThumbsDown, Award, RefreshCw } from 'lucide-react';
import { useStats } from '../hooks/useCandidates';
import { usePolling, useNetworkStatus } from '../hooks/usePolling';
import { SkeletonStats } from '../components/Skeleton';
import { getPartyColor, formatNumber } from '../utils';

export default function Stats() {
  const { stats, loading, error, refetch } = useStats();
  const [activeTab, setActiveTab] = useState<'overview' | 'parties' | 'candidates'>('overview');
  const isOnline = useNetworkStatus();

  // Set up polling for real-time stats updates (every 60 seconds)
  const handlePoll = useCallback(async () => {
    await refetch();
  }, [refetch]);

  usePolling(handlePoll, {
    interval: 60000, // 60 seconds
    enabled: isOnline,
    onError: (err) => {
      console.error('Stats polling error:', err);
    },
  });

  if (loading) {
    return <SkeletonStats />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  const partyData = stats?.parties?.map((p: any) => ({
    name: p.party.length > 20 ? p.party.slice(0, 20) + '...' : p.party,
    fullName: p.party,
    count: p.count,
    color: getPartyColor(p.party),
  })) || [];

  const stateData = stats?.states?.map((s: any) => ({
    name: s.state_name,
    candidates: s.count,
  })) || [];

  return (
    <div className="animate-fadeIn">
      {/* Header */}
       <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
             <div>
               <h1 className="text-3xl font-bold flex items-center">
                 <TrendingUp className="w-8 h-8 mr-3" />
                 Election Statistics
               </h1>
               <p className="text-purple-200 mt-2">
                 Comprehensive analytics and insights
               </p>
             </div>
             <button
               onClick={() => refetch()}
               className="mt-4 sm:mt-0 flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
               title="Refresh statistics"
             >
               <RefreshCw className="w-4 h-4" />
               <span className="text-sm font-medium">Refresh</span>
             </button>
           </div>
         </div>
       </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          {['overview', 'parties', 'candidates'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <Users className="w-8 h-8 text-blue-500 mb-3" />
                <p className="text-3xl font-bold text-gray-900">
                  {formatNumber(stats?.totalCandidates?.[0]?.count || 0)}
                </p>
                <p className="text-sm text-gray-600">Total Candidates</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <Vote className="w-8 h-8 text-green-500 mb-3" />
                <p className="text-3xl font-bold text-gray-900">
                  {formatNumber(stats?.totalVotes?.[0]?.count || 0)}
                </p>
                <p className="text-sm text-gray-600">Popularity Votes</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <Heart className="w-8 h-8 text-red-500 mb-3" />
                <p className="text-3xl font-bold text-gray-900">
                  {formatNumber(stats?.totalLikes?.[0]?.count || 0)}
                </p>
                <p className="text-sm text-gray-600">Total Likes</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <ThumbsDown className="w-8 h-8 text-orange-500 mb-3" />
                <p className="text-3xl font-bold text-gray-900">
                  {formatNumber(stats?.totalDislikes?.[0]?.count || 0)}
                </p>
                <p className="text-sm text-gray-600">Total Dislikes</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Candidates by Province</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stateData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="candidates" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Party Distribution (Top 8)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={partyData.slice(0, 8)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                      >
                        {partyData.slice(0, 8).map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Parties Tab */}
        {activeTab === 'parties' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Party-wise Candidate Count</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Party
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Candidates
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Percentage
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats?.parties?.map((party: any, index: number) => {
                    const total = stats?.totalCandidates?.[0]?.count || 1;
                    const percentage = ((party.count / total) * 100).toFixed(1);
                    return (
                      <tr key={party.party} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div
                              className="w-4 h-4 rounded-full mr-3"
                              style={{ backgroundColor: getPartyColor(party.party) }}
                            />
                            <span className="text-sm font-medium text-gray-900">
                              {party.party}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                          {formatNumber(party.count)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                          <div className="flex items-center justify-end space-x-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className="h-2 rounded-full"
                                style={{
                                  width: `${percentage}%`,
                                  backgroundColor: getPartyColor(party.party),
                                }}
                              />
                            </div>
                            <span>{percentage}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Top Candidates Tab */}
        {activeTab === 'candidates' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Award className="w-5 h-5 mr-2 text-yellow-500" />
                Top 10 Most Popular Candidates
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {stats?.topCandidates?.map((candidate: any, index: number) => (
                <Link
                  key={candidate.candidate_id}
                  to={`/candidates/${candidate.candidate_id}`}
                  className="flex items-center p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-4
                    ${index === 0 ? 'bg-yellow-400 text-yellow-900' :
                      index === 1 ? 'bg-gray-300 text-gray-700' :
                      index === 2 ? 'bg-orange-300 text-orange-800' :
                      'bg-gray-100 text-gray-500'}
                  `}>
                    {index + 1}
                  </div>
                  <img
                    src={candidate.photo_path ? `/media/${candidate.photo_path}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=48`}
                    alt={candidate.name}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=48`;
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{candidate.name}</p>
                    <p className="text-xs text-gray-500">{candidate.party}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-4">
                      <div className="text-green-600">
                        <span className="text-xs">👍</span>
                        <span className="text-sm font-semibold ml-1">{formatNumber(candidate.likes || 0)}</span>
                      </div>
                      <div className="text-red-600">
                        <span className="text-xs">👎</span>
                        <span className="text-sm font-semibold ml-1">{formatNumber(candidate.dislikes || 0)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Net: {formatNumber((candidate.likes || 0) - (candidate.dislikes || 0))}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
