import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { ExternalTableOpening } from '../../models/ExternalTableOpening';
import { Order } from '../../models/order';
import { RequestOptions } from '@angular/http';
import { ISrOpening } from '../../models/srOpening';
import { ItemSoftRestaurant } from '../../models/ItemSoftRestaurant';
import { HTTP_RESPONSE_200 } from "../../providers/constants";

@Injectable()
export class ApiStoreProvider {
  

  constructor(private http: HttpClient) {
    
  }
  

  getItemListFromStore(id) {
    const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/stores/'+ id +'/menu';
    return new Promise<any>((resolve, reject) => {
      this.http.get(url).subscribe(itemList => {
        resolve(itemList);
        console.log(itemList);
      }, error => {
        reject(error);
      });
    });
  }

  createMenooToken() {
    return new Promise<any>((resolve, reject) => {
      this.http.post('http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/CreateToken', '').subscribe(token => {
        resolve(token);
      }, error => {
        reject(error);
      });
    });
  }

  getAccountKitToken(menooToken) {
    const url = 'http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/Get';
    return new Promise<any>((resolve, reject) => {
      this.http.get(url, { params: { menooToken: menooToken } }).subscribe(token => {
        resolve(token);
      }, error => {
        reject(error);
      });
    });
  }

  prepareAccountKitLogin() {
    return new Promise((resolve, reject) => {
      const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/users/accountkitlogin';
      this.http.get(url).subscribe(state => {
        resolve(state);
      }, error => {
        reject(error);
      });
    });
  }

  getIdentityFromExternal(code, state) {
    return new Promise((resolve, reject) => {
      const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/users/getfromexternal';
      const body = { Code: code, State: state };
      this.http.post(url, body).subscribe((response) => {
        resolve(response);
      }, error => {
        reject(error);
      });
    });
  }

  sendTableOpeningSR(store: Store, tableOpening: TableOpening, time){
    return new Promise<any>((resolve, reject) => {
      const url = '/api/controlador.ctr?action=Menoo&tipo=abrirmesa';
      const body = {  storeId: Number(store.softId) , tableNumber: tableOpening.tableNumber,  guestQuantity: tableOpening.tableNumber }
      this.http.post(url, body).subscribe((response) => {
        resolve(response);
      }, error => {
        if (error.status ==  HTTP_RESPONSE_200){
          resolve(error);
        }
        reject(error);
      });
    });
  }

  sendOrderToStoreSR(store: Store, tableNumber: Number, orders: Array<ItemSoftRestaurant>){
    return new Promise<any>((resolve, reject) => {
      const url = '/api/controlador.ctr?action=Menoo&tipo=mandarorden';
      const body = {  storeId: Number(store.softId) ,  tableNumber: tableNumber,  orders: JSON.stringify(orders) }
      this.http.post(url, body).subscribe((response) => {
        console.log("devuelve: ", response);
        resolve(response);
      }, error => {
        if (error.status ==  HTTP_RESPONSE_200){
          console.log("devuelve: ", error);
          resolve(error);
        }
        console.log("devuelve: ", error);
        reject(error);
      });
    });
  }
  // createValidUser(user: User) {
  //   return new Promise((resolve, reject) => {

  //     if (!user || !user.lastName || !user.name || !user.phone || !user.email) {
  //       reject('User has empty values');
  //     }

  //     const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/users';
  //     const body = {
  //       LastName: user.lastName,
  //       Name: user.name,
  //       PhoneNumber: user.phone,
  //       Email: user.email
  //     };
  //     this.http.post(url, body).subscribe((token) => {
  //       resolve(token);
  //     }, error => {
  //       reject(error);
  //     })
  //   });
  // }

}
