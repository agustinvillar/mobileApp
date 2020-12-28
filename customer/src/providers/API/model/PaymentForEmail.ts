export class PaymentForEmail {
    Amount: number;
    Service: number;
    Status: string;
    CardBrand: string;
    Card: PaymentForEmailCard;
    PaymentMethod: string;
    Provider: number;
    RestoPercent: number;
    MenooPercent: number;
    RestoAmount: number;
    MenooAmount: number;
    Surcharge: number;
    Discounts: Discount[];
}
export class PaymentForEmailCard {
    ExpirationMonth: string;
    ExpirationYear: string;
    FirstSixDigits: string;
    LastFourDigits: string;
}
export class Discount {
    Name: string;
    Amount: number;
    Type: number;   // SURCHARGE = 0,    // DISCOUNT = 1,    // NORMAL = 2,    // IVA = 3
}