export class Table {
  storeId: string;
  numberId: number;
  capacity: number;
  isBusy?: boolean;
  qrCode?: string;
  hasWaiter?:boolean;
  hasMovement?:boolean;
  notification?:boolean;
  bookingDates?:Array<string>;
  
  constructor() {
  }
}
