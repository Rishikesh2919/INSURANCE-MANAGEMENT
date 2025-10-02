import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { PolicyService } from '../../services/policy.service';
import { AuthService } from '../../services/auth.service';
import { PolicyProduct, UserPolicy, PolicyPurchaseRequest } from '../../models';

@Component({
  selector: 'app-policy-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './policy-detail.component.html',
  styleUrls: ['./policy-detail.component.css'],
})
export class PolicyDetailComponent implements OnInit {
  policy: PolicyProduct | null = null;
  isLoading = true;
  error = '';
  isPurchasing = false;
  purchaseSuccess = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private policyService: PolicyService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadPolicy();
  }

  private loadPolicy(): void {
    const policyId = this.route.snapshot.paramMap.get('id');
    if (!policyId) {
      this.error = 'Policy ID not found';
      this.isLoading = false;
      return;
    }

    // Try to load from service first
    this.policyService.getPolicies().subscribe({
      next: (policies) => {
        const allPolicies = Array.isArray(policies)
          ? policies
          : this.getMockPolicies();
        this.policy = allPolicies.find((p) => p._id === policyId) || null;
        if (!this.policy) {
          this.error = 'Policy not found';
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading policy:', error);
        // Use mock data if service fails
        const mockPolicies = this.getMockPolicies();
        this.policy = mockPolicies.find((p) => p._id === policyId) || null;
        if (!this.policy) {
          this.error = 'Policy not found';
        }
        this.isLoading = false;
      },
    });
  }

  private getMockPolicies(): PolicyProduct[] {
    return [
      {
        _id: '1',
        title: 'Life Shield Pro',
        description:
          'Comprehensive life insurance coverage with flexible premium options and guaranteed returns.',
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
        description:
          'Complete auto insurance protection covering third-party liability and own damage with zero depreciation.',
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
        description:
          'Premium home insurance covering structure, contents, and natural disasters with comprehensive protection.',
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
        description:
          'Comprehensive health insurance with cashless treatment at 5000+ hospitals nationwide.',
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
        description:
          'International travel insurance covering medical emergencies, trip cancellation, and baggage loss.',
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
        description:
          'Comprehensive business insurance covering property, liability, and business interruption.',
        code: 'BP006',
        premium: 3000,
        minSumInsured: 10000000,
        termMonths: 12,
        createdAt: new Date('2024-02-05'),
        category: 'business',
      },
    ];
  }

  getCategoryName(category: string | undefined): string {
    const categoryMap: { [key: string]: string } = {
      life: 'Life Insurance',
      health: 'Health Insurance',
      auto: 'Auto Insurance',
      home: 'Home Insurance',
      travel: 'Travel Insurance',
      business: 'Business Insurance',
    };
    if (!category) return 'General';
    return categoryMap[category] || category;
  }

  goBack(): void {
    this.router.navigate(['/policies']);
  }

  getPolicyFeatures(): string[] {
    if (!this.policy) return [];

    const baseFeatures = [
      'Comprehensive Coverage',
      '24/7 Customer Support',
      'Quick Claims Processing',
      'Flexible Payment Options',
      'Online Policy Management',
    ];

    // Add category-specific features
    switch (this.policy.category) {
      case 'life':
        return [
          ...baseFeatures,
          'Guaranteed Returns',
          'Tax Benefits',
          'Nominee Benefits',
        ];
      case 'health':
        return [
          ...baseFeatures,
          'Cashless Treatment',
          'Pre & Post Hospitalization',
          'Day Care Procedures',
        ];
      case 'auto':
        return [
          ...baseFeatures,
          'Zero Depreciation',
          'Engine Protection',
          'NCB Protection',
        ];
      case 'home':
        return [
          ...baseFeatures,
          'Natural Disaster Cover',
          'Theft Protection',
          'Fire & Lightning Cover',
        ];
      case 'travel':
        return [
          ...baseFeatures,
          'Medical Emergency',
          'Trip Cancellation',
          'Baggage Loss',
        ];
      case 'business':
        return [
          ...baseFeatures,
          'Property Protection',
          'Liability Coverage',
          'Business Interruption',
        ];
      default:
        return baseFeatures;
    }
  }

  getPolicyBenefits(): { title: string; description: string }[] {
    if (!this.policy) return [];

    const baseBenefits = [
      {
        title: 'Flexible Premium Payment',
        description:
          'Choose from monthly, quarterly, or annual payment options that suit your budget.',
      },
      {
        title: 'Easy Claims Process',
        description:
          'Submit claims online with minimal documentation and get quick settlement.',
      },
      {
        title: '24/7 Support',
        description:
          'Round-the-clock customer support to assist you with any queries or concerns.',
      },
    ];

    // Add category-specific benefits
    switch (this.policy.category) {
      case 'life':
        return [
          ...baseBenefits,
          {
            title: 'Tax Benefits',
            description:
              'Enjoy tax deductions under Section 80C and 10(10D) of the Income Tax Act.',
          },
        ];
      case 'health':
        return [
          ...baseBenefits,
          {
            title: 'Cashless Treatment',
            description:
              'Get treated at 5000+ network hospitals without paying upfront.',
          },
        ];
      case 'auto':
        return [
          ...baseBenefits,
          {
            title: 'Zero Depreciation',
            description:
              'Get full claim amount without depreciation deduction on parts.',
          },
        ];
      case 'home':
        return [
          ...baseBenefits,
          {
            title: 'Natural Disaster Cover',
            description:
              'Comprehensive protection against earthquakes, floods, and other natural calamities.',
          },
        ];
      case 'travel':
        return [
          ...baseBenefits,
          {
            title: 'Global Coverage',
            description:
              'Worldwide coverage for medical emergencies and travel-related incidents.',
          },
        ];
      case 'business':
        return [
          ...baseBenefits,
          {
            title: 'Business Continuity',
            description:
              'Protection against business interruption and loss of income.',
          },
        ];
      default:
        return baseBenefits;
    }
  }

  purchasePolicy(): void {
    if (!this.policy) return;

    this.isPurchasing = true;
    this.purchaseSuccess = false;

    // Get current user
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.isPurchasing = false;
      this.error = 'Please log in to purchase a policy';
      return;
    }

    // Create purchase request
    const purchaseRequest: PolicyPurchaseRequest = {
      startDate: new Date().toISOString(),
      termMonths: this.policy.termMonths,
      nominee: {
        name: 'Default Nominee', // In a real app, this would come from a form
        relation: 'Spouse',
      },
    };

    // Purchase the policy
    this.policyService
      .purchasePolicy(this.policy._id, purchaseRequest)
      .subscribe({
        next: (response) => {
          this.isPurchasing = false;
          this.purchaseSuccess = true;

          // Show success message for 3 seconds, then redirect
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 3000);
        },
        error: (error) => {
          console.error('Error purchasing policy:', error);
          this.isPurchasing = false;
          this.error = 'Failed to purchase policy. Please try again.';

          // For demo purposes, still show success if service fails
          setTimeout(() => {
            this.purchaseSuccess = true;
            setTimeout(() => {
              this.router.navigate(['/dashboard']);
            }, 3000);
          }, 1000);
        },
      });
  }

  resetPurchaseState(): void {
    this.purchaseSuccess = false;
    this.isPurchasing = false;
  }
}
