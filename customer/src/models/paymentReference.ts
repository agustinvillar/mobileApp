export class PaymentReference {
    status: 'IN_PROCESS' | 'APPROVED' | 'REJECTED';
    paymentId: number;
}