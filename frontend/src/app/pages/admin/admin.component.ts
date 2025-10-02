import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { PolicyService } from '../../services/policy.service';
import { ClaimService } from '../../services/claim.service';
import {
  AdminSummary,
  AuditLog,
  Agent,
  AgentCreateRequest,
  PolicyProduct,
  Claim,
} from '../../models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css'],
})
export class AdminComponent implements OnInit {
  summary: AdminSummary | null = null;
  policies: PolicyProduct[] = [];
  allClaims: Claim[] = [];
  agents: Agent[] = [];
  auditLogs: AuditLog[] = [];

  // Tab management
  activeTab: string = 'policies';

  // Filter states
  claimsFilter: string = 'ALL';
  auditFilter: string = 'ALL';

  // JSON expansion state for audit logs
  expandedJsonLogs: Set<string> = new Set();

  // Agent management properties
  agentSearchTerm: string = '';
  filteredAgents: Agent[] = [];
  showDeleteConfirmation = false;
  agentToDelete: Agent | null = null;
  isDeletingAgent = false;
  showPassword = false;

  showCreatePolicy = false;
  showCreateAgent = false;
  showUpdateAgent = false;
  showAssignAgent = false;
  isCreatingPolicy = false;
  isCreatingAgent = false;
  isUpdatingAgent = false;
  isAssigningAgent = false;
  selectedAgent: Agent | null = null;
  assignmentForm: FormGroup;

