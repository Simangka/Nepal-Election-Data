import { useState, useMemo, useCallback } from 'react';
import { Trophy, Medal, Award, MapPin, Users, RefreshCw, Clock } from 'lucide-react';
import ProvinceSelector from '../components/ProvinceSelector';
import { useResults } from '../hooks/useCandidates';
import { usePolling, useNetworkStatus } from '../hooks/usePolling';
import { states, getPartyColor, formatNumber, cn, getStatusColor } from '../utils';

export default function Results() {
  const [selectedState, setSelectedState] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'votes' | 'name' | 'party'>('votes');
  const [isPolling, setIsPolling] = useState(true);
  const isOnline = useNetworkStatus();

  const { results, loading, error, lastUpdated, refetch } = useResults({
    state: selectedState || undefined,
  });

  // Set up polling for real-time updates (every 30 seconds)
  const handlePoll = useCallback(async () => {
    await refetch();
  }, [refetch]);

  usePolling(handlePoll, {
    interval: 30000, // 30 seconds
    enabled: isPolling && isOnline,
    onError: (err) => {
      console.error('Polling error:', err);
    },
  });

  // Group results by constituency
  const constituencyResults = useMemo(() => {
    const grouped: Record<string, typeof results> = {};
    results.forEach(r => {
      const key = `${r.state_name} - ${r.district} - Constituency ${r.constituency_name}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(r);
    });
    return grouped;
  }, [results]);

  // Calculate winners by state
  const winnersByState = useMemo(() => {
    const winners: Record<number, string> = {};
    results.forEach(r => {
      if (r.rank === 1 && r.status === 'won') {
        winners[r.state_id] = r.party;
      }
    });
    return winners;
  }, [results]);

  // Party-wise seat count
  const partySeats = useMemo(() => {
    const counts: Record<string, number> = {};
    results.forEach(r => {
      if (r.rank === 1) {
        counts[r.party] = (counts[r.party] || 0) + 1;
      }
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [results]);

  return (
    <div className="animate-fadeIn">
      {/* Header */}
       <div className="bg-gradient-to-r from-green-600 to-green-700 text-white">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
             <div className="flex-1 min-w-0">
               <h1 className="text-xl font-bold flex items-center truncate">
                 <Trophy className="w-6 h-6 mr-2 flex-shrink-0" />
                 Live Election Results
               </h1>
             </div>
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Polling Toggle */}
                <button
                  onClick={() => setIsPolling(!isPolling)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    isPolling 
                      ? "bg-green-500/20 text-white hover:bg-green-500/30" 
                      : "bg-white/10 text-white/70 hover:bg-white/20"
                  )}
                  title={isPolling ? "Auto-refresh enabled" : "Auto-refresh disabled"}
                >
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    isPolling && isOnline ? "bg-green-400 animate-pulse" : "bg-gray-400"
                  )} />
                  <span className="hidden sm:inline">{isPolling ? "Live" : "Paused"}</span>
                </button>
                
                {/* Refresh Button */}
                <button
                  onClick={() => refetch()}
                  className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
                  title="Refresh now"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                
                {/* Last Updated */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg">
                  <Clock className="w-3.5 h-3.5 text-green-200" />
                  <span className="text-xs font-semibold">
                    {lastUpdated 
                      ? lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                      : new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
           </div>
         </div>
       </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Compact Filters & Standings */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Province Selector (Now more compact) */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 h-full">
              <ProvinceSelector
                onProvinceSelect={setSelectedState}
                selectedProvince={selectedState}
                compact={true}
              />
            </div>
          </div>

          {/* Party Summary (Mini version) */}
          <div className="lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 h-full">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold text-gray-900 flex items-center">
                  <Medal className="w-3.5 h-3.5 mr-1.5 text-yellow-500" />
                  Standings
                </h2>
                <span className="text-[9px] text-gray-400 font-bold uppercase">Top 5</span>
              </div>
              
              <div className="space-y-2">
                {partySeats.slice(0, 5).map(([party, seats]) => {
                  const totalSeats = partySeats.reduce((sum, [, s]) => sum + s, 0);
                  const percentage = totalSeats > 0 ? (seats / totalSeats) * 100 : 0;
                  
                  return (
                    <div key={party} className="group">
                      <div className="flex items-center justify-between text-[11px] mb-0.5">
                        <div className="flex items-center space-x-1 flex-1 min-w-0">
                          <div
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: getPartyColor(party) }}
                          />
                          <span className="font-semibold text-gray-700 truncate" title={party}>
                            {party}
                          </span>
                        </div>
                        <span className="font-bold text-gray-900 ml-1">{seats}</span>
                      </div>
                      <div className="h-1 bg-gray-50 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: getPartyColor(party)
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Results by Constituency */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500">{error}</p>
          </div>
        ) : Object.keys(constituencyResults).length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No results available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(constituencyResults).map(([constituency, candidates]) => {
              const sortedCandidates = [...candidates].sort((a, b) => {
                if (sortBy === 'votes') return (b.live_votes || 0) - (a.live_votes || 0);
                if (sortBy === 'name') return a.name.localeCompare(b.name);
                return a.party.localeCompare(b.party);
              });

              const totalVotes = sortedCandidates.reduce((sum, c) => sum + (c.live_votes || 0), 0);

              return (
                <div key={constituency} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  {/* Constituency Header */}
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-gray-900 flex items-center">
                          <MapPin className="w-4 h-4 mr-1.5 text-gray-500" />
                          {constituency}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatNumber(totalVotes)} total votes
                        </p>
                      </div>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="votes">Votes</option>
                        <option value="name">Name</option>
                        <option value="party">Party</option>
                      </select>
                    </div>
                  </div>

                  {/* Candidates List */}
                  <div className="divide-y divide-gray-100">
                    {sortedCandidates.map((candidate, index) => (
                      <div
                        key={candidate.candidate_id}
                        className={cn(
                          "px-4 py-2 flex items-center space-x-3",
                          index === 0 && "bg-yellow-50/50"
                        )}
                      >
                        {/* Rank */}
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
                          index === 0 ? "bg-yellow-400 text-yellow-900" :
                          index === 1 ? "bg-gray-300 text-gray-700" :
                          index === 2 ? "bg-orange-300 text-orange-800" :
                          "bg-gray-100 text-gray-500"
                        )}>
                          {index + 1}
                        </div>

                        {/* Photo */}
                        <img
                          src={candidate.photo_path ? `/media/${candidate.photo_path}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=48`}
                          alt={candidate.name}
                          className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=48`;
                          }}
                        />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-1.5">
                            <h4 className="text-xs font-semibold text-gray-900 truncate">
                              {candidate.name}
                            </h4>
                            {candidate.status && (
                              <span className={cn(
                                "px-1.5 py-0.5 rounded text-[9px] font-medium text-white uppercase",
                                getStatusColor(candidate.status)
                              )}>
                                {candidate.status}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center mt-0.5 space-x-1.5">
                            <span
                              className="px-1.5 py-0.5 rounded text-white text-[10px] font-medium"
                              style={{ backgroundColor: getPartyColor(candidate.party) }}
                            >
                              {candidate.party.length > 15 ? candidate.party.slice(0, 15) + '..' : candidate.party}
                            </span>
                            {candidate.age && (
                              <span className="text-[10px] text-gray-500">
                                {candidate.age}y
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Votes */}
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-gray-900 leading-none">
                            {formatNumber(candidate.live_votes || 0)}
                          </p>
                          {totalVotes > 0 && (
                            <p className="text-[10px] text-gray-500 mt-0.5">
                              {((candidate.live_votes || 0) / totalVotes * 100).toFixed(1)}%
                            </p>
                          )}
                        </div>

                        {/* Vote Bar */}
                        <div className="w-24 hidden sm:block flex-shrink-0">
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${totalVotes > 0 ? ((candidate.live_votes || 0) / totalVotes * 100) : 0}%`,
                                backgroundColor: getPartyColor(candidate.party)
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
