export interface Candidate {
  id: number;
  candidate_id: number;
  name: string;
  age: number;
  gender: string;
  party: string;
  symbol_code: number;
  symbol_name: string;
  district: string;
  state_id: number;
  state_name: string;
  constituency_id: number;
  constituency_name: number;
  total_votes: number;
  father_name: string;
  spouse_name: string;
  qualification: string;
  institution: string;
  experience: string;
  address: string;
  photo_path: string;
  likes: number;
  dislikes: number;
  live_votes: number;
  status: string;
  rank?: number;
}

export interface State {
  id: number;
  name: string;
  name_en: string;
}

export interface VoteResult {
  candidate_id: number;
  live_votes: number;
  status: string;
}
