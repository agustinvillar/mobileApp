import { JsonWebToken } from './../../../models/jwt';
import { API_URL, JWT } from './../../constants';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { interval } from 'rxjs/observable/interval'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingsProvider } from '../../settings/settings';
import { LogProvider } from '../../log/log';
import { Storage } from '@ionic/storage';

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

  constructor(private http: HttpClient, public events: Events, public settingsProvider: SettingsProvider,
    public logProvider: LogProvider, private storage: Storage) {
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
      this.getJsonWebToken().then(token => {
        const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
        if (this.testingEnvironment && this.dontShowServerDate) {
          resolve(Date.now);
        } else {
          const url = API_URL + 'api/Utils/Incremental';
          const body = {};
          this.http.post(url, body, options).subscribe(time => {
            resolve(Number(time));
          }, error => {
            reject(error);
          });
        }
      });
    });
  }

  logErrors(error) {
    this.getJsonWebToken().then(token => {
      const body = { Error: error }
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      this.http.post(API_URL + 'api/Utils/ErrorLog', body, options);
    });
  }

  sendErrorViaEmail(error) {
    this.getJsonWebToken().then(token => {
      if (!this.testingEnvironment) {
        const body = {
          "To": ["soporte@menoo.com.uy"],
          "CC": [],
          "CCO": [],
          "Title": `Error en Pagina ${error.module}`,
          "Body": `<h1>Ocurrio un error: </h1><br><p>Error en: ${error.page}</p> <br> <p>Funcion: ${error.function}</p> <br> <p>Detalle: ${error.error}</p><br><p>Usuario: ${error.userId}</p>`,
          "IsHtml": true,
          "DisplayName": "MenooError"
        }
        const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
        this.http.post(API_URL + 'api/Messaging/Email', body, options);
      }
    });
  }

  getCalculatedTime() {
    return moment(this.serverTime, 'YYYY-MM-DD HH:mm:ss');
  }

  getServerTime() {
    const options = { headers: new HttpHeaders().append('Content-Type', 'application/json') };
    if (this.testingEnvironment && this.dontShowServerDate) {
      return new Promise<any>(resolve => { resolve(moment()) });
    } else {
      const url = API_URL + 'api/Utils/Date';
      return this.http.get(url, options).toPromise();
    }
  }

  authenticateInDotNet(email: string, password: string) {
    return new Promise<string>((resolve, reject) => {
      const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
      const url = API_URL + 'api/Login/Authenticate';
      const body = { Email: email, Password: password };
      this.http.post<JsonWebToken>(url, body, options).subscribe(response => {
        JWT.AccessToken = response.AccessToken;
        JWT.RefreshToken = response.RefreshToken;
        JWT.Expires = response.Expires;
        JWT.DateExpires = moment(response.DateExpires, 'YYYY/MM/DD HH:mm:ss').toDate();
        this.storage.set('token', JSON.stringify(JWT));
        return resolve(JWT.AccessToken)
      }, error => {
        return reject(error);
      });
    });
  }

  getJsonWebToken() {
    return new Promise<string>((resolve, reject) => {
      this.storage.get('token').then(token => {
        const jwt = JSON.parse(token);

        let isExpired = true;
        if (jwt && jwt.Expires)
          isExpired = moment(JWT.DateExpires).diff(moment(), 'seconds') <= 10

        if (isExpired) {
          const url = API_URL + 'api/Login/RefreshToken';
          const body = { "RefreshToken": jwt.RefreshToken, "AccessToken": jwt.AccessToken };
          const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
          this.http.post<JsonWebToken>(url, body, options).subscribe(response => {
            this.storage.set('token', JSON.stringify(response));
            return resolve(response.AccessToken);
          }, error => {
            if (error.status == 200) {
              this.storage.set('token', JSON.stringify(error));
              return resolve(error.AccessToken);
            }
            return reject(error);
          })
        } else {
          return resolve(JWT.AccessToken);
        }
      })
    });
  }
}


