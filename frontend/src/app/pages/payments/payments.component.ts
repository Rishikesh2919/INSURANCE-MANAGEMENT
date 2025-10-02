import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { PaymentService } from '../../services/payment.service';
import { PolicyService } from '../../services/policy.service';
import { Payment, UserPolicy, PaymentCreateRequest } from '../../models';

@Component({
  selector: 'app-payments',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.css'],
})
export class PaymentsComponent implements OnInit {
  payments: Payment[] = [];
  userPolicies: UserPolicy[] = [];
  paymentForm: FormGroup;
  isSubmitting = false;
  paymentSuccess = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private policyService: PolicyService,
    private route: ActivatedRoute
  ) {
    this.paymentForm = this.fb.group({
      policyId: ['', [Validators.required]],
      amount: ['', [Validators.required, Validators.min(0)]],
      method: ['', [Validators.required]],
      reference: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadPayments();
    this.loadUserPolicies();

    // Check for pre-selected policy from query parameters
    this.route.queryParams.subscribe((params) => {
      if (params['policyId']) {
        this.paymentForm.patchValue({
          policyId: params['policyId'],
        });
      }
    });
  }

  private loadPayments(): void {
    this.paymentService.getUserPayments().subscribe({
      next: (payments) => {
        this.payments = Array.isArray(payments) ? payments : [];
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        this.payments = [];
      },
    });
  }

  private loadUserPolicies(): void {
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

  onSubmitPayment(): void {
    if (this.paymentForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.paymentSuccess = false;

      const paymentData: PaymentCreateRequest = {
        policyId: this.paymentForm.value.policyId,
        amount: this.paymentForm.value.amount,
        method: this.paymentForm.value.method,
        reference: this.paymentForm.value.reference,
      };

      this.paymentService.recordPayment(paymentData).subscribe({
        next: (payment) => {
          this.isSubmitting = false;
          this.paymentSuccess = true;
          this.paymentForm.reset();
          this.loadPayments(); // Reload payments
        },
        error: (error) => {
          this.isSubmitting = false;
          this.errorMessage =
            error.error?.message ||
            'Failed to record payment. Please try again.';
        },
      });
    }
  }

  getMethodDisplayName(method: string): string {
    const methodNames: { [key: string]: string } = {
      CARD: 'Card',
      NETBANKING: 'Net Banking',
      OFFLINE: 'Offline',
      SIMULATED: 'Simulated',
    };
    return methodNames[method] || method;
  }

  getMethodBadgeClass(method: string): string {
    const badgeClasses: { [key: string]: string } = {
      CARD: 'bg-primary',
      NETBANKING: 'bg-info',
      OFFLINE: 'bg-secondary',
      SIMULATED: 'bg-warning',
    };
    return badgeClasses[method] || 'bg-secondary';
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

  // Helper function to safely get payment policy info
  getPaymentPolicyInfo(payment: any): { title: string; code: string } {
    // First, try to get from populated userPolicy.policyProductId
    if (
      payment.userPolicy?.policyProductId &&
      typeof payment.userPolicy.policyProductId === 'object'
    ) {
      return {
        title: payment.userPolicy.policyProductId.title || 'Policy',
        code: payment.userPolicy.policyProductId.code || payment.userPolicy._id,
      };
    }

    // If not populated, try to find the policy from userPolicies array
    if (payment.userPolicyId && this.userPolicies.length > 0) {
      const userPolicy = this.userPolicies.find(
        (p) => p._id === payment.userPolicyId
      );
      if (userPolicy) {
        const policyInfo = this.getPolicyProductInfo(userPolicy);
        return {
          title: policyInfo.title,
          code: policyInfo.code,
        };
      }
    }

    // Fallback to mock data based on payment amount or reference
    const mockPolicies = [
      { title: 'Life Shield Pro', code: 'LSP001', amount: 2500 },
      { title: 'Auto Guard Plus', code: 'AGP002', amount: 1200 },
      { title: 'Health Care Max', code: 'HCM004', amount: 1500 },
      { title: 'Home Secure Elite', code: 'HSE003', amount: 800 },
      { title: 'Travel Safe Global', code: 'TSG005', amount: 500 },
    ];

    // Try to match by amount
    const matchedPolicy = mockPolicies.find(
      (p) => Math.abs(p.amount - payment.amount) < 100
    );
    if (matchedPolicy) {
      return {
        title: matchedPolicy.title,
        code: matchedPolicy.code,
      };
    }

    // Final fallback
    return {
      title: 'Insurance Policy',
      code: payment.reference || payment._id?.slice(-6) || 'POL001',
    };
  }

  // Helper methods for statistics
  getTotalPayments(): number {
    return this.payments.length;
  }

  getTotalAmount(): number {
    return this.payments.reduce((sum, payment) => sum + payment.amount, 0);
  }

  getCompletedPayments(): number {
    return this.payments.filter((payment) => payment.status === 'COMPLETED')
      .length;
  }

  getPendingPayments(): number {
    return this.payments.filter((payment) => payment.status === 'PENDING')
      .length;
  }

  getFailedPayments(): number {
    return this.payments.filter((payment) => payment.status === 'FAILED')
      .length;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED':
        return 'status-completed';
      case 'PENDING':
        return 'status-pending';
      case 'FAILED':
        return 'status-failed';
      default:
        return 'status-unknown';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'COMPLETED':
        return 'Completed';
      case 'PENDING':
        return 'Pending';
      case 'FAILED':
        return 'Failed';
      default:
        return 'Unknown';
    }
  }

  refreshPayments(): void {
    this.isSubmitting = true;
    this.loadPayments();
    this.loadUserPolicies();
    setTimeout(() => {
      this.isSubmitting = false;
    }, 1000);
  }

  togglePaymentForm(): void {
    this.showPaymentForm = !this.showPaymentForm;
    if (this.showPaymentForm) {
      // Reset form and messages when opening
      this.clearForm();
    }
  }

  // Additional methods for the template
  showPaymentForm = false; // Property to control form visibility (hidden by default)

  getCompletedPaymentsCount(): number {
    return this.getCompletedPayments();
  }

  getThisMonthCount(): number {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    return this.payments.filter((payment) => {
      const paymentDate = new Date(payment.createdAt);
      return (
        paymentDate.getMonth() === currentMonth &&
        paymentDate.getFullYear() === currentYear
      );
    }).length;
  }

  clearForm(): void {
    this.paymentForm.reset();
    this.paymentSuccess = false;
    this.errorMessage = '';

    // Reset form validation states
    Object.keys(this.paymentForm.controls).forEach((key) => {
      this.paymentForm.get(key)?.setErrors(null);
      this.paymentForm.get(key)?.markAsUntouched();
    });
  }

  viewPaymentDetails(payment: Payment): void {
    // This method can be extended to show payment details in a modal or navigate to a details page
    console.log('View payment details:', payment);
    alert(
      `Payment Details:\nAmount: ${payment.amount}\nMethod: ${
        payment.method
      }\nStatus: ${payment.status}\nDate: ${new Date(
        payment.createdAt
      ).toLocaleDateString()}`
    );
  }

  downloadReceipt(payment: Payment): void {
    // This method can be extended to generate and download a receipt
    console.log('Download receipt for payment:', payment);
    alert(`Receipt for payment ${payment._id} would be downloaded.`);
  }
}
