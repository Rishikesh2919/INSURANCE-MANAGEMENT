import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PolicyService } from '../../services/policy.service';
import { PolicyProduct } from '../../models';

@Component({
  selector: 'app-policies',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './policies.component.html',
  styleUrls: ['./policies.component.css'],
})
export class PoliciesComponent implements OnInit {
  policies: PolicyProduct[] = [];
  filteredPolicies: PolicyProduct[] = [];
  isLoading = true;

  // Filter and search properties
  searchTerm = '';
  selectedCategory = '';
  selectedPriceRange = '';
  sortBy = 'name';
  isGridView = true;

  // Category mapping
  categoryMap: { [key: string]: string } = {
    life: 'Life Insurance',
    health: 'Health Insurance',
    auto: 'Auto Insurance',
    home: 'Home Insurance',
    travel: 'Travel Insurance',
    business: 'Business Insurance',
  };

  constructor(private policyService: PolicyService) {}

  ngOnInit(): void {
    this.loadPolicies();
  }

  private loadPolicies(): void {
    this.policyService.getPolicies().subscribe({
      next: (policies) => {
        this.policies = Array.isArray(policies)
          ? policies
          : this.getMockPolicies();
        this.filteredPolicies = [...this.policies];
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        // Use mock data if service fails
        this.policies = this.getMockPolicies();
        this.filteredPolicies = [...this.policies];
        this.applyFilters();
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

  onSearch(): void {
    this.applyFilters();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.policies];

    // Search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (policy) =>
          policy.title.toLowerCase().includes(searchLower) ||
          policy.description.toLowerCase().includes(searchLower) ||
          policy.code.toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(
        (policy) => policy.category === this.selectedCategory
      );
    }

    // Price range filter
    if (this.selectedPriceRange) {
      filtered = filtered.filter((policy) => {
        const premium = policy.premium;
        switch (this.selectedPriceRange) {
          case '0-1000':
            return premium < 1000;
          case '1000-2500':
            return premium >= 1000 && premium <= 2500;
          case '2500-5000':
            return premium > 2500 && premium <= 5000;
          case '5000+':
            return premium > 5000;
          default:
            return true;
        }
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.title.localeCompare(b.title);
        case 'name-desc':
          return b.title.localeCompare(a.title);
        case 'premium':
          return a.premium - b.premium;
        case 'premium-desc':
          return b.premium - a.premium;
        case 'coverage':
          return b.minSumInsured - a.minSumInsured;
        default:
          return 0;
      }
    });

    this.filteredPolicies = filtered;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedPriceRange = '';
    this.sortBy = 'name';
    this.applyFilters();
  }

  toggleView(): void {
    this.isGridView = !this.isGridView;
  }

  getCategoryName(category: string | undefined): string {
    if (!category) return 'General';
    return this.categoryMap[category] || category;
  }
}