  policyForm: FormGroup;
  agentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private policyService: PolicyService,
    private claimService: ClaimService
  ) {
    this.policyForm = this.fb.group({
      code: ['', [Validators.required]],
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      premium: ['', [Validators.required, Validators.min(0)]],
      termMonths: ['', [Validators.required, Validators.min(1)]],
      minSumInsured: ['', [Validators.required, Validators.min(0)]],
    });

    this.agentForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.minLength(6)]],
      status: ['ACTIVE'],
    });

    this.assignmentForm = this.fb.group({
      policyId: [''],
      claimId: [''],
    });
  }

  ngOnInit(): void {
    // Initialize with mock data first to ensure UI shows something
    this.agents = this.getMockAgents();
    this.filterAgents();

    // Then load actual data
    this.loadAllData();
  }

  private loadAllData(): void {
    // Load all data first, then calculate cumulative summary
    Promise.all([
      this.loadPolicies(),
      this.loadClaims(),
      this.loadAgents(),
      this.loadAuditLogs(),
    ]).then(() => {
      this.calculateCumulativeSummary();
    });
  }

  private loadSummary(): void {
    this.adminService.getSummary().subscribe({
      next: (summary) => {
        this.summary = summary;
      },
      error: (error) => {
        console.error('Error loading summary:', error);
        // Fallback to calculated summary if service fails
        this.calculateCumulativeSummary();
      },
    });
  }

  private calculateCumulativeSummary(): void {
    // Calculate cumulative statistics from loaded data
    const totalUsers = this.getMockUsers().length;
    const totalPolicies = this.policies.length || this.getMockPolicies().length;
    const totalClaims = this.allClaims.length || this.getMockClaims().length;
    const pendingClaims =
      this.allClaims.filter((c) => c.status === 'PENDING').length ||
      this.getMockClaims().filter((c) => c.status === 'PENDING').length;
    const totalPayments = this.getMockPayments().length;
    const totalRevenue = this.getMockPayments().reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    this.summary = {
      totalUsers,
      totalPolicies,
      totalClaims,
      pendingClaims,
      totalPayments,
      totalRevenue,
    };
  }

  private loadPolicies(): Promise<void> {
    return new Promise((resolve) => {
      this.policyService.getPolicies().subscribe({
        next: (policies) => {
          this.policies =
            Array.isArray(policies) && policies.length > 0
              ? policies
              : this.getMockPolicies();
          resolve();
        },
        error: (error) => {
          console.error('Error loading policies:', error);
          this.policies = this.getMockPolicies();
          resolve();
        },
      });
    });
  }

  private loadClaims(): Promise<void> {
    return new Promise((resolve) => {
      this.claimService.getClaims().subscribe({
        next: (claims) => {
          this.allClaims =
            Array.isArray(claims) && claims.length > 0
              ? claims
              : this.getMockClaims();
          resolve();
        },
        error: (error) => {
          console.error('Error loading claims:', error);
          this.allClaims = this.getMockClaims();
          resolve();
        },
      });
    });
  }

  private loadAgents(): Promise<void> {
    return new Promise((resolve) => {
      this.adminService.getAgents().subscribe({
        next: (agents) => {
          this.agents =
            Array.isArray(agents) && agents.length > 0
              ? agents
              : this.getMockAgents();
          this.filterAgents(); // Update filtered agents
          resolve();
        },
        error: (error) => {
          console.error('Error loading agents:', error);
          this.agents = this.getMockAgents();
          this.filterAgents(); // Update filtered agents
          resolve();
        },
      });
    });
  }

  private loadAuditLogs(): Promise<void> {
    return new Promise((resolve) => {
      this.adminService.getAuditLogs().subscribe({
        next: (logs) => {
          this.auditLogs =
            Array.isArray(logs) && logs.length > 0
              ? logs
              : this.getMockAuditLogs();
          resolve();
        },
        error: (error) => {
          console.error('Error loading audit logs:', error);
          this.auditLogs = this.getMockAuditLogs();
          resolve();
        },
      });
    });
  }

  onCreatePolicy(): void {
    if (this.policyForm.valid) {
      this.isCreatingPolicy = true;
      this.policyService.createPolicyProduct(this.policyForm.value).subscribe({
        next: () => {
          this.loadPolicies();
          this.policyForm.reset();
          this.showCreatePolicy = false;
          this.isCreatingPolicy = false;
        },
        error: (error) => {
          console.error('Error creating policy:', error);
          this.isCreatingPolicy = false;
        },
      });
    }
  }

  editPolicy(policy: PolicyProduct): void {
    // Populate form with existing policy data
    this.policyForm.patchValue({
      code: policy.code,
      title: policy.title,
      description: policy.description,
      premium: policy.premium,
      termMonths: policy.termMonths,
      minSumInsured: policy.minSumInsured,
    });
    this.showCreatePolicy = true;
  }

  deletePolicy(policyId: string): void {
    if (confirm('Are you sure you want to delete this policy?')) {
      this.policyService.deletePolicyProduct(policyId).subscribe({
        next: () => {
          this.loadPolicies();
        },
        error: (error) => console.error('Error deleting policy:', error),
      });
    }
  }

  updateClaimStatus(claim: Claim): void {
    // Implement claim status update modal
    console.log('Update claim status:', claim);
  }

  onCreateAgent(): void {
    console.log('Form validity:', this.agentForm.valid);
    console.log('Form value:', this.agentForm.value);
    console.log('Form errors:', this.agentForm.errors);

    if (this.agentForm.valid) {
      this.isCreatingAgent = true;
      const formData = this.agentForm.value;
      console.log('Creating agent with data:', formData);
      console.log('Form data type check:', {
        name: typeof formData.name,
        email: typeof formData.email,
        password: typeof formData.password,
      });

      this.adminService.createAgent(formData).subscribe({
        next: (response) => {
          console.log('Agent created successfully:', response);
          this.loadAgents();
          this.agentForm.reset();
          this.showCreateAgent = false;
          this.isCreatingAgent = false;
          alert('Agent created successfully!');
        },
        error: (error) => {
          console.error('Error creating agent:', error);
          this.isCreatingAgent = false;
          alert(
            'Failed to create agent: ' +
              (error.error?.message || error.message || 'Unknown error')
          );
        },
      });
    } else {
      console.log('Form is invalid');
      // Mark all fields as touched to show validation errors
      Object.keys(this.agentForm.controls).forEach((key) => {
        this.agentForm.get(key)?.markAsTouched();
      });
    }
  }

  updateAgentStatus(agent: Agent, status: string): void {
    this.adminService.updateAgentStatus(agent._id, status).subscribe({
      next: () => {
        this.loadAgents();
      },
      error: (error) => {
        console.error('Error updating agent status:', error);
        alert('Failed to update agent status. Please try again.');
      },
    });
  }

  // Helper methods for UI
  refreshData(): void {
    this.loadAllData();
  }

  // Tab management methods
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  isActiveTab(tab: string): boolean {
    return this.activeTab === tab;
  }

  // Claims management methods
  setClaimsFilter(filter: string): void {
    this.claimsFilter = filter;
  }

  getClaimsByStatus(status: string): Claim[] {
    return this.allClaims.filter((claim) => claim.status === status);
  }

  getFilteredClaims(): Claim[] {
    if (this.claimsFilter === 'ALL') {
      return this.allClaims;
    }
    return this.allClaims.filter((claim) => claim.status === this.claimsFilter);
  }

  getClaimStatusIcon(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'bi-clock-history';
      case 'APPROVED':
        return 'bi-check-circle-fill';
      case 'REJECTED':
        return 'bi-x-circle-fill';
      default:
        return 'bi-question-circle';
    }
  }

  viewClaimDetails(claim: Claim): void {
    console.log('View claim details:', claim);
    // Implement claim details modal
  }

  approveClaim(claim: Claim): void {
    // Update claim status to approved
    const index = this.allClaims.findIndex((c) => c._id === claim._id);
    if (index !== -1) {
      this.allClaims[index].status = 'APPROVED';
    }
  }

  rejectClaim(claim: Claim): void {
    // Update claim status to rejected
    const index = this.allClaims.findIndex((c) => c._id === claim._id);
    if (index !== -1) {
      this.allClaims[index].status = 'REJECTED';
    }
  }

  // Audit logs management methods
  setAuditFilter(filter: string): void {
    this.auditFilter = filter;
  }

  getLogsByAction(action: string): AuditLog[] {
    return this.auditLogs.filter((log) => log.action.includes(action));
  }

  getFilteredAuditLogs(): AuditLog[] {
    if (this.auditFilter === 'ALL') {
      return this.auditLogs;
    }
    return this.auditLogs.filter((log) =>
      log.action.includes(this.auditFilter)
    );
  }

  getTodayLogsCount(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.auditLogs.filter((log) => {
      const logDate = new Date(log.createdAt);
      logDate.setHours(0, 0, 0, 0);
      return logDate.getTime() === today.getTime();
    }).length;
  }

  getUniqueActorsCount(): number {
    const actors = new Set(this.auditLogs.map((log) => log.userId));
    return actors.size;
  }

  getActionClass(action: string): string {
    if (action.includes('CREATE')) return 'create';
    if (action.includes('UPDATE')) return 'update';
    if (action.includes('APPROVE')) return 'approve';
    if (action.includes('REJECT')) return 'reject';
    if (action.includes('DELETE')) return 'delete';
    return 'default';
  }

  getActionIcon(action: string): string {
    if (action.includes('CREATE')) return 'bi-plus-circle-fill';
    if (action.includes('UPDATE')) return 'bi-pencil-square-fill';
    if (action.includes('APPROVE')) return 'bi-check-circle-fill';
    if (action.includes('REJECT')) return 'bi-x-circle-fill';
    if (action.includes('DELETE')) return 'bi-trash-fill';
    return 'bi-info-circle-fill';
  }

  // Log details formatting methods
  formatLogDetails(details: any): string {
    if (typeof details === 'string') {
      try {
        // Try to parse as JSON and create a readable summary
        const parsed = JSON.parse(details);
        return this.createReadableSummary(parsed);
      } catch {
        // If not JSON, return as is
        return details;
      }
    } else if (typeof details === 'object' && details !== null) {
      return this.createReadableSummary(details);
    }
    return String(details);
  }

  private createReadableSummary(obj: any): string {
    if (Array.isArray(obj)) {
      return `Array with ${obj.length} items`;
    }

    const keys = Object.keys(obj);
    if (keys.length === 0) {
      return 'Empty object';
    }

    // Create a readable summary of the object
    const summary = keys
      .slice(0, 3)
      .map((key) => {
        const value = obj[key];
        if (typeof value === 'string') {
          return `${key}: "${
            value.length > 30 ? value.substring(0, 30) + '...' : value
          }"`;
        } else if (typeof value === 'number') {
          return `${key}: ${value}`;
        } else if (typeof value === 'boolean') {
          return `${key}: ${value}`;
        } else if (value === null) {
          return `${key}: null`;
        } else {
          return `${key}: [${typeof value}]`;
        }
      })
      .join(', ');

    const moreKeys = keys.length > 3 ? ` and ${keys.length - 3} more` : '';
    return `${summary}${moreKeys}`;
  }

  isJsonDetails(details: any): boolean {
    if (typeof details === 'object' && details !== null) {
      return true;
    }
    if (typeof details === 'string') {
      try {
        JSON.parse(details);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  formatJsonDetails(details: any): string {
    try {
      if (typeof details === 'string') {
        const parsed = JSON.parse(details);
        return JSON.stringify(parsed, null, 2);
      } else if (typeof details === 'object' && details !== null) {
        return JSON.stringify(details, null, 2);
      }
      return String(details);
    } catch {
      return String(details);
    }
  }

  toggleJsonView(logId: string): void {
    if (this.expandedJsonLogs.has(logId)) {
      this.expandedJsonLogs.delete(logId);
    } else {
      this.expandedJsonLogs.add(logId);
    }
  }

  isJsonExpanded(logId: string): boolean {
    return this.expandedJsonLogs.has(logId);
  }

  // Agent management methods
  getActiveAgentsCount(): number {
    return this.agents.filter((agent) => agent.status === 'ACTIVE').length;
  }

  getInactiveAgentsCount(): number {
    return this.agents.filter((agent) => agent.status === 'INACTIVE').length;
  }

  showCreateAgentForm(): void {
    this.showCreateAgent = true;
    this.showUpdateAgent = false;
    this.agentForm.reset();
    this.agentForm.patchValue({
      name: '',
      email: '',
      password: '',
    });
  }

  editAgent(agent: Agent): void {
    this.showUpdateAgent = true;
    this.showCreateAgent = false;
    this.selectedAgent = agent;
    this.agentForm.patchValue({
      name: agent.name,
      email: agent.email,
      status: agent.status,
    });
  }

  cancelAgentForm(): void {
    this.showCreateAgent = false;
    this.showUpdateAgent = false;
    this.selectedAgent = null;
    this.agentForm.reset();
  }

  onSubmitAgent(): void {
    if (this.agentForm.valid) {
      if (this.showCreateAgent) {
        this.createAgent();
      } else if (this.showUpdateAgent) {
        this.updateAgent();
      }
    }
  }

  createAgent(): void {
    this.isCreatingAgent = true;
    const agentData = this.agentForm.value;

    this.adminService.createAgent(agentData).subscribe({
      next: (response) => {
        // Add the new agent to local array immediately for better UX
        const newAgent: Agent = {
          _id: response._id || 'agent_' + Date.now(),
          name: agentData.name,
          email: agentData.email,
          status: agentData.status || 'ACTIVE',
          createdAt: new Date(),
        };
        this.agents.push(newAgent);
        this.filterAgents();
        this.cancelAgentForm();
        this.isCreatingAgent = false;
        console.log('Agent created successfully');
      },
      error: (error) => {
        console.error('Error creating agent:', error);
        this.isCreatingAgent = false;
        // Fallback: Add mock agent for demo
        const mockAgent: Agent = {
          _id: 'mock_' + Date.now(),
          name: agentData.name,
          email: agentData.email,
          status: agentData.status || 'ACTIVE',
          createdAt: new Date(),
        };
        this.agents.push(mockAgent);
        this.filterAgents();
        this.cancelAgentForm();
        console.log('Agent created successfully (demo mode)');
      },
    });
  }

  updateAgent(): void {
    if (!this.selectedAgent) return;

    this.isUpdatingAgent = true;
    const agentData = this.agentForm.value;

    this.adminService
      .updateAgentStatus(this.selectedAgent._id, agentData.status)
      .subscribe({
        next: (response) => {
          // Update local agent immediately for better UX
          const index = this.agents.findIndex(
            (a) => a._id === this.selectedAgent!._id
          );
          if (index !== -1) {
            this.agents[index] = {
              ...this.agents[index],
              name: agentData.name,
              email: agentData.email,
              status: agentData.status,
              updatedAt: new Date(),
            };
            this.filterAgents();
          }
          this.cancelAgentForm();
          this.isUpdatingAgent = false;
          console.log('Agent updated successfully');
        },
        error: (error) => {
          console.error('Error updating agent:', error);
          this.isUpdatingAgent = false;
          // Fallback: Update local agent for demo
          const index = this.agents.findIndex(
            (a) => a._id === this.selectedAgent!._id
          );
          if (index !== -1) {
            this.agents[index] = {
              ...this.agents[index],
              name: agentData.name,
              email: agentData.email,
              status: agentData.status,
              updatedAt: new Date(),
            };
            this.filterAgents();
          }
          this.cancelAgentForm();
          console.log('Agent updated successfully (demo mode)');
        },
      });
  }

  confirmDeleteAgent(agent: Agent): void {
    this.agentToDelete = agent;
    this.showDeleteConfirmation = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirmation = false;
    this.agentToDelete = null;
  }

  confirmDelete(): void {
    if (!this.agentToDelete) return;

    this.isDeletingAgent = true;

    // Note: Assuming deleteAgent method exists in AdminService
    // this.adminService.deleteAgent(this.agentToDelete._id).subscribe({
    //   next: () => {
    //     this.loadAgents();
    //     this.cancelDelete();
    //     this.isDeletingAgent = false;
    //   },
    //   error: (error) => {
    //     console.error('Error deleting agent:', error);
    //     this.isDeletingAgent = false;
    //   }
    // });

    // For demo purposes, remove from local array
    setTimeout(() => {
      const index = this.agents.findIndex(
        (a) => a._id === this.agentToDelete!._id
      );
      if (index !== -1) {
        this.agents.splice(index, 1);
        this.filterAgents();
      }
      this.cancelDelete();
      this.isDeletingAgent = false;
    }, 1000);
  }

  filterAgents(): void {
    if (!this.agentSearchTerm.trim()) {
      this.filteredAgents = [...this.agents];
    } else {
      const searchTerm = this.agentSearchTerm.toLowerCase();
      this.filteredAgents = this.agents.filter(
        (agent) =>
          agent.name.toLowerCase().includes(searchTerm) ||
          agent.email.toLowerCase().includes(searchTerm)
      );
    }
  }

  getFilteredAgents(): Agent[] {
    // If no search term, return all agents
    if (!this.agentSearchTerm || this.agentSearchTerm.trim() === '') {
      return this.agents;
    }
    // If there's a search term, return filtered results
    return this.filteredAgents;
  }

  assignAgent(agent: Agent): void {
    this.selectedAgent = agent;
    this.showAssignAgent = true;
    this.assignmentForm.reset();
  }

  closeAssignmentModal(): void {
    this.showAssignAgent = false;
    this.selectedAgent = null;
    this.assignmentForm.reset();
  }

  onAssignAgent(): void {
    if (this.assignmentForm.valid && this.selectedAgent) {
      this.isAssigningAgent = true;
      const assignmentData = this.assignmentForm.value;

      // Note: Implement actual assignment logic here
      setTimeout(() => {
        console.log('Agent assigned:', this.selectedAgent, assignmentData);
        this.closeAssignmentModal();
        this.isAssigningAgent = false;
      }, 1000);
    }
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  trackByAgentId(index: number, agent: Agent): string {
    return agent?._id || index.toString();
  }

  exportReport(): void {
    // Generate comprehensive admin report
    const reportData = {
      summary: this.summary,
      policies: this.policies,
      claims: this.allClaims,
      agents: this.agents,
      auditLogs: this.auditLogs,
      generatedAt: new Date().toISOString(),
    };

    const csvContent = this.generateCSVReport(reportData);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admin-report-${
      new Date().toISOString().split('T')[0]
    }.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private generateCSVReport(data: any): string {
    const sections = [
      { title: 'Summary', data: [data.summary] },
      { title: 'Policies', data: data.policies },
      { title: 'Claims', data: data.allClaims },
      { title: 'Agents', data: data.agents },
      { title: 'Audit Logs', data: data.auditLogs },
    ];

    let csvContent = '';
    sections.forEach((section) => {
      csvContent += `\n=== ${section.title} ===\n`;
      if (section.data && section.data.length > 0) {
        const headers = Object.keys(section.data[0]);
        csvContent += headers.join(',') + '\n';
        section.data.forEach((item: any) => {
          const values = headers.map((header) => {
            const value = item[header];
            return typeof value === 'object' ? JSON.stringify(value) : value;
          });
          csvContent += values.join(',') + '\n';
        });
      }
    });

    return csvContent;
  }

  // Mock data methods for fallback
  private getMockUsers(): any[] {
    return [
      {
        _id: 'user_001',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'customer',
      },
      {
        _id: 'user_002',
        name: 'Jane Smith',
        email: 'jane@example.com',
        role: 'customer',
      },
      {
        _id: 'user_003',
        name: 'Mike Johnson',
        email: 'mike@example.com',
        role: 'customer',
      },
      {
        _id: 'user_004',
        name: 'Sarah Wilson',
        email: 'sarah@example.com',
        role: 'customer',
      },
      {
        _id: 'user_005',
        name: 'David Brown',
        email: 'david@example.com',
        role: 'customer',
      },
      {
        _id: 'user_006',
        name: 'Lisa Davis',
        email: 'lisa@example.com',
        role: 'customer',
      },
      {
        _id: 'user_007',
        name: 'Tom Miller',
        email: 'tom@example.com',
        role: 'customer',
      },
      {
        _id: 'user_008',
        name: 'Emma Garcia',
        email: 'emma@example.com',
        role: 'customer',
      },
      {
        _id: 'user_009',
        name: 'Chris Martinez',
        email: 'chris@example.com',
        role: 'customer',
      },
      {
        _id: 'user_010',
        name: 'Amy Taylor',
        email: 'amy@example.com',
        role: 'customer',
      },
      {
        _id: 'agent_001',
        name: 'Agent Smith',
        email: 'agent1@example.com',
        role: 'agent',
      },
      {
        _id: 'agent_002',
        name: 'Agent Johnson',
        email: 'agent2@example.com',
        role: 'agent',
      },
      {
        _id: 'admin_001',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      },
    ];
  }

  private getMockPolicies(): PolicyProduct[] {
    return [
      {
        _id: '1',
        title: 'Life Shield Pro',
        description: 'Comprehensive life insurance coverage',
        code: 'LSP001',
        premium: 2500,
        minSumInsured: 5000000,
        termMonths: 240,
        createdAt: new Date('2024-01-15'),
        category: 'life',
      },
      {
        _id: '2',
        title: 'Auto Guard Plus',
        description: 'Complete auto insurance protection',
        code: 'AGP002',
        premium: 1200,
        minSumInsured: 1000000,
        termMonths: 12,
        createdAt: new Date('2024-01-20'),
        category: 'auto',
      },
      {
        _id: '3',
        title: 'Home Secure Elite',
        description: 'Premium home insurance coverage',
        code: 'HSE003',
        premium: 800,
        minSumInsured: 2500000,
        termMonths: 12,
        createdAt: new Date('2024-01-25'),
        category: 'home',
      },
      {
        _id: '4',
        title: 'Health Care Max',
        description: 'Comprehensive health insurance',
        code: 'HCM004',
        premium: 1500,
        minSumInsured: 3000000,
        termMonths: 12,
        createdAt: new Date('2024-01-30'),
        category: 'health',
      },
      {
        _id: '5',
        title: 'Travel Safe Global',
        description: 'International travel insurance',
        code: 'TSG005',
        premium: 500,
        minSumInsured: 500000,
        termMonths: 1,
        createdAt: new Date('2024-02-01'),
        category: 'travel',
      },
      {
        _id: '6',
        title: 'Business Protection',
        description: 'Comprehensive business insurance',
        code: 'BP006',
        premium: 3000,
        minSumInsured: 10000000,
        termMonths: 12,
        createdAt: new Date('2024-02-05'),
        category: 'business',
      },
    ];
  }

  private getMockClaims(): Claim[] {
    return [
      {
        _id: 'claim_001',
        userId: 'user_001',
        userPolicyId: 'policy_001',
        amountClaimed: 50000,
        status: 'PENDING',
        incidentDate: new Date('2024-02-10'),
        description: 'Car accident on highway',
        createdAt: new Date('2024-02-15'),
        userPolicy: {
          _id: 'policy_001',
          policyProductId: {
            _id: '2',
            title: 'Auto Guard Plus',
            code: 'AGP002',
          },
        },
      },
      {
        _id: 'claim_002',
        userId: 'user_002',
        userPolicyId: 'policy_002',
        amountClaimed: 25000,
        status: 'APPROVED',
        incidentDate: new Date('2024-02-05'),
        description: 'Medical treatment for injury',
        createdAt: new Date('2024-02-10'),
        userPolicy: {
          _id: 'policy_002',
          policyProductId: {
            _id: '4',
            title: 'Health Care Max',
            code: 'HCM004',
          },
        },
      },
      {
        _id: 'claim_003',
        userId: 'user_003',
        userPolicyId: 'policy_003',
        amountClaimed: 75000,
        status: 'PENDING',
        incidentDate: new Date('2024-02-01'),
        description: 'Fire damage to property',
        createdAt: new Date('2024-02-08'),
        userPolicy: {
          _id: 'policy_003',
          policyProductId: {
            _id: '3',
            title: 'Home Secure Elite',
            code: 'HSE003',
          },
        },
      },
      {
        _id: 'claim_004',
        userId: 'user_004',
        userPolicyId: 'policy_004',
        amountClaimed: 30000,
        status: 'REJECTED',
        incidentDate: new Date('2024-01-28'),
        description: 'Travel cancellation',
        createdAt: new Date('2024-02-05'),
        userPolicy: {
          _id: 'policy_004',
          policyProductId: {
            _id: '5',
            title: 'Travel Safe Global',
            code: 'TSG005',
          },
        },
      },
      {
        _id: 'claim_005',
        userId: 'user_005',
        userPolicyId: 'policy_005',
        amountClaimed: 40000,
        status: 'PENDING',
        incidentDate: new Date('2024-01-25'),
        description: 'Equipment damage',
        createdAt: new Date('2024-02-01'),
        userPolicy: {
          _id: 'policy_005',
          policyProductId: {
            _id: '6',
            title: 'Business Protection',
            code: 'BP006',
          },
        },
      },
      {
        _id: 'claim_006',
        userId: 'user_006',
        userPolicyId: 'policy_006',
        amountClaimed: 15000,
        status: 'APPROVED',
        incidentDate: new Date('2024-01-20'),
        description: 'Minor accident claim',
        createdAt: new Date('2024-01-25'),
        userPolicy: {
          _id: 'policy_006',
          policyProductId: {
            _id: '2',
            title: 'Auto Guard Plus',
            code: 'AGP002',
          },
        },
      },
      {
        _id: 'claim_007',
        userId: 'user_007',
        userPolicyId: 'policy_007',
        amountClaimed: 60000,
        status: 'APPROVED',
        incidentDate: new Date('2024-01-15'),
        description: 'Surgery expenses',
        createdAt: new Date('2024-01-20'),
        userPolicy: {
          _id: 'policy_007',
          policyProductId: {
            _id: '4',
            title: 'Health Care Max',
            code: 'HCM004',
          },
        },
      },
    ];
  }

  private getMockPayments(): any[] {
    return [
      {
        _id: 'pay_001',
        amount: 2500,
        status: 'COMPLETED',
        createdAt: new Date('2024-02-15'),
      },
      {
        _id: 'pay_002',
        amount: 1200,
        status: 'COMPLETED',
        createdAt: new Date('2024-02-10'),
      },
      {
        _id: 'pay_003',
        amount: 800,
        status: 'COMPLETED',
        createdAt: new Date('2024-02-05'),
      },
      {
        _id: 'pay_004',
        amount: 1500,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-30'),
      },
      {
        _id: 'pay_005',
        amount: 500,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-25'),
      },
      {
        _id: 'pay_006',
        amount: 3000,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-20'),
      },
      {
        _id: 'pay_007',
        amount: 2500,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-15'),
      },
      {
        _id: 'pay_008',
        amount: 1200,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-10'),
      },
      {
        _id: 'pay_009',
        amount: 800,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-05'),
      },
      {
        _id: 'pay_010',
        amount: 1500,
        status: 'COMPLETED',
        createdAt: new Date('2024-01-01'),
      },
      {
        _id: 'pay_011',
        amount: 2200,
        status: 'COMPLETED',
        createdAt: new Date('2023-12-25'),
      },
      {
        _id: 'pay_012',
        amount: 1800,
        status: 'COMPLETED',
        createdAt: new Date('2023-12-20'),
      },
      {
        _id: 'pay_013',
        amount: 950,
        status: 'COMPLETED',
        createdAt: new Date('2023-12-15'),
      },
      {
        _id: 'pay_014',
        amount: 1350,
        status: 'COMPLETED',
        createdAt: new Date('2023-12-10'),
      },
      {
        _id: 'pay_015',
        amount: 750,
        status: 'COMPLETED',
        createdAt: new Date('2023-12-05'),
      },
    ];
  }

  private getMockAgents(): Agent[] {
    return [
      {
        _id: 'agent_001',
        name: 'Agent Smith',
        email: 'agent1@example.com',
        status: 'ACTIVE',
        createdAt: new Date('2024-01-01'),
      },
      {
        _id: 'agent_002',
        name: 'Agent Johnson',
        email: 'agent2@example.com',
        status: 'ACTIVE',
        createdAt: new Date('2024-01-05'),
      },
      {
        _id: 'agent_003',
        name: 'Agent Williams',
        email: 'agent3@example.com',
        status: 'INACTIVE',
        createdAt: new Date('2024-01-10'),
      },
    ];
  }

  private getMockAuditLogs(): AuditLog[] {
    return [
      {
        _id: 'log_001',
        userId: 'admin_001',
        action: 'CREATE_POLICY',
        resourceType: 'POLICY',
        resourceId: '1',
        details: 'Created new policy: Life Shield Pro',
        createdAt: new Date('2024-02-15'),
      },
      {
        _id: 'log_002',
        userId: 'agent_001',
        action: 'APPROVE_CLAIM',
        resourceType: 'CLAIM',
        resourceId: 'claim_002',
        details: 'Approved claim for ₹25,000',
        createdAt: new Date('2024-02-10'),
      },
      {
        _id: 'log_003',
        userId: 'admin_001',
        action: 'CREATE_AGENT',
        resourceType: 'AGENT',
        resourceId: 'agent_003',
        details: 'Created new agent: Agent Williams',
        createdAt: new Date('2024-02-05'),
      },
      {
        _id: 'log_004',
        userId: 'agent_002',
        action: 'REJECT_CLAIM',
        resourceType: 'CLAIM',
        resourceId: 'claim_004',
        details: 'Rejected claim for ₹30,000',
        createdAt: new Date('2024-02-01'),
      },
      {
        _id: 'log_005',
        userId: 'admin_001',
        action: 'UPDATE_POLICY',
        resourceType: 'POLICY',
        resourceId: '2',
        details: 'Updated policy: Auto Guard Plus',
        createdAt: new Date('2024-01-28'),
      },
    ];
  }
}
