export interface PolicyProduct {
  _id: string;
  code: string;
  title: string;
  description: string;
  premium: number;
  termMonths: number;
  minSumInsured: number;
  createdAt: Date;
  category?: string;
}

export interface UserPolicy {
  _id: string;
  userId: string;
  policyProductId: string | PolicyProduct; // Can be string or populated PolicyProduct
  policyProduct?: PolicyProduct;
  startDate: Date;
  endDate: Date;
  premiumPaid: number;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  assignedAgentId?: string;
  assignedAgent?: {
    _id: string;
    name: string;
    email: string;
  };
  nominee: {
    name: string;
    relation: string;
  };
  createdAt: Date;
}

export interface PolicyPurchaseRequest {
  startDate: string;
  termMonths: number;
  nominee: {
    name: string;
    relation: string;
  };
}

export interface PolicyCreateRequest {
  code: string;
  title: string;
  description: string;
  premium: number;
  termMonths: number;
  minSumInsured: number;
}
