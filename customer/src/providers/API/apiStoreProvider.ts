import { GeneralProvider } from './general/general';
import { API_URL } from './../constants';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { PaymentType } from './../../providers/enums';
import { ErrorLog } from '../../models/ErrorLog';
import { LogProvider } from '../log/log';
import { PaymentForEmail } from './model/PaymentForEmail';

@Injectable()
export class ApiStoreProvider {

  constructor(
    private http: HttpClient, private generalProvider: GeneralProvider, public logProvider: LogProvider
  ) {}

  sendTableOpeningSR(store: Store, tableOpening: TableOpening) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendTable';
      const body = { storeId: Number(store.softId), tableNumber: tableOpening.tableNumber, guestQuantity: tableOpening.tableNumber }
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendTableOpeningSR SRTO46",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  sendTableClosedSR(store: Store, tableOpening: TableOpening) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/CloseTable';
      const body = { storeId: Number(store.softId), tableNumber: tableOpening.tableNumber, tableOpeningId: tableOpening.id }
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendTableClosedSR SRTC73",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  sendOrderToStoreSR(store: Store, tableNumber: Number, orders: Array<ItemSoftRestaurant>) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendOrder';
      const body = { storeId: Number(store.softId), tableNumber: tableNumber, orders: orders };
console.log('sendOrderToStoreSR: ', body)
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendOrderToStoreSR SRO64",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        // this.logProvider.logErrors(error);
        // this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  sendPaymentToSR(store: Store, totalToPay: Number, payment: PaymentForEmail, tableNumber: Number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendPayment';
      const body = { 
        storeId: Number(store.softId), 
        tableNumber: tableNumber, 
        monto: totalToPay, 
        formapago: payment.PaymentMethod, 
        efectivo: (payment.PaymentMethod == PaymentType.EFECTIVO)
      };
console.log('sendPaymentToSR: ', body)      
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise().catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "ApiStoreProvider",
          function: "sendPaymentToSR SRP65",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        // this.logProvider.logErrors(error);
        // this.logProvider.sendErrorViaEmail(error);
      });
    });
  }
}
