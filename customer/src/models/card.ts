export class Card {
    Id?: number;
    DateCreated?: Date;
    CardHolder?: CardHolder;
    Issuer?: Issuer;
    SecurityCode?: SecurityCode;
    PaymentMethod?: CardPaymentMethod;
    LastFourDigits?: string;
    FirstSixDigits?: string;
    ExpirationYear?: number;
    ExpirationMonth?: number;
    CustomerId?: string;
    Token?: string;
    DateLastUpdated?: Date;
    CardBin?: string;
    RequiresCVV?: boolean;
    SessionToken : string;
    TipAccepted : boolean;
    Type?: string;
}
export class CardHolder {
    Name?: string;
}
export class Issuer {
    Id?: string;
    Name?: string;
}
export class SecurityCode {
    Length?: number;
    CardLocation?: string;
}
export class CardPaymentMethod {
    Id?: string;
    Name?: string;
    PaymentTypeId?: string;
    Thumbnail?: string;
    SecureThumbnail?: string;
}