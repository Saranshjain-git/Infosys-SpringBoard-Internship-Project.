import React, { createContext, useContext, useState, useEffect } from 'react';
import { policyService } from '../services/policyService';
import { schemeService } from '../services/schemeService';
import { applicationService } from '../services/applicationService';
import { POLICIES as MOCK_POLICIES, SCHEMES as MOCK_SCHEMES } from '../services/mockData';

export interface Policy {
  _id?: string;
  id: string;
  policyId?: string;
  title: string;
  ministry: string;
  department: string;
  category: string;
  status: string;
  state: string;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
  description: string;
  eligibility: string[];
  benefits: string;
  applicationProcess: string;
  views: number;
  applications: number;
  applicationsCount?: number;
  reviewComments?: string;
  reviewHistory?: any[];
}

export interface Scheme {
  _id?: string;
  id: string;
  schemeId?: string;
  title: string;
  ministry: string;
  department?: string;
  category: string;
  status: string;
  deadline: string;
  benefit: string;
  applicants: number;
  applicantsCount?: number;
  policy?: any;
  createdAt?: string | number | Date;
  updatedAt?: string;
  reviewComments?: string;
  reviewHistory?: any[];
}

export interface Application {
  id: string;
  _id?: string;
  schemeId: string;
  schemeTitle?: string;
  citizenName: string;
  status: string;
  appliedDate?: string;
  createdAt?: string;
  remarks?: string;
  documents?: { name: string; url: string }[];
}

interface PolicyContextType {
  policies: Policy[];
  schemes: Scheme[];
  savedPolicies: Policy[];
  savedSchemes: Scheme[];
  citizenApplications: Application[];
  loading: boolean;
  error: string | null;
  selectedPolicyId: string | null;
  setSelectedPolicyId: (id: string | null) => void;
  selectedSchemeId: string | null;
  setSelectedSchemeId: (id: string | null) => void;
  fetchPolicies: (all?: boolean) => Promise<void>;
  fetchSchemes: (all?: boolean) => Promise<void>;
  fetchSavedPolicies: () => Promise<void>;
  fetchSavedSchemes: () => Promise<void>;
  fetchCitizenApplications: () => Promise<void>;
  searchPolicies: (query: string, category: string, status: string, sort: string) => Promise<Policy[]>;
  checkEligibility: (data: any) => Promise<Scheme[]>;
  savePolicy: (id: string) => Promise<void>;
  unsavePolicy: (id: string) => Promise<void>;
  saveScheme: (id: string) => Promise<void>;
  unsaveScheme: (id: string) => Promise<void>;
  totalSearches: number;
  fetchSearchHistoryCount: () => Promise<void>;
  applyForScheme: (schemeId: string, formData: FormData) => Promise<void>;
  createPolicy: (data: any) => Promise<void>;
  updatePolicy: (id: string, data: any) => Promise<void>;
  deletePolicy: (id: string) => Promise<void>;
  publishPolicy: (id: string) => Promise<void>;
  createScheme: (data: any) => Promise<void>;
  updateScheme: (id: string, data: any) => Promise<void>;
  deleteScheme: (id: string) => Promise<void>;
}

const PolicyContext = createContext<PolicyContextType | undefined>(undefined);

export const PolicyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [savedPolicies, setSavedPolicies] = useState<Policy[]>([]);
  const [savedSchemes, setSavedSchemes] = useState<Scheme[]>([]);
  const [totalSearches, setTotalSearches] = useState(0);
  const [citizenApplications, setCitizenApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null);
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);

  const fetchPolicies = async (all?: boolean) => {
    setLoading(true);
    try {
      const res = await policyService.getPublishedPolicies(all);
      if (res.success && res.data) {
        // Map backend mongo attributes to UI attributes if necessary
        const mapped = res.data.map((p: any) => ({
          id: p.policyId || p._id,
          ...p,
          applications: p.applicationsCount || p.applications || 0
        }));
        setPolicies(mapped);
      } else {
        setPolicies(MOCK_POLICIES);
      }
    } catch (err) {
      console.warn("Backend policies fetch failed, falling back to mock data", err);
      setPolicies(MOCK_POLICIES);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchemes = async (all?: boolean) => {
    setLoading(true);
    try {
      const res = await schemeService.getPublishedSchemes(all);
      if (res.success && res.data) {
        const mapped = res.data.map((s: any) => ({
          id: s.schemeId || s._id,
          ...s,
          applicants: s.applicantsCount || s.applicants || 0
        }));
        setSchemes(mapped);
      } else {
        setSchemes(MOCK_SCHEMES);
      }
    } catch (err) {
      console.warn("Backend schemes fetch failed, falling back to mock data", err);
      setSchemes(MOCK_SCHEMES);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedPolicies = async () => {
    try {
      const res = await policyService.getSavedPolicies();
      if (res.success && res.data) {
        const mapped = res.data.map((p: any) => ({
          id: p.policyId || p._id,
          ...p,
          applications: p.applicationsCount || p.applications || 0
        }));
        setSavedPolicies(mapped);
      }
    } catch (err) {
      console.warn("Failed to fetch saved policies from backend");
    }
  };

  const fetchSavedSchemes = async () => {
    try {
      const res = await schemeService.getSavedSchemes();
      if (res.success && res.data) {
        const mapped = res.data.map((s: any) => ({
          id: s.schemeId || s._id,
          ...s,
          applicants: s.applicantsCount || s.applicants || 0
        }));
        setSavedSchemes(mapped);
      }
    } catch (err) {
      console.warn("Failed to fetch saved schemes from backend");
    }
  };

  const fetchSearchHistoryCount = async () => {
    try {
      const res = await policyService.getSearchHistoryCount();
      if (res.success) {
        setTotalSearches(res.count);
      }
    } catch (err) {
      console.warn("Failed to fetch search history count from backend");
    }
  };

  const fetchCitizenApplications = async () => {
    try {
      const res = await applicationService.getCitizenApplications();
      if (res.success && res.data) {
        const mapped = res.data.map((a: any) => ({
          id: a._id,
          ...a,
          schemeTitle: a.schemeId?.title || a.schemeTitle || 'Unknown Scheme',
          appliedDate: a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'N/A'
        }));
        setCitizenApplications(mapped);
      }
    } catch (err) {
      console.warn("Failed to fetch citizen applications from backend");
    }
  };

  const searchPolicies = async (query: string, category: string, status: string, sort: string): Promise<Policy[]> => {
    try {
      const res = await policyService.searchPolicies(query, category, status, sort);
      if (res.success && res.data) {
        return res.data.map((p: any) => ({
          id: p.policyId || p._id,
          ...p,
          applications: p.applicationsCount || p.applications || 0
        }));
      }
    } catch (err) {
      console.warn("Search policies query failed, performing local filter");
    }
    // Client-side fallback filter
    return policies.filter(p =>
      (!query || p.title.toLowerCase().includes(query.toLowerCase()) || p.ministry.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase())) &&
      (!category || p.category === category) &&
      (!status || p.status === status)
    );
  };

  const checkEligibility = async (data: any): Promise<Scheme[]> => {
    try {
      const res = await policyService.checkEligibility(data);
      if (res.success && res.data) {
        return res.data.map((s: any) => ({
          id: s.schemeId || s._id,
          ...s,
          applicants: s.applicantsCount || s.applicants || 0
        }));
      }
    } catch (err) {
      console.warn("Eligibility API failed, performing mock fallback");
    }
    // Return all open schemes as a mock match
    return schemes.filter(s => s.status === 'Open');
  };

  const savePolicy = async (id: string) => {
    try {
      await policyService.savePolicy(id);
      await fetchSavedPolicies();
    } catch (err) {
      console.warn("Failed to save policy to backend, adding locally");
      const found = policies.find(p => p.id === id);
      if (found && !savedPolicies.some(p => p.id === id)) {
        setSavedPolicies([...savedPolicies, found]);
      }
    }
  };

  const unsavePolicy = async (id: string) => {
    try {
      await policyService.unsavePolicy(id);
      await fetchSavedPolicies();
    } catch (err) {
      console.warn("Failed to unsave policy in backend, removing locally");
      setSavedPolicies(savedPolicies.filter(p => p.id !== id && p._id !== id));
    }
  };

  const saveScheme = async (id: string) => {
    try {
      await schemeService.saveScheme(id);
      await fetchSavedSchemes();
    } catch (err) {
      console.warn("Failed to save scheme to backend, adding locally");
      const found = schemes.find(s => s.id === id || s._id === id);
      if (found && !savedSchemes.some(s => s.id === id || s._id === id)) {
        setSavedSchemes([...savedSchemes, found]);
      }
    }
  };

  const unsaveScheme = async (id: string) => {
    try {
      await schemeService.unsaveScheme(id);
      await fetchSavedSchemes();
    } catch (err) {
      console.warn("Failed to unsave scheme in backend, removing locally");
      setSavedSchemes(savedSchemes.filter(s => s.id !== id && s._id !== id));
    }
  };

  const applyForScheme = async (schemeId: string, formData: FormData) => {
    setLoading(true);
    try {
      await applicationService.applyForScheme(schemeId, formData);
      await fetchCitizenApplications();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit application');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createPolicy = async (data: any) => {
    setLoading(true);
    try {
      await policyService.createPolicy(data);
      await fetchPolicies(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create policy');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePolicy = async (id: string, data: any) => {
    setLoading(true);
    try {
      await policyService.updatePolicy(id, data);
      await fetchPolicies(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update policy');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deletePolicy = async (id: string) => {
    setLoading(true);
    try {
      await policyService.deletePolicy(id);
      await fetchPolicies(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete policy');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const publishPolicy = async (id: string) => {
    setLoading(true);
    try {
      await policyService.publishPolicy(id);
      await fetchPolicies(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to publish policy');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createScheme = async (data: any) => {
    setLoading(true);
    try {
      await schemeService.createScheme(data);
      await fetchSchemes(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create scheme');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateScheme = async (id: string, data: any) => {
    setLoading(true);
    try {
      await schemeService.updateScheme(id, data);
      await fetchSchemes(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update scheme');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteScheme = async (id: string) => {
    setLoading(true);
    try {
      await schemeService.deleteScheme(id);
      await fetchSchemes(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete scheme');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Load baseline policies and schemes on initialization
  useEffect(() => {
    fetchPolicies();
    fetchSchemes();
  }, []);

  return (
    <PolicyContext.Provider
      value={{
        policies,
        schemes,
        savedPolicies,
        savedSchemes,
        citizenApplications,
        loading,
        error,
        selectedPolicyId,
        setSelectedPolicyId,
        selectedSchemeId,
        setSelectedSchemeId,
        fetchPolicies,
        fetchSchemes,
        fetchSavedPolicies,
        fetchSavedSchemes,
        fetchCitizenApplications,
        searchPolicies,
        checkEligibility,
        savePolicy,
        unsavePolicy,
        saveScheme,
        unsaveScheme,
        totalSearches,
        fetchSearchHistoryCount,
        applyForScheme,
        createPolicy,
        updatePolicy,
        deletePolicy,
        publishPolicy,
        createScheme,
        updateScheme,
        deleteScheme
      }}
    >
      {children}
    </PolicyContext.Provider>
  );
};

export const usePolicy = () => {
  const context = useContext(PolicyContext);
  if (!context) {
    throw new Error('usePolicy must be used within a PolicyProvider');
  }
  return context;
};
