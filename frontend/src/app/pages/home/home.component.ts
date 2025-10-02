import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PolicyService } from '../../services/policy.service';
import { PolicyProduct } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  featuredPolicies: PolicyProduct[] = [];

  constructor(private policyService: PolicyService) {}

  ngOnInit(): void {
    this.loadFeaturedPolicies();
  }

  private loadFeaturedPolicies(): void {
    // Try to load from service first
    this.policyService.getPolicies().subscribe({
      next: (policies) => {
        this.featuredPolicies = Array.isArray(policies)
          ? policies.slice(0, 3)
          : this.getMockPolicies(); // Fallback to mock data
      },
      error: (error) => {
        console.error('Error loading policies:', error);
        // Use mock data if service fails
        this.featuredPolicies = this.getMockPolicies();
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
      },
    ];
  }
}
