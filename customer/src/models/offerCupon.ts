export class OfferCupon {
  readonly id?: string;
  readonly description?: string;
  readonly code?: string;
  readonly startDate?: string;
  readonly validUntil?: string;
  readonly quantity?: number;
  readonly active?: boolean = true;
  readonly showApp?: boolean=false;
  readonly stores?: Array<{ storeId: string, storeName: string }>;
  readonly discountPercent?:number;
  readonly discountNumber?:number;
  readonly type?: any;
  readonly genericCoupon?: boolean;
  used?: number;
  usedInStore?: number;

  constructor() {
  }
}

