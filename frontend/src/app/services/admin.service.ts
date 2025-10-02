import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  AdminSummary,
  AuditLog,
  Agent,
  AgentCreateRequest,
  AgentAssignmentRequest,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  constructor(private apiService: ApiService) {}

  // Get admin summary/KPIs
  getSummary(): Observable<AdminSummary> {
    return this.apiService.get<AdminSummary>('/admin/summary');
  }

  // Get audit logs
  getAuditLogs(): Observable<AuditLog[]> {
    return this.apiService.get<AuditLog[]>('/admin/audit');
  }

  // Get all agents
  getAgents(): Observable<Agent[]> {
    return this.apiService.get<Agent[]>('/agents');
  }

  // Create new agent
  createAgent(agentData: AgentCreateRequest): Observable<Agent> {
    console.log('Admin service - creating agent with data:', agentData);
    return this.apiService.post<Agent>('/agents', agentData);
  }

  // Get agent by ID
  getAgentById(agentId: string): Observable<Agent> {
    return this.apiService.get<Agent>(`/agents/${agentId}`);
  }

  // Update agent
  updateAgent(agentId: string, agentData: Partial<Agent>): Observable<Agent> {
    return this.apiService.put<Agent>(`/agents/${agentId}`, agentData);
  }

  // Delete agent
  deleteAgent(agentId: string): Observable<any> {
    return this.apiService.delete(`/agents/${agentId}`);
  }

  // Assign agent to policy or claim
  assignAgent(
    agentId: string,
    assignmentData: { resourceType: string; resourceId: string }
  ): Observable<any> {
    return this.apiService.put(`/agents/${agentId}/assign`, assignmentData);
  }

  // Unassign agent from policy or claim
  unassignAgent(
    agentId: string,
    assignmentData: { resourceType: string; resourceId: string }
  ): Observable<any> {
    return this.apiService.put(`/agents/${agentId}/unassign`, assignmentData);
  }

  // Update agent status
  updateAgentStatus(agentId: string, status: string): Observable<Agent> {
    return this.apiService.put<Agent>(`/agents/${agentId}/status`, { status });
  }

  // Get agent assignments
  getAgentAssignments(agentId: string): Observable<any> {
    return this.apiService.get(`/agents/${agentId}/assignments`);
  }
}
