import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, GraduationCap, Heart, ThumbsUp, ThumbsDown, Award, Briefcase, User } from 'lucide-react';
import { useCandidate } from '../hooks/useCandidates';
import { useState } from 'react';
import { candidateApi } from '../api';
import { getPartyColor, formatNumber, cn } from '../utils';

export default function CandidateDetail() {
  const { id } = useParams<{ id: string }>();
  const { candidate, loading, error } = useCandidate(parseInt(id || '0'));
  const [likes, setLikes] = useState(candidate?.likes || 0);
  const [dislikes, setDislikes] = useState(candidate?.dislikes || 0);
  const [voting, setVoting] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);

  // Update local state when candidate data loads
  useState(() => {
    if (candidate) {
      setLikes(candidate.likes || 0);
      setDislikes(candidate.dislikes || 0);
    }
  });

  const handleVote = async (type: 'like' | 'dislike') => {
    if (!candidate || voting) return;
    
    try {
      setVoting(true);
      setVoteError(null);
      const result = await candidateApi.vote(candidate.candidate_id, type);
      setLikes(result.likes);
      setDislikes(result.dislikes);
    } catch (err: any) {
      setVoteError(err.response?.data?.error || 'Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <p className="text-red-500">{error || 'Candidate not found'}</p>
          <Link to="/" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
            ← Back to Candidates
          </Link>
        </div>
      </div>
    );
  }

  const photoUrl = candidate.photo_path 
    ? `/media/${candidate.photo_path}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=256`;

  const partyColor = getPartyColor(candidate.party);

  return (
    <div className="animate-fadeIn">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link
          to="/"
          className="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Candidates
        </Link>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Header Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
          {/* Party Color Bar */}
          <div className="h-4" style={{ backgroundColor: partyColor }} />
          
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
              {/* Photo */}
              <img
                src={photoUrl}
                alt={candidate.name}
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border-4 border-white shadow-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=random&size=256`;
                }}
              />
              
              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className="px-3 py-1 rounded-full text-sm font-medium text-white"
                    style={{ backgroundColor: partyColor }}
                  >
                    {candidate.party}
                  </span>
                  {candidate.status && (
                    <span className={cn(
                      "px-3 py-1 rounded-full text-sm font-medium text-white",
                      candidate.status === 'won' ? 'bg-green-500' :
                      candidate.status === 'leading' ? 'bg-blue-500' :
                      candidate.status === 'lost' ? 'bg-red-500' :
                      'bg-yellow-500'
                    )}>
                      {candidate.status.toUpperCase()}
                    </span>
                  )}
                </div>
                
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{candidate.name}</h1>
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {candidate.district}, {candidate.state_name}
                  </span>
                  <span className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {candidate.age} years old
                  </span>
                  <span className="flex items-center">
                    <Award className="w-4 h-4 mr-1" />
                    Constituency {candidate.constituency_name}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats & Voting */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Live Results */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Award className="w-5 h-5 mr-2 text-green-500" />
              Live Election Results
            </h2>
            <div className="text-center py-4">
              <p className="text-4xl font-bold text-gray-900">
                {formatNumber(candidate.live_votes || 0)}
              </p>
              <p className="text-gray-600 mt-1">Total Votes Received</p>
            </div>
          </div>

          {/* Popularity Voting */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Heart className="w-5 h-5 mr-2 text-red-500" />
              Public Opinion
            </h2>
            
            {voteError && (
              <p className="text-sm text-red-500 mb-3">{voteError}</p>
            )}
            
            <div className="flex items-center justify-center space-x-4 mb-4">
              <button
                onClick={() => handleVote('like')}
                disabled={voting}
                className={cn(
                  "flex flex-col items-center p-4 rounded-lg transition-all",
                  "bg-green-100 hover:bg-green-200",
                  voting && "opacity-50 cursor-not-allowed"
                )}
              >
                <ThumbsUp className="w-8 h-8 text-green-600 mb-1" />
                <span className="text-2xl font-bold text-green-700">{formatNumber(likes)}</span>
                <span className="text-xs text-green-600">Likes</span>
              </button>
              
              <div className="text-center px-4">
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-xl font-semibold text-gray-900">{formatNumber(likes + dislikes)}</p>
              </div>
              
              <button
                onClick={() => handleVote('dislike')}
                disabled={voting}
                className={cn(
                  "flex flex-col items-center p-4 rounded-lg transition-all",
                  "bg-red-100 hover:bg-red-200",
                  voting && "opacity-50 cursor-not-allowed"
                )}
              >
                <ThumbsDown className="w-8 h-8 text-red-600 mb-1" />
                <span className="text-2xl font-bold text-red-700">{formatNumber(dislikes)}</span>
                <span className="text-xs text-red-600">Dislikes</span>
              </button>
            </div>
            
            {/* Approval Rating Bar */}
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Approval Rating</span>
                <span>
                  {likes + dislikes > 0 ? Math.round((likes / (likes + dislikes)) * 100) : 0}%
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                {likes + dislikes > 0 ? (
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-500"
                    style={{ width: `${(likes / (likes + dislikes)) * 100}%` }}
                  />
                ) : (
                  <div className="h-full bg-gray-300" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Detailed Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <GraduationCap className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Education</p>
                  <p className="text-gray-600">{candidate.qualification || 'Not specified'}</p>
                  {candidate.institution && (
                    <p className="text-sm text-gray-500">{candidate.institution}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Briefcase className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Experience</p>
                  <p className="text-gray-600 whitespace-pre-line">{candidate.experience || 'Not specified'}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Family</p>
                  <p className="text-gray-600">Father: {candidate.father_name || 'Not specified'}</p>
                  {candidate.spouse_name && candidate.spouse_name !== '-' && (
                    <p className="text-gray-600">Spouse: {candidate.spouse_name}</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Address</p>
                  <p className="text-gray-600">{candidate.address || 'Not specified'}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Award className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Symbol</p>
                  <p className="text-gray-600">{candidate.symbol_name || 'Not specified'}</p>
                  <p className="text-xs text-gray-500">Code: {candidate.symbol_code}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Candidate ID</p>
                  <p className="text-gray-600">{candidate.candidate_id}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
