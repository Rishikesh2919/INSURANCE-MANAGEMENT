import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { PolicyService } from '../../services/policy.service';
import { UserPolicy } from '../../models';


@Component({
  selector: 'app-my-policies',
  imports: [CommonModule, RouterModule],
  templateUrl: './my-policies.component.html',
  styleUrl: './my-policies.component.css'
})
export class MyPoliciesComponent implements OnInit {
  policies: UserPolicy[] = [];
  isLoading = true;

  constructor(private policyService: PolicyService, private router: Router) {}

  ngOnInit(): void {
    this.loadPolicies();
  }

  private loadPolicies(): void {
    this.policyService.getUserPolicies().subscribe({
      next: (policies) => {
        this.policies = Array.isArray(policies) ? policies : [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        this.policies = [];
        this.isLoading = false;
      },
    });
  }

  viewPolicyDetails(policy: UserPolicy): void {
    // Navigate to policy details page
    const policyId =
      typeof policy.policyProductId === 'object' &&
      policy.policyProductId !== null
        ? policy.policyProductId._id
        : policy.policyProductId;
    this.router.navigate(['/policy-detail', policyId]);
  }

  submitClaim(policy: UserPolicy): void {
    // Navigate to claims page with pre-selected policy
    this.router.navigate(['/claims'], {
      queryParams: {
        policyId: policy._id,
        policyTitle: this.getPolicyProductInfo(policy).title,
      },
    });
  }

  makePayment(policy: UserPolicy): void {
    // Navigate to payments page with pre-selected policy
    this.router.navigate(['/payments'], {
      queryParams: {
        policyId: policy._id,
        policyTitle: this.getPolicyProductInfo(policy).title,
      },
    });
  }

  cancelPolicy(policy: UserPolicy): void {
    if (confirm('Are you sure you want to cancel this policy?')) {
      this.policyService.cancelPolicy(policy._id).subscribe({
        next: () => {
          this.loadPolicies(); // Reload policies
        },
        error: (error) => {
          console.error('Error cancelling policy:', error);
          alert('Failed to cancel policy. Please try again.');
        },
      });
    }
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

  // Helper methods for stats
  getActivePoliciesCount(): number {
    return this.policies.filter(policy => policy.status === 'ACTIVE').length;
  }

  getTotalPremiumPaid(): number {
    return this.policies.reduce((total, policy) => total + policy.premiumPaid, 0);
  }

  getExpiringSoonCount(): number {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    return this.policies.filter(policy => {
      const endDate = new Date(policy.endDate);
      return endDate <= thirtyDaysFromNow && policy.status === 'ACTIVE';
    }).length;
  }

  getCategoryName(policy: any): string {
    if (typeof policy.policyProductId === 'object' && policy.policyProductId?.category) {
      const categoryMap: { [key: string]: string } = {
        life: 'Life Insurance',
        health: 'Health Insurance',
        auto: 'Auto Insurance',
        home: 'Home Insurance',
        travel: 'Travel Insurance',
        business: 'Business Insurance',
      };
      return categoryMap[policy.policyProductId.category] || 'General';
    }
    return 'General';
  }

  refreshPolicies(): void {
    this.isLoading = true;
    this.loadPolicies();
  }
}

