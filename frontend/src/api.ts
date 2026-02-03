import axios from 'axios';
import type { Candidate, VoteResult } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for caching
api.interceptors.response.use(
  (response) => {
    // Cache GET requests
    if (response.config.method === 'get') {
      const cacheKey = `${response.config.url}?${JSON.stringify(response.config.params)}`;
      cache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now(),
      });
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper to get cached data
function getCachedData(key: string) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

// Helper to build cache key
function buildCacheKey(url: string, params?: object) {
  return `${url}?${JSON.stringify(params || {})}`;
}

export const candidateApi = {
  getAll: async (params?: { state?: number; district?: string; party?: string; search?: string }) => {
    const cacheKey = buildCacheKey('/candidates', params);
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
    
    const response = await api.get<Candidate[]>('/candidates', { params });
    return response.data;
  },
  
  getById: async (id: number) => {
    const cacheKey = `/candidates/${id}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
    
    const response = await api.get<Candidate>(`/candidates/${id}`);
    return response.data;
  },
  
  vote: async (id: number, voteType: 'like' | 'dislike') => {
    // Clear candidates cache after voting
    cache.forEach((_, key) => {
      if (key.startsWith('/candidates')) {
        cache.delete(key);
      }
    });
    
    const response = await api.post(`/candidates/${id}/vote`, { vote_type: voteType });
    return response.data;
  },
};

export const resultsApi = {
  getAll: async (params?: { state?: number; district?: string }) => {
    const cacheKey = buildCacheKey('/results', params);
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
    
    const response = await api.get<Candidate[]>('/results', { params });
    return response.data;
  },
};

export const adminApi = {
  login: async (username: string, password: string) => {
    const response = await api.post('/admin/login', { username, password });
    return response.data;
  },
  
  updateResult: async (candidateId: number, liveVotes: number, status: string) => {
    // Clear relevant caches
    cache.forEach((_, key) => {
      if (key.startsWith('/results') || key.startsWith('/candidates')) {
        cache.delete(key);
      }
    });
    
    const response = await api.post('/admin/results', {
      candidate_id: candidateId,
      live_votes: liveVotes,
      status,
    });
    return response.data;
  },
  
  updateResultsBulk: async (results: VoteResult[]) => {
    // Clear all caches
    cache.clear();
    
    const response = await api.post('/admin/results/bulk', { results });
    return response.data;
  },
  
  importCandidates: async (candidates: any[]) => {
    // Clear all caches
    cache.clear();
    
    const response = await api.post('/admin/import-candidates', { candidates });
    return response.data;
  },
};

export const statsApi = {
  getAll: async () => {
    const cacheKey = '/stats';
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
    
    const response = await api.get('/stats');
    return response.data;
  },
};

// Utility to clear all cache
export const clearCache = () => {
  cache.clear();
};

export default api;