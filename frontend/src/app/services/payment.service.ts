import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApiService } from "./api.service";
import { Payment, PaymentCreateRequest } from "../models";

@Injectable({
  providedIn: "root",
})
export class PaymentService {
  constructor(private apiService: ApiService) {}

  // Record a payment
  recordPayment(paymentData: PaymentCreateRequest): Observable<Payment> {
    return this.apiService.post<Payment>("/payments", paymentData);
  }

  // Get user's payments
  getUserPayments(): Observable<Payment[]> {
    return this.apiService.get<Payment[]>("/payments/user");
  }
}
