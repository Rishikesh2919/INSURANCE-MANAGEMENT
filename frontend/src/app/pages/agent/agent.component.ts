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
import { ClaimService } from '../../services/claim.service';
import { Claim, ClaimStatusUpdateRequest } from '../../models';

@Component({
  selector: 'app-agent',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  templateUrl: './agent.component.html',
  styleUrls: ['./agent.component.css'],
})
export class AgentComponent implements OnInit {
  claims: Claim[] = [];
  filteredClaims: Claim[] = [];
  selectedClaim: Claim | null = null;
  statusUpdateForm: FormGroup;
  statusFilter = '';
  sortOrder: 'asc' | 'desc' = 'desc';

  stats = {
    pendingClaims: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
    totalClaims: 0,
  };

  updateSuccess = false;
  errorMessage = '';

  constructor(private fb: FormBuilder, private claimService: ClaimService) {
    this.statusUpdateForm = this.fb.group({
      status: ['', [Validators.required]],
      notes: [''],
    });
  }

  ngOnInit(): void {
    this.loadClaims();
  }

  private loadClaims(): void {
    this.claimService.getClaims().subscribe({
      next: (claims) => {
        this.claims = Array.isArray(claims) ? claims : [];
        this.filteredClaims = [...this.claims];
        this.calculateStats();
        this.sortClaims();
      },
      error: (error) => {
        console.error('Error loading claims:', error);
        this.claims = [];
        this.filteredClaims = [];
        this.calculateStats();
      },
    });
  }

  private calculateStats(): void {
    this.stats.pendingClaims = this.claims.filter(
      (c) => c.status === 'PENDING'
    ).length;
    this.stats.approvedClaims = this.claims.filter(
      (c) => c.status === 'APPROVED'
    ).length;
    this.stats.rejectedClaims = this.claims.filter(
      (c) => c.status === 'REJECTED'
    ).length;
    this.stats.totalClaims = this.claims.length;
  }

  viewClaimDetails(claim: Claim): void {
    console.log('View claim details:', claim);
  }

  updateClaimStatus(claim: Claim, status: string): void {
    this.selectedClaim = claim;
    this.statusUpdateForm.patchValue({
      status: status,
      notes: '',
    });

    const modal = document.getElementById('claimStatusModal');
    if (modal) {
      const bsModal = new (window as any).bootstrap.Modal(modal);
      bsModal.show();
    }
  }

  // Direct approve method
  approveClaim(claim: Claim): void {
    const statusData: ClaimStatusUpdateRequest = {
      status: 'APPROVED',
      notes: 'Approved by agent',
    };

    this.claimService.updateClaimStatus(claim._id, statusData).subscribe({
      next: () => {
        // Update the claim in the local array
        const index = this.claims.findIndex((c) => c._id === claim._id);
        if (index !== -1) {
          this.claims[index].status = 'APPROVED';
        }

        // Update filtered claims
        const filteredIndex = this.filteredClaims.findIndex(
          (c) => c._id === claim._id
        );
        if (filteredIndex !== -1) {
          this.filteredClaims[filteredIndex].status = 'APPROVED';
        }

        this.calculateStats();
        this.updateSuccess = true;

        // Clear success message after 3 seconds
        setTimeout(() => {
          this.updateSuccess = false;
        }, 3000);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Failed to approve claim. Please try again.';

        // Clear error message after 5 seconds
        setTimeout(() => {
          this.errorMessage = '';
        }, 5000);
      },
    });
  }

  // Direct reject method
  rejectClaim(claim: Claim): void {
    const statusData: ClaimStatusUpdateRequest = {
      status: 'REJECTED',
      notes: 'Rejected by agent',
    };

    this.claimService.updateClaimStatus(claim._id, statusData).subscribe({
      next: () => {
        // Update the claim in the local array
        const index = this.claims.findIndex((c) => c._id === claim._id);
        if (index !== -1) {
          this.claims[index].status = 'REJECTED';
        }

        // Update filtered claims
        const filteredIndex = this.filteredClaims.findIndex(
          (c) => c._id === claim._id
        );
        if (filteredIndex !== -1) {
          this.filteredClaims[filteredIndex].status = 'REJECTED';
        }

        this.calculateStats();
        this.updateSuccess = true;

        // Clear success message after 3 seconds
        setTimeout(() => {
          this.updateSuccess = false;
        }, 3000);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Failed to reject claim. Please try again.';

        // Clear error message after 5 seconds
        setTimeout(() => {
          this.errorMessage = '';
        }, 5000);
      },
    });
  }

  onStatusUpdate(): void {
    if (this.statusUpdateForm.valid && this.selectedClaim) {
      const statusData: ClaimStatusUpdateRequest = {
        status: this.statusUpdateForm.value.status,
        notes: this.statusUpdateForm.value.notes,
      };

      this.claimService
        .updateClaimStatus(this.selectedClaim._id, statusData)
        .subscribe({
          next: () => {
            this.updateSuccess = true;
            this.loadClaims();
            this.selectedClaim = null;
            this.statusUpdateForm.reset();

            const modal = document.getElementById('claimStatusModal');
            if (modal) {
              const bsModal = (window as any).bootstrap.Modal.getInstance(
                modal
              );
              bsModal.hide();
            }
          },
          error: (error) => {
            this.errorMessage =
              error.error?.message ||
              'Failed to update claim status. Please try again.';
          },
        });
    }
  }

  // Helper methods for UI
  filterClaims(status: string): void {
    this.statusFilter = status;
    if (status === '') {
      this.filteredClaims = [...this.claims];
    } else {
      this.filteredClaims = this.claims.filter(
        (claim) => claim.status === status
      );
    }
    this.sortClaims();
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.sortClaims();
  }

  private sortClaims(): void {
    this.filteredClaims.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return this.sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }

  viewAllClaims(): void {
    this.statusFilter = '';
    this.filteredClaims = [...this.claims];
    this.sortClaims();
  }

  clearFilters(): void {
    this.statusFilter = '';
    this.filteredClaims = [...this.claims];
    this.sortClaims();
  }

  refreshData(): void {
    this.loadClaims();
  }

  exportData(): void {
    // Simple CSV export functionality
    const csvContent = this.generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'claims-export.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private generateCSV(): string {
    const headers = [
      'Claim ID',
      'Policy',
      'Amount',
      'Status',
      'Submitted',
      'Incident Date',
    ];
    const rows = this.filteredClaims.map((claim) => [
      claim._id.slice(-8),
      claim.userPolicy?.policyProductId?.title || 'Unknown',
      claim.amountClaimed,
      claim.status,
      new Date(claim.createdAt).toLocaleDateString(),
      new Date(claim.incidentDate).toLocaleDateString(),
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  }

  // Trend calculation methods
  getPendingTrend(): number {
    // Mock trend calculation - in real app, this would compare with previous period
    return Math.floor(Math.random() * 5);
  }

  getApprovedTrend(): number {
    return Math.floor(Math.random() * 3);
  }

  getRejectedTrend(): number {
    return Math.floor(Math.random() * 2);
  }
}
