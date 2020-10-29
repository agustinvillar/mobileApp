export class OfferCupon {
  readonly id: string;
  readonly description: string;
  readonly code: string;
  readonly startDate?: string;
  readonly validUntil?: string;
  readonly quantity?: number;
  readonly active: boolean = true;
  readonly discountPercent?:number;
  readonly discountNumber?:number;
  readonly stores: Array<{ storeId: string, storeName: string }>;
  used: number;
  usedInStore?: number;

  constructor() {
  }
}

