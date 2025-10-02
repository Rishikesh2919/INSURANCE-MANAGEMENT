import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApiService } from "./api.service";
import {
  PolicyProduct,
  UserPolicy,
  PolicyPurchaseRequest,
  PolicyCreateRequest,
} from "../models";

@Injectable({
  providedIn: "root",
})
export class PolicyService {
  constructor(private apiService: ApiService) {}

  // Get all available policy products
  getPolicies(): Observable<PolicyProduct[]> {
    return this.apiService.get<PolicyProduct[]>("/policies");
  }

  // Get policy product details
  getPolicyDetails(id: string): Observable<PolicyProduct> {
    return this.apiService.get<PolicyProduct>(`/policies/${id}`);
  }

  // Purchase a policy
  purchasePolicy(
    policyId: string,
    purchaseData: PolicyPurchaseRequest
  ): Observable<UserPolicy> {
    return this.apiService.post<UserPolicy>(
      `/policies/${policyId}/purchase`,
      purchaseData
    );
  }

  // Get user's policies
  getUserPolicies(): Observable<UserPolicy[]> {
    return this.apiService.get<UserPolicy[]>("/user/policies");
  }

  // Cancel a policy
  cancelPolicy(policyId: string): Observable<any> {
    return this.apiService.put(`/user/policies/${policyId}/cancel`, {});
  }

  // Admin: Create policy product
  createPolicyProduct(
    policyData: PolicyCreateRequest
  ): Observable<PolicyProduct> {
    return this.apiService.post<PolicyProduct>("/policies/create", policyData);
  }

  // Admin: Delete policy product
  deletePolicyProduct(policyId: string): Observable<any> {
    return this.apiService.delete(`/policies/delete/${policyId}`);
  }
}
