import { GeneralProvider } from './general/general';
import { API_URL } from './../constants';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';

@Injectable()
export class ApiStoreProvider {


  constructor(private http: HttpClient, private generalProvider: GeneralProvider) {

  }

  sendTableOpeningSR(store: Store, tableOpening: TableOpening) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendTable';
      const body = { storeId: Number(store.softId), tableNumber: tableOpening.tableNumber, guestQuantity: tableOpening.tableNumber }
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise();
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
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  sendOrderToStoreSR(store: Store, tableNumber: Number, orders: Array<ItemSoftRestaurant>) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/SoftRest/SendOrder';
      const body = { storeId: Number(store.softId), tableNumber: tableNumber, orders: orders };
      const options = {
        headers: new HttpHeaders()
          .append('Content-Type', 'application/json')
          .append('Authorization', token)
      };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  //TODO: implementar los 2 servicios (CloseTable, SendPayment), con la misma url que los de arriba y el body que pase por correo.
}
