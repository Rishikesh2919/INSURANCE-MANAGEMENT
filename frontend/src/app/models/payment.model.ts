export interface Payment {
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
  amount: number;
  method: 'CARD' | 'NETBANKING' | 'OFFLINE' | 'SIMULATED';
  reference: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: Date;
}

export interface PaymentCreateRequest {
  policyId: string;
  amount: number;
  method: 'CARD' | 'NETBANKING' | 'OFFLINE' | 'SIMULATED';
  reference: string;
}
