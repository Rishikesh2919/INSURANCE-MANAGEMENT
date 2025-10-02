import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PolicyService } from '../../services/policy.service';
import { ClaimService } from '../../services/claim.service';
import { PaymentService } from '../../services/payment.service';
import { User, UserPolicy, Claim, Payment } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  recentPolicies: UserPolicy[] = [];
  recentClaims: Claim[] = [];
  recentPayments: Payment[] = [];
  userPolicies: UserPolicy[] = [];
  claims: Claim[] = [];
  payments: Payment[] = [];

  stats = {
    activePolicies: 0,
    pendingClaims: 0,
    totalPayments: 0,
    totalAmount: 0,
  };

  constructor(
    private authService: AuthService,
    private policyService: PolicyService,
    private claimService: ClaimService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser() || this.getMockUser();
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    // Load user policies
    this.policyService.getUserPolicies().subscribe({
      next: (policies) => {
        this.recentPolicies = Array.isArray(policies)
          ? policies.slice(0, 5)
          : this.getMockPolicies();
        this.stats.activePolicies = Array.isArray(policies)
          ? policies.filter((p) => p.status === 'ACTIVE').length
          : this.getMockPolicies().filter((p) => p.status === 'ACTIVE').length;
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        this.recentPolicies = this.getMockPolicies();
        this.stats.activePolicies = this.getMockPolicies().filter(
          (p) => p.status === 'ACTIVE'
        ).length;
      },
    });

    // Load claims
    this.claimService.getClaims().subscribe({
      next: (claims) => {
        this.recentClaims = Array.isArray(claims)
          ? claims.slice(0, 5)
          : this.getMockClaims();
        this.stats.pendingClaims = Array.isArray(claims)
          ? claims.filter((c) => c.status === 'PENDING').length
          : this.getMockClaims().filter((c) => c.status === 'PENDING').length;
      },
      error: (error) => {
        console.error('Error loading claims:', error);
        this.recentClaims = this.getMockClaims();
        this.stats.pendingClaims = this.getMockClaims().filter(
          (c) => c.status === 'PENDING'
        ).length;
      },
    });

    // Load payments
    this.paymentService.getUserPayments().subscribe({
      next: (payments) => {
        this.recentPayments = Array.isArray(payments)
          ? payments.slice(0, 5)
          : this.getMockPayments();
        this.stats.totalPayments = Array.isArray(payments)
          ? payments.length
          : this.getMockPayments().length;
        this.stats.totalAmount = Array.isArray(payments)
          ? payments.reduce((sum, payment) => sum + payment.amount, 0)
          : this.getMockPayments().reduce(
              (sum, payment) => sum + payment.amount,
              0
            );
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        this.recentPayments = this.getMockPayments();
        this.stats.totalPayments = this.getMockPayments().length;
        this.stats.totalAmount = this.getMockPayments().reduce(
          (sum, payment) => sum + payment.amount,
          0
        );
      },
    });
  }

  // Helper function to safely get policy product info
  getPolicyProductInfo(policy: any): { title: string; code: string } {
    if (
      typeof policy.policyProductId === 'object' &&
      policy.policyProductId !== null
    ) {
      return {
        title: policy.policyProductId.title || 'Policy',
        code: policy.policyProductId.code || policy._id,
      };
    }
    return {
      title: 'Policy',
      code: policy._id,
    };
  }

  // Helper method for progress bar values
  getProgressValue(stat: any): number {
    // Calculate progress based on stat type and value
    switch (stat.label) {
      case 'Active Policies':
        return Math.min((stat.value / 10) * 100, 100); // Assuming max 10 policies
      case 'Pending Claims':
        return Math.min((stat.value / 5) * 100, 100); // Assuming max 5 claims
      case 'Total Payments':
        return Math.min((stat.value / 20) * 100, 100); // Assuming max 20 payments
      case 'Total Amount':
        return Math.min((stat.value / 100000) * 100, 100); // Assuming max 1 lakh
      default:
        return 50;
    }
  }

  // Get time of day for greeting
  getTimeOfDay(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
  }

  // Get stats based on user role
  getStatsForUser(): any[] {
    const baseStats = [
      {
        value: this.stats.activePolicies,
        label: 'Active Policies',
        icon: 'bi-shield-check',
        color: 'primary',
        change: '+12%',
        changeType: 'positive',
        trend: 'up',
        description: 'Currently active',
      },
      {
        value: this.stats.totalPayments,
        label: 'Total Payments',
        icon: 'bi-credit-card',
        color: 'success',
        change: '+8%',
        changeType: 'positive',
        trend: 'up',
        description: 'This month',
      },
      {
        value: this.stats.totalAmount,
        label: 'Total Amount',
        icon: 'bi-graph-up',
        color: 'info',
        change: '+15%',
        changeType: 'positive',
        trend: 'up',
        description: 'Lifetime value',
      },
    ];

    // Add Pending Claims only for agents and admins
    if (
      this.currentUser &&
      (this.currentUser.role === 'agent' || this.currentUser.role === 'admin')
    ) {
      baseStats.splice(1, 0, {
        value: this.stats.pendingClaims,
        label: 'Pending Claims',
        icon: 'bi-clock-history',
        color: 'warning',
        change: '+3',
        changeType: 'neutral',
        trend: 'up',
        description: 'Awaiting review',
      });
    }

    return baseStats;
  }

  // Mock data methods
  private getMockUser(): any {
    return {
      _id: 'user_001',
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'customer',
    };
  }

  private getMockPolicies(): any[] {
    return [
      {
        _id: '1',
        status: 'ACTIVE',
        createdAt: new Date('2024-01-15'),
        policyProductId: {
          title: 'Life Shield Pro',
          code: 'LSP001',
        },
      },
      {
        _id: '2',
        status: 'ACTIVE',
        createdAt: new Date('2024-01-20'),
        policyProductId: {
          title: 'Auto Guard Plus',
          code: 'AGP002',
        },
      },
      {
        _id: '3',
        status: 'PENDING',
        createdAt: new Date('2024-02-01'),
        policyProductId: {
          title: 'Health Care Max',
          code: 'HCM004',
        },
      },
      {
        _id: '4',
        status: 'ACTIVE',
        createdAt: new Date('2024-02-05'),
        policyProductId: {
          title: 'Home Secure Elite',
          code: 'HSE003',
        },
      },
      {
        _id: '5',
        status: 'ACTIVE',
        createdAt: new Date('2024-02-10'),
        policyProductId: {
          title: 'Travel Safe Global',
          code: 'TSG005',
        },
      },
    ];
  }

  private getMockClaims(): any[] {
    return [
      {
        _id: 'claim_001',
        status: 'PENDING',
        amountClaimed: 50000,
        createdAt: new Date('2024-02-15'),
      },
      {
        _id: 'claim_002',
        status: 'APPROVED',
        amountClaimed: 25000,
        createdAt: new Date('2024-02-10'),
      },
      {
        _id: 'claim_003',
        status: 'PENDING',
        amountClaimed: 75000,
        createdAt: new Date('2024-02-08'),
      },
      {
        _id: 'claim_004',
        status: 'REJECTED',
        amountClaimed: 30000,
        createdAt: new Date('2024-02-05'),
      },
      {
        _id: 'claim_005',
        status: 'PENDING',
        amountClaimed: 40000,
        createdAt: new Date('2024-02-01'),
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
    ];
  }

  // Helper methods for status classes
  getStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE':
        return 'badge bg-success';
      case 'PENDING':
        return 'badge bg-warning';
      case 'CANCELLED':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  getClaimStatusClass(status: string): string {
    switch (status) {
      case 'APPROVED':
        return 'badge bg-success';
      case 'PENDING':
        return 'badge bg-warning';
      case 'REJECTED':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  getPaymentStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED':
        return 'badge bg-success';
      case 'PENDING':
        return 'badge bg-warning';
      case 'FAILED':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  // Private methods for loading data
  private loadUserPolicies(): void {
    this.policyService.getUserPolicies().subscribe({
      next: (policies) => {
        this.userPolicies = Array.isArray(policies) ? policies : [];
        this.recentPolicies = Array.isArray(policies)
          ? policies.slice(0, 5)
          : [];
        this.stats.activePolicies = Array.isArray(policies)
          ? policies.filter((p) => p.status === 'ACTIVE').length
          : 0;
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        this.userPolicies = [];
        this.recentPolicies = [];
        this.stats.activePolicies = 0;
      },
    });
  }

  private loadClaims(): void {
    this.claimService.getClaims().subscribe({
      next: (claims) => {
        this.claims = Array.isArray(claims) ? claims : [];
        this.recentClaims = Array.isArray(claims) ? claims.slice(0, 5) : [];
        this.stats.pendingClaims = Array.isArray(claims)
          ? claims.filter((c) => c.status === 'PENDING').length
          : 0;
      },
      error: (error) => {
        console.error('Error loading claims:', error);
        this.claims = [];
        this.recentClaims = [];
        this.stats.pendingClaims = 0;
      },
    });
  }

  private loadPayments(): void {
    this.paymentService.getUserPayments().subscribe({
      next: (payments) => {
        this.payments = Array.isArray(payments) ? payments : [];
        this.recentPayments = Array.isArray(payments)
          ? payments.slice(0, 5)
          : [];
        this.stats.totalPayments = Array.isArray(payments)
          ? payments.length
          : 0;
        this.stats.totalAmount = Array.isArray(payments)
          ? payments.reduce((sum, payment) => sum + payment.amount, 0)
          : 0;
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        this.payments = [];
        this.recentPayments = [];
        this.stats.totalPayments = 0;
        this.stats.totalAmount = 0;
      },
    });
  }
}
