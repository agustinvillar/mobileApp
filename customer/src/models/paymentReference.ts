export class PaymentReference {
    status: PaymentStatus;
    paymentId: number;
}
export enum PaymentStatus {
    IN_PROCESS, APPROVED, REJECTED
}