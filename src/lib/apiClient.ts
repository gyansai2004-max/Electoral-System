const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Response type interfaces
interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    verified: boolean;
    constituency: string;
    hasVoted: boolean;
    voterId?: string;
    phone?: string;
    aadhaarLast4?: string;
  };
}

class APIClient {
  private token: string | null;

  constructor() {
    this.token = localStorage.getItem('gov_vote_token');
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('gov_vote_token', token);
  }

  clearToken() {
    this.token = '';
    localStorage.removeItem('gov_vote_token');
  }

  async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: this.getHeaders(),
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  }

  // Auth endpoints
  async login(email: string, password: string, constituency?: string): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, constituency }),
    });
    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async register(name: string, email: string, password: string, constituency: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, constituency }),
    });
  }

  async getCurrentUser(): Promise<ApiResponse> {
    return this.request<ApiResponse>('/auth/me');
  }

  // Elections endpoints
  async getElections() {
    return this.request('/elections');
  }

  async getAdminElections() {
    return this.request('/admin/elections');
  }

  async getActiveElection(constituency: string) {
    return this.request(`/elections/active/${constituency}`);
  }

  async createElection(title: string, description: string, startTime: string, endTime: string, constituencies: string[]) {
    return this.request('/elections', {
      method: 'POST',
      body: JSON.stringify({ title, description, startTime, endTime, constituencies }),
    });
  }

  async updateElection(id: string, updates: any) {
    return this.request(`/elections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteElection(id: string) {
    return this.request(`/elections/${id}`, {
      method: 'DELETE',
    });
  }

  async getCandidates(electionId?: string, constituency?: string) {
    if (electionId && constituency) {
      return this.request(`/elections/${electionId}/candidates/${constituency}`);
    }
    // Get all candidates for admin
    return this.request('/admin/candidates');
  }

  async addCandidate(electionId: string, name: string, party: string, symbol: string, constituency: string, photoUrl?: string) {
    return this.request(`/elections/${electionId}/candidates`, {
      method: 'POST',
      body: JSON.stringify({ name, party, symbol, constituency, photoUrl }),
    });
  }

  async deleteCandidate(id: string) {
    return this.request(`/elections/candidates/${id}`, {
      method: 'DELETE',
    });
  }

  async updateCandidate(id: string, updates: any) {
    return this.request(`/elections/candidates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // Votes endpoints
  async castVote(electionId: string, candidateId: string, constituency: string) {
    return this.request('/votes/cast', {
      method: 'POST',
      body: JSON.stringify({ electionId, candidateId, constituency }),
    });
  }

  async getVoteStats() {
    return this.request('/votes/stats/admin');
  }

  async getBLOVoteStats() {
    return this.request('/votes/stats/blo');
  }

  async getVoteResults(electionId: string, constituency: string) {
    return this.request(`/votes/results/${electionId}/${constituency}`);
  }

  // Voters endpoints
  async getConstituencyVoters() {
    return this.request('/voters/constituency');
  }

  async getPendingRegistrations() {
    return this.request('/voters/registrations/pending');
  }

  async approveVoter(registrationId: string, voterId: string) {
    return this.request(`/voters/registrations/${registrationId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ voterId }),
    });
  }

  async rejectVoter(registrationId: string, rejectionReason: string) {
    return this.request(`/voters/registrations/${registrationId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ rejectionReason }),
    });
  }

  async getVoterDetails(voterId: string) {
    return this.request(`/voters/${voterId}`);
  }

  async getVoterRegistrationStatus(email: string) {
    return this.request(`/voters/registration/${email}`);
  }

  // Admin endpoints
  async getAllUsers(role?: string) {
    const query = role ? `?role=${role}` : '';
    return this.request(`/admin/users${query}`);
  }

  async getAllBLOs() {
    return this.request('/admin/blos');
  }

  async createBLO(name: string, email: string, password: string, constituency: string) {
    return this.request('/admin/blos', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, constituency }),
    });
  }

  async deleteBLO(id: string) {
    return this.request(`/admin/blos/${id}`, {
      method: 'DELETE',
    });
  }

  async updateBLO(id: string, updates: any) {
    return this.request(`/admin/blos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async getConstituencyStats() {
    return this.request('/admin/stats/constituencies');
  }

  async getConstituencyStatsByName(constituent: string) {
    return this.request(`/admin/stats/constituency/${constituent}`);
  }

  async getAuditLogs(userId?: string, action?: string, limit?: number) {
    const params = new URLSearchParams();
    if (userId) params.append('userId', userId);
    if (action) params.append('action', action);
    if (limit) params.append('limit', limit.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/admin/audit-logs${query}`);
  }

  async getDashboardSummary() {
    return this.request('/admin/dashboard/summary');
  }

  // Activity logs endpoints (Admin)
  async getActivityLogs(action?: string, role?: string, limit?: number, offset?: number) {
    const params = new URLSearchParams();
    if (action) params.append('action', action);
    if (role) params.append('role', role);
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/admin/activity-logs${query}`);
  }

  async getRecentActivity(limit?: number) {
    const query = limit ? `?limit=${limit}` : '';
    return this.request(`/admin/recent-activity${query}`);
  }

  async getUserActivity(userId: string, limit?: number) {
    const query = limit ? `?limit=${limit}` : '';
    return this.request(`/admin/user-activity/${userId}${query}`);
  }

  // Activity logs endpoints (BLO)
  async getBLOActivityLogs(limit?: number, offset?: number) {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/voters/blo/activity-logs${query}`);
  }

  async getBLOActivitySummary() {
    return this.request('/voters/blo/activity-summary');
  }

  async getBLOVoterActivity(voterId: string, limit?: number) {
    const query = limit ? `?limit=${limit}` : '';
    return this.request(`/voters/blo/voter-activity/${voterId}${query}`);
  }
}

export default new APIClient();
