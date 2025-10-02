export interface AdminSummary {
  totalUsers: number;
  totalPolicies: number;
  totalClaims: number;
  pendingClaims: number;
  totalPayments: number;
  totalRevenue: number;
}

export interface AuditLog {
  _id: string;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  actorId?: string;
  actor?: {
    _id: string;
    name: string;
    email: string;
  };
  details: string;
  ip?: string;
  timestamp?: Date;
  createdAt: Date;
}

export interface Agent {
  _id: string;
  name: string;
  email: string;
  role?: 'agent';
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt?: Date;
}

export interface AgentCreateRequest {
  name: string;
  email: string;
  password: string;
}

export interface AgentAssignmentRequest {
  policyId?: string;
  claimId?: string;
}
