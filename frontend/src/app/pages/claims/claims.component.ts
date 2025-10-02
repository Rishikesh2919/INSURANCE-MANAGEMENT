import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ClaimService } from '../../services/claim.service';
import { PolicyService } from '../../services/policy.service';
import { AuthService } from '../../services/auth.service';
import { Claim, UserPolicy, ClaimCreateRequest } from '../../models';

@Component({
  selector: 'app-claims',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './claims.component.html',
  styleUrls: ['./claims.component.css'],
})
export class ClaimsComponent implements OnInit {
  claims: Claim[] = [];
  userPolicies: UserPolicy[] = [];
  claimForm: FormGroup;
  isSubmitting = false;
  claimSuccess = false;
  errorMessage = '';
  isCustomer = false;
  showClaimForm = false;

  constructor(
    private fb: FormBuilder,
    private claimService: ClaimService,
    private policyService: PolicyService,
    public authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.claimForm = this.fb.group({
      policyId: ['', [Validators.required]],
      incidentDate: ['', [Validators.required]],
      amount: ['', [Validators.required, Validators.min(0)]],
      description: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    // Check authentication status and user role
    this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.isCustomer = this.authService.isCustomer();
        console.log('Current user:', user);
        console.log('Is customer:', this.isCustomer);
        console.log('User role:', user.role);
      } else {
        this.isCustomer = false;
        console.log('No user logged in');
      }
    });

    this.loadClaims();
    this.loadUserPolicies();

    // Check for pre-selected policy from query parameters and clear them
    this.route.queryParams.subscribe((params) => {
      if (params['policyId']) {
        this.claimForm.patchValue({
          policyId: params['policyId'],
        });
        // Clear query parameters after applying them to prevent re-application
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true,
        });
      }
    });
  }

  private loadClaims(): void {
    this.claimService.getClaims().subscribe({
      next: (claims) => {
        this.claims = Array.isArray(claims) ? claims : [];
      },
      error: (error) => {
        console.error('Error loading claims:', error);
        this.claims = [];
      },
    });
  }

  private loadUserPolicies(): void {
    if (this.authService.isAuthenticated()) {
      this.policyService.getUserPolicies().subscribe({
        next: (policies) => {
          this.userPolicies = Array.isArray(policies) ? policies : [];
        },
        error: (error) => {
          console.error('Error loading policies:', error);
          this.userPolicies = [];
        },
      });
    }
  }

  onSubmitClaim(): void {
    console.log('Form validity:', this.claimForm.valid);
    console.log('Form value:', this.claimForm.value);
    console.log('Form errors:', this.claimForm.errors);

    if (this.claimForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.claimSuccess = false;

      const claimData: ClaimCreateRequest = {
        policyId: this.claimForm.value.policyId,
        incidentDate: this.claimForm.value.incidentDate,
        description: this.claimForm.value.description,
        amount: this.claimForm.value.amount,
      };

      console.log('Submitting claim data:', claimData);

      this.claimService.submitClaim(claimData).subscribe({
        next: (claim) => {
          this.isSubmitting = false;
          this.claimSuccess = true;
          this.errorMessage = '';

          // Use the improved clearForm method
          this.clearForm();

          // Reload claims to show the new claim
          this.loadClaims();

          // Hide success message after 3 seconds
          setTimeout(() => {
            this.claimSuccess = false;
          }, 3000);
        },
        error: (error) => {
          this.isSubmitting = false;
          this.errorMessage =
            error.error?.message || 'Failed to submit claim. Please try again.';
        },
      });
    }
  }

  viewClaimDetails(claim: Claim): void {
    // Navigate to claim details or show modal
    console.log('View claim details:', claim);
  }

  clearForm(): void {
    // Reset form to initial state
    this.claimForm.reset();
    this.claimForm.markAsUntouched();
    this.claimForm.markAsPristine();

    // Clear all form control values explicitly
    Object.keys(this.claimForm.controls).forEach((key) => {
      this.claimForm.get(key)?.setValue('');
      this.claimForm.get(key)?.markAsUntouched();
      this.claimForm.get(key)?.markAsPristine();
    });

    this.errorMessage = '';
    this.claimSuccess = false;
    console.log('Form cleared. Form validity:', this.claimForm.valid);
    console.log('Form value after clear:', this.claimForm.value);
  }

  isFormReady(): boolean {
    return this.claimForm.valid && !this.isSubmitting;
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

  // Helper function to safely get claim policy info
  getClaimPolicyInfo(claim: any): { title: string; code: string } {
    if (
      claim.userPolicy?.policyProductId &&
      typeof claim.userPolicy.policyProductId === 'object'
    ) {
      return {
        title: claim.userPolicy.policyProductId.title || 'Policy',
        code: claim.userPolicy.policyProductId.code || claim.userPolicy._id,
      };
    }
    return {
      title: 'Policy',
      code: claim.userPolicy?._id || 'Unknown',
    };
  }

  // Helper methods for stats
  getPendingClaimsCount(): number {
    return this.claims.filter(claim => claim.status === 'PENDING').length;
  }

  getApprovedClaimsCount(): number {
    return this.claims.filter(claim => claim.status === 'APPROVED').length;
  }

  getTotalClaimAmount(): number {
    return this.claims.reduce((total, claim) => total + claim.amountClaimed, 0);
  }

  toggleClaimForm(): void {
    this.showClaimForm = !this.showClaimForm;
    if (!this.showClaimForm) {
      this.clearForm();
    }
  }

  refreshClaims(): void {
    this.loadClaims();
    this.loadUserPolicies();
  }
}
