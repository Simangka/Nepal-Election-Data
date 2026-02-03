import { useState, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, MapPin, Users, Award, GraduationCap, User as UserIcon } from 'lucide-react';
import { candidateApi } from '../api';
import type { Candidate } from '../types';
import { getPartyColor, formatNumber, cn, getContrastTextColor } from '../utils';

interface CandidateCardProps {
  candidate: Candidate;
  onVote?: (candidateId: number, type: 'like' | 'dislike') => void;
  showResults?: boolean;
}

// Lazy loading image component with placeholder
function LazyCandidateImage({ src, alt, onError }: { src: string; alt: string; onError?: () => void }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (hasError && onError) {
    onError();
    return null;
  }

  return (
    <div className="relative w-20 h-20 flex-shrink-0">
      {/* Placeholder */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 rounded-full bg-gray-200 animate-pulse flex items-center justify-center">
          <UserIcon className="w-8 h-8 text-gray-400" />
        </div>
      )}
      
      {/* Actual Image */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn(
          "w-20 h-20 rounded-full object-cover border-2 border-gray-200 flex-shrink-0 transition-opacity duration-300",
          isLoaded ? 'opacity-100' : 'opacity-0'
        )}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />
    </div>
  );
}

// Memoized component to prevent unnecessary re-renders
function CandidateCard({ candidate, onVote, showResults = false }: CandidateCardProps) {
  const [likes, setLikes] = useState(candidate.likes || 0);
  const [dislikes, setDislikes] = useState(candidate.dislikes || 0);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleVote = useCallback(async (type: 'like' | 'dislike') => {
    if (voting) return;
    
    try {
      setVoting(true);
      setError(null);
      const result = await candidateApi.vote(candidate.candidate_id, type);
      setLikes(result.likes);
      setDislikes(result.dislikes);
      onVote?.(candidate.candidate_id, type);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to vote');
    } finally {
      setVoting(false);
    }
  }, [candidate.candidate_id, onVote, voting]);

  const photoUrl = candidate.photo_path && !imgError
    ? `/media/${candidate.photo_path}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=128`;

  const partyColor = getPartyColor(candidate.party);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden card-hover border border-gray-200">
      {/* Header with party color */}
      <div 
        className="h-2"
        style={{ backgroundColor: partyColor }}
      />
      
      <div className="p-4">
        <div className="flex items-start space-x-4">
          {/* Photo with lazy loading */}
          <Link to={`/candidates/${candidate.candidate_id}`}>
            <LazyCandidateImage 
              src={photoUrl} 
              alt={candidate.name}
              onError={() => setImgError(true)}
            />
          </Link>
          
          <div className="flex-1 min-w-0">
            <Link to={`/candidates/${candidate.candidate_id}`}>
              <h3 className="text-lg font-semibold text-gray-900 hover:text-nepal-blue transition-colors truncate">
                {candidate.name}
              </h3>
            </Link>
            
            <div className="flex items-center space-x-2 mt-1">
              <span 
                className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-black text-gray-900 shadow-sm"
                style={{ 
                  backgroundColor: partyColor,
                }}
              >
                {candidate.party.length > 16 ? candidate.party.slice(0, 16) + '...' : candidate.party}
              </span>
              
              {showResults && candidate.status && (
                <span className={cn(
                  "px-2 py-0.5 rounded text-xs font-medium text-white",
                  candidate.status === 'won' ? 'bg-green-500' :
                  candidate.status === 'leading' ? 'bg-blue-500' :
                  candidate.status === 'lost' ? 'bg-red-500' :
                  'bg-yellow-500'
                )}>
                  {candidate.status.toUpperCase()}
                </span>
              )}
            </div>
            
            <div className="flex items-center text-xs text-gray-500 mt-2 space-x-3">
              <span className="flex items-center">
                <MapPin className="w-3 h-3 mr-1" />
                {candidate.district}
              </span>
              <span className="flex items-center">
                <Users className="w-3 h-3 mr-1" />
                {candidate.age} yrs
              </span>
              {candidate.qualification && (
                <span className="flex items-center">
                  <GraduationCap className="w-3 h-3 mr-1" />
                  {candidate.qualification}
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Live Results */}
        {showResults && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-nepal-gold" />
                <span className="text-sm font-medium text-gray-700">Live Votes:</span>
              </div>
              <span className="text-lg font-bold text-nepal-blue">
                {formatNumber(candidate.live_votes || 0)}
              </span>
            </div>
            {candidate.rank && (
              <div className="mt-2 text-xs text-gray-500">
                Rank #{candidate.rank} in constituency {candidate.constituency_name}
              </div>
            )}
          </div>
        )}
        
        {/* Popularity Voting */}
        {!showResults && (
          <div className="mt-4">
            {error && (
              <p className="text-xs text-red-500 mb-2">{error}</p>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleVote('like')}
                  disabled={voting}
                  className={cn(
                    "flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                    "bg-green-100 text-green-700 hover:bg-green-200",
                    voting && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>{formatNumber(likes)}</span>
                </button>
                
                <button
                  onClick={() => handleVote('dislike')}
                  disabled={voting}
                  className={cn(
                    "flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                    "bg-red-100 text-red-700 hover:bg-red-200",
                    voting && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>{formatNumber(dislikes)}</span>
                </button>
              </div>
              
              <div className="text-xs text-gray-500">
                Constituency {candidate.constituency_name}
              </div>
            </div>
            
            {/* Popularity bar */}
            <div className="mt-3">
              <div className="flex h-2 rounded-full overflow-hidden bg-gray-200">
                {likes + dislikes > 0 ? (
                  <>
                    <div 
                      className="bg-green-500 transition-all duration-500"
                      style={{ width: `${(likes / (likes + dislikes)) * 100}%` }}
                    />
                    <div 
                      className="bg-red-500 transition-all duration-500"
                      style={{ width: `${(dislikes / (likes + dislikes)) * 100}%` }}
                    />
                  </>
                ) : (
                  <div className="w-full bg-gray-300" />
                )}
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>{likes + dislikes > 0 ? Math.round((likes / (likes + dislikes)) * 100) : 0}% Like</span>
                <span>Total: {formatNumber(likes + dislikes)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Export memoized version
export default memo(CandidateCard, (prevProps, nextProps) => {
  // Only re-render if candidate data actually changed
  return prevProps.candidate.candidate_id === nextProps.candidate.candidate_id &&
         prevProps.candidate.likes === nextProps.candidate.likes &&
         prevProps.candidate.dislikes === nextProps.candidate.dislikes &&
         prevProps.candidate.live_votes === nextProps.candidate.live_votes &&
         prevProps.showResults === nextProps.showResults;
});