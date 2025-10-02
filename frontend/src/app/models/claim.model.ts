export interface Claim {
  _id: string;
  userId: string;
  userPolicyId: string;
  userPolicy?: {
    _id: string;
    policyProductId: {
      _id: string;
      title: string;
      code: string;
    };
  };
  incidentDate: Date;
  description: string;
  amountClaimed: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  decisionNotes?: string;
  decidedByAgentId?: string;
  decidedByAgent?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: Date;
}

export interface ClaimCreateRequest {
  policyId: string;
  incidentDate: string;
  description: string;
  amount: number;
}

export interface ClaimStatusUpdateRequest {
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes?: string;
}
