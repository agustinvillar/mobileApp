export class PaymentReference {
    status: PaymentStatus;
    paymentId: number;
    message?: string;
}
export enum PaymentStatus {
    IN_PROCESS, APPROVED, REJECTED
}