import { API_URL, JWT, API_SUPER_USER } from './../../constants';
import { Injectable } from '@angular/core';
import moment, { Moment } from 'moment';
import firebase from 'firebase';
import { Events, IonicApp } from 'ionic-angular';
import { interval } from 'rxjs/observable/interval'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingsProvider } from '../../settings/settings';
import { LogProvider } from '../../log/log';
import { UserProvider } from '../../user/user';
import {Device} from '@ionic-native/device';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private testingEnvironment;
  private dontShowServerDate = false;
  private serverTime: string;
  private error: any;
  private options = {    headers: new HttpHeaders({ 'Content-Type': 'application/json' })  };


  constructor(private device : Device,private http: HttpClient,public events: Events, public settingsProvider: SettingsProvider,
    public logProvider: LogProvider) {
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();

    this.getServerTime().then(time => {
      this.serverTime = time;
      interval(1000 * 60).subscribe(x => {
        this.getServerTime().then(time => {
          this.serverTime = time;
        });
      });
    });
  }

  init() {

  }

  getServerIncremental() {

    return new Promise<any>((resolve, reject) => {
      if (this.testingEnvironment && this.dontShowServerDate) {
        resolve(Date.now);
      } else {
        this.http.post(API_URL + 'api/Utils/Incremental', '').subscribe(time => {
          resolve(Number(time));
        }, error => {
          reject(error);
        });
      }
    });
  }

  logErrors(error) {
    let err = [];
    err.push(error);
      const body = {
        Errores: err
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
    return this.http.post(API_URL + 'api/Utils/ErrorLog', body, options).toPromise();
    
  }

  sendErrorViaEmail(error) {
    if (this.testingEnvironment == false) {
      const body = {
        "To": ["soporte@menoo.com.uy"],
        "CC": [],
        "CCO": [],
        "Title": `Error en Pagina ${error.module}`,
        "Body": `<h1>Ocurrio un error: </h1><br><p>Error en: ${error.page}</p> <br> <p>Funcion: ${error.function}</p> <br> <p>Detalle: ${error.error}</p><br><p>Usuario: ${error.userId}</p>`,
        "IsHtml": true,
        "DisplayName": "MenooError"
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.post(API_URL + 'api/Messaging/Email', body, options).toPromise();
    }
    else {
      return false;
    }
  }

  getCalculatedTime() {
    return moment(this.serverTime, 'YYYY-MM-DD HH:mm:ss');
  }

  getServerTime() {
    if (this.testingEnvironment && this.dontShowServerDate) {
      return new Promise<any>((resolve, reject) => {
        resolve(moment())
      });
    } else {
      const url = API_URL + 'api/Utils/Date';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }

  generateTokenAutentication() {
    return new Promise<string>((resolve, reject) => {
      let isExpired = true;
      if (JWT && JWT.Expires)
        isExpired = moment(JWT.DateExpires).diff(moment(), 'seconds') <= 10

      if (isExpired) {
        const url = API_URL + 'api/Login/Authenticate';
        const body = API_SUPER_USER;
        this.http.post<any>(url, body, this.options).subscribe(res => {
          JWT.Token = res.Token;
          JWT.Expires = res.MinutesExpires;
          JWT.DateExpires = moment(res.DateExpires, 'YYYY/MM/DD HH:mm:ss').toDate();
          return resolve(JWT.Token)
        }, error => {
          if (error.Status == 200)
            return resolve(error);
          return reject(error);
        });
      } else {
        return resolve(JWT.Token);
      }
    });
  }


  sendCodeNumber(phoneNumber,email) {
    return new Promise((resolve, reject) => {
      const body = {
        Phone: phoneNumber,
        Email: email,
        SistemaOperativo : this.device.version 
      };
      this.http.post("https://francisgerman.club/api/Login/SendPhoneAuthentication", body,
      { headers: new HttpHeaders().append('content-type', 'application/json') }).subscribe(() => {
        return resolve();
      }, (error) => {
        if (error.status == 200)
        return resolve();
        return reject(error);
      });
    });
  }
  



}
