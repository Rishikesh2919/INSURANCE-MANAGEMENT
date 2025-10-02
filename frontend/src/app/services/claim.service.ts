import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApiService } from "./api.service";
import { Claim, ClaimCreateRequest, ClaimStatusUpdateRequest } from "../models";

@Injectable({
  providedIn: "root",
})
export class ClaimService {
  constructor(private apiService: ApiService) {}

  // Submit a new claim
  submitClaim(claimData: ClaimCreateRequest): Observable<Claim> {
    return this.apiService.post<Claim>("/claims", claimData);
  }

  // Get all claims (role-based access)
  getClaims(): Observable<Claim[]> {
    return this.apiService.get<Claim[]>("/claims");
  }

  // Get claim details
  getClaimDetails(id: string): Observable<Claim> {
    return this.apiService.get<Claim>(`/claims/${id}`);
  }

  // Update claim status (agent/admin only)
  updateClaimStatus(
    claimId: string,
    statusData: ClaimStatusUpdateRequest
  ): Observable<Claim> {
    return this.apiService.put<Claim>(`/claims/${claimId}/status`, statusData);
  }
}
