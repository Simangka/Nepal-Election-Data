import { useState, useEffect } from 'react';
import { candidateApi, resultsApi, statsApi } from '../api';
import type { Candidate } from '../types';

export const useCandidates = (filters?: { state?: number; district?: string; party?: string; search?: string }) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        const data = await candidateApi.getAll(filters);
        setCandidates(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch candidates');
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, [filters?.state, filters?.district, filters?.party, filters?.search]);

  return { candidates, loading, error, setCandidates };
};

export const useCandidate = (id: number) => {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        setLoading(true);
        const data = await candidateApi.getById(id);
        setCandidate(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch candidate');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCandidate();
    }
  }, [id]);

  return { candidate, loading, error };
};

export const useResults = (filters?: { state?: number; district?: string }) => {
  const [results, setResults] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const data = await resultsApi.getAll(filters);
      setResults(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch results');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [filters?.state, filters?.district]);

  const refetch = async () => {
    // Don't show loading state for refetch to avoid jarring UI
    try {
      const data = await resultsApi.getAll(filters);
      setResults(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch results');
    }
  };

  return { results, loading, error, lastUpdated, refetch };
};

export const useStats = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await statsApi.getAll();
      setStats(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const refetch = async () => {
    try {
      const data = await statsApi.getAll();
      setStats(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch stats');
    }
  };

  return { stats, loading, error, refetch };
};
