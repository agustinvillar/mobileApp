export class PaymentForEmail {
    Amount: number;
    Service: number;
    Status: string;
    CardBrand: string;
    Card: PaymentForEmailCard;
    PaymentMethod: string;
    Provider: number;
    Discount: number;
    RestoPercent: number;
    MenooPercent: number;
    RestoAmount: number;
    MenooAmount: number;
    Surcharge : number;
}
export class PaymentForEmailCard {
    ExpirationMonth: string;
    ExpirationYear: string;
    FirstSixDigits: string;
    LastFourDigits: string;
}