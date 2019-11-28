import { Injectable, DebugElement } from '@angular/core';
import moment, { Moment } from 'moment';
import firebase from 'firebase';
import { Events } from 'ionic-angular';
import { interval } from 'rxjs/observable/interval'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingsProvider } from '../../settings/settings';
import { LogProvider } from '../../log/log';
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
        this.http.post('https://francisgerman.club/api/Utils/Incremental', '').subscribe(time => {
          resolve(Number(time));
        }, error => {
          reject(error);
        });
      }
    });
  }

  logErrors() {
    this.logProvider.getLastError().then(err => {
      this.error = err;
    })
    if (this.testingEnvironment == false) {
      const body = {
        Errores: this.error
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.post('https://francisgerman.club/api/Utils/ErrorLog', body, options).toPromise();
    }
    else{
      return new Promise((resolve, reject) =>{
        return resolve();
      })
    }
  }

  sendErrorViaEmail(){
    this.logProvider.getLastError().then(err =>{
      this.error = err;
    });
    if(this.testingEnvironment == false){
      const body = {
          "To" : [],
          "CC" : [],
          "CCO" : [],
          "Title" : "Error en " + this.error.function + "Pagina " + this.error.page,
          "Body" : "",
          "IsHtml" : false,
          "DisplayName" : ""
      }
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.post('https://francisgerman.club/api/Messaging/Email', body, options).toPromise();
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
      const url = 'https://francisgerman.club/api/Utils/Date';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }
}


