import { useState, useCallback, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Users, 
  Vote, 
  MapPin, 
  TrendingUp,
  Flag,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import CandidateCard from '../components/CandidateCard';
import { SkeletonGrid, SkeletonList, SkeletonHero, SkeletonFilterBar } from '../components/Skeleton';
import { useCandidates, useStats } from '../hooks/useCandidates';
import { usePagination, useInfiniteScroll } from '../hooks/useVirtualScroll';
import { useDebounce } from '../hooks/useDebounce';
import { states, cn, formatNumber } from '../utils';

const ITEMS_PER_PAGE = 24;

// Animated Counter Component
function AnimatedNumber({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useMemo(() => {
    let startTime: number;
    let animationFrame: number;
    
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(easeOutQuart * value));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };
    
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);
  
  return <span>{formatNumber(displayValue)}</span>;
}

export default function Candidates() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [selectedState, setSelectedState] = useState<number | null>(null);
  const [selectedParty, setSelectedParty] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [showHero, setShowHero] = useState(true);

  const { candidates: allCandidates, loading: initialLoading, error } = useCandidates({
    state: selectedState || undefined,
    party: selectedParty || undefined,
    search: debouncedSearch || undefined,
  });

  const { stats, loading: statsLoading } = useStats();

  const {
    displayedItems,
    hasMore,
    loading: paginationLoading,
    loadMore,
  } = usePagination(allCandidates, ITEMS_PER_PAGE);

  const loadMoreRef = useInfiniteScroll(
    useCallback(() => {
      if (hasMore && !paginationLoading) {
        loadMore();
      }
    }, [hasMore, paginationLoading, loadMore]),
    { rootMargin: '100px' }
  );

  const parties = Array.from(new Set(allCandidates.map(c => c.party))).sort();

  const totalCandidates = allCandidates.length;
  const totalVotes = stats?.totalVotes?.[0]?.count || 0;
  const totalLikes = stats?.totalLikes?.[0]?.count || 0;

  return (
    <div className="animate-fadeIn min-h-screen bg-gray-50">
      {/* Compact Hero Banner */}
      {showHero && (
        <div className="relative bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 overflow-hidden">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '32px 32px'
            }} />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              {/* Left: Title */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <Flag className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-white/80 text-sm font-medium">Nepal Election Commission</span>
                </div>
                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-1">
                  Nepal Election 2082
                </h1>
                <p className="text-white/80 text-base">
                  प्रतिनिधि सभा निर्वाचन २०८२ <span className="mx-2 text-white/50">|</span> House of Representatives Election
                </p>
              </div>

              {/* Right: Compact Stats */}
              <div className="flex items-center gap-3 lg:gap-6">
                {/* Candidates */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Users className="w-4 h-4 text-blue-300" />
                    <span className="text-2xl lg:text-3xl font-bold text-white">
                      {!statsLoading ? <AnimatedNumber value={totalCandidates || 3406} /> : '3,406'}
                    </span>
                  </div>
                  <p className="text-white/60 text-xs">Candidates</p>
                </div>

                <div className="h-10 w-px bg-white/20 hidden sm:block" />

                {/* Votes */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Vote className="w-4 h-4 text-pink-300" />
                    <span className="text-2xl lg:text-3xl font-bold text-white">
                      {!statsLoading ? <AnimatedNumber value={totalVotes} /> : '0'}
                    </span>
                  </div>
                  <p className="text-white/60 text-xs">Popularity Votes</p>
                </div>

                <div className="h-10 w-px bg-white/20 hidden sm:block" />

                {/* Provinces */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <MapPin className="w-4 h-4 text-amber-300" />
                    <span className="text-2xl lg:text-3xl font-bold text-white">7</span>
                  </div>
                  <p className="text-white/60 text-xs">Provinces</p>
                </div>

                <div className="h-10 w-px bg-white/20 hidden sm:block" />

                {/* Constituencies */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <TrendingUp className="w-4 h-4 text-emerald-300" />
                    <span className="text-2xl lg:text-3xl font-bold text-white">165</span>
                  </div>
                  <p className="text-white/60 text-xs">Constituencies</p>
                </div>

                {/* Hide Button */}
                <button
                  onClick={() => setShowHero(false)}
                  className="ml-4 p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  title="Hide banner"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Bar (when hero hidden) */}
      {!showHero && (
        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 py-2">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-bold text-white">Nepal Election 2082</h1>
              <span className="text-white/60 text-sm hidden sm:inline">प्रतिनिधि सभा निर्वाचन २०८२</span>
            </div>
            <button
              onClick={() => setShowHero(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-all text-sm"
            >
              <span>Show stats</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidates, parties, or districts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {/* Controls */}
            <div className="flex items-center gap-3">
              {/* Province Filter */}
              <select
                value={selectedState || ''}
                onChange={(e) => setSelectedState(e.target.value ? parseInt(e.target.value) : null)}
                className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">All Provinces</option>
                {states.map(state => (
                  <option key={state.id} value={state.id}>
                    {state.id}. {state.name}
                  </option>
                ))}
              </select>

              {/* Party Filter */}
              <select
                value={selectedParty}
                onChange={(e) => setSelectedParty(e.target.value)}
                className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm hidden md:block"
              >
                <option value="">All Parties</option>
                {parties.map(party => (
                  <option key={party} value={party}>
                    {party.length > 30 ? party.slice(0, 30) + '...' : party}
                  </option>
                ))}
              </select>

              {/* Filter Toggle (Mobile) */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-all lg:hidden",
                  showFilters 
                    ? "bg-blue-50 border-blue-300 text-blue-700" 
                    : "border-gray-300 hover:bg-gray-50"
                )}
              >
                <Filter className="w-4 h-4" />
                <span className="text-sm">Filters</span>
              </button>

              {/* View Toggle */}
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "p-2.5 transition-colors",
                    viewMode === 'grid' ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
                  )}
                >
                  <Grid3X3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "p-2.5 transition-colors",
                    viewMode === 'list' ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
                  )}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Mobile Expanded Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 lg:hidden">
              <div className="grid grid-cols-1 gap-3">
                <select
                  value={selectedParty}
                  onChange={(e) => setSelectedParty(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Parties</option>
                  {parties.map(party => (
                    <option key={party} value={party}>
                      {party.length > 40 ? party.slice(0, 40) + '...' : party}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Results Count & Clear */}
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-semibold text-gray-900">{displayedItems.length}</span> of{' '}
              <span className="font-semibold text-gray-900">{totalCandidates.toLocaleString()}</span> candidates
            </p>
            {(selectedState || selectedParty || search) && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedState(null);
                  setSelectedParty('');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Selected Province Indicator */}
        {selectedState && (
          <div className="mb-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full">
            <span className="text-blue-900 font-medium">
              {states.find(s => s.id === selectedState)?.name}
            </span>
            <button
              onClick={() => setSelectedState(null)}
              className="text-blue-600 hover:text-blue-800"
            >
              <ChevronUp className="w-4 h-4 rotate-90" />
            </button>
          </div>
        )}

        {/* Candidates Grid/List */}
        {initialLoading ? (
          viewMode === 'grid' ? (
            <SkeletonGrid count={24} />
          ) : (
            <SkeletonList count={12} />
          )
        ) : error ? (
          <div className="text-center py-16">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md mx-auto">
              <p className="text-red-600 font-medium">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm text-red-600 hover:text-red-800 underline"
              >
                Retry
              </button>
            </div>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 max-w-md mx-auto">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No candidates found</h3>
              <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedState(null);
                  setSelectedParty('');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedItems.map((candidate) => (
              <CandidateCard key={candidate.candidate_id} candidate={candidate} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedItems.map((candidate) => (
              <CandidateCard key={candidate.candidate_id} candidate={candidate} />
            ))}
          </div>
        )}

        {/* Load More */}
        {hasMore && !initialLoading && (
          <div
            ref={loadMoreRef}
            className="flex justify-center py-12"
          >
            {paginationLoading ? (
              <div className="flex items-center gap-2 text-gray-500">
                <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-blue-600 animate-spin" />
                <span>Loading more candidates...</span>
              </div>
            ) : (
              <button
                onClick={loadMore}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl font-medium"
              >
                Load More ({allCandidates.length - displayedItems.length} remaining)
              </button>
            )}
          </div>
        )}

        {/* End Message */}
        {!hasMore && displayedItems.length > 0 && !initialLoading && (
          <div className="text-center py-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-full">
              <Sparkles className="w-4 h-4 text-green-600" />
              <span className="text-green-700 font-medium">
                All {displayedItems.length} candidates loaded
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
