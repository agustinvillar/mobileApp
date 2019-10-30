import { Injectable } from '@angular/core';
import moment, { Moment } from 'moment';
import firebase from 'firebase';
import { Events } from 'ionic-angular';
import { interval } from 'rxjs/observable/interval'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingsProvider } from '../../settings/settings';
import 'moment-timezone';
/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private testingEnvironment;
  private dontShowServerDate = false;
  private calculatedTime: Moment;
  private serverTime:string;
  private offSet:number = 0;


  constructor(private http: HttpClient, public events: Events, public settingsProvider:SettingsProvider) {
    this.testingEnvironment= this.settingsProvider.getTestingEnvironment();
    try{
      this.getServerTime().then(time => {
        this.serverTime = time;
        interval(1000).subscribe(x => {
          this.offSet++;
          events.publish("gotServerTime");
        });
      }, err => {
        console.log("never got time");
      });
    }catch(err){
      console.log("never got time");
    }
  }

  init(){

  }

  getServerIncremental() {
      return new Promise<any>((resolve, reject) => {
        if(this.testingEnvironment && this.dontShowServerDate){
          resolve(Date.now);
        }else{
        this.http.post('http://menooapi.us-east-1.elasticbeanstalk.com/api/Utils/Incremental', '').subscribe(time => {
          resolve(time);
        }, error => {
          reject(error);
        });
      }
      });
  }

  getCalculatedTime(){
    return moment(this.serverTime, 'YYYY-MM-DD HH:mm:ss').add(this.offSet, 'seconds');
  }

  getServerTime() {
    if(this.testingEnvironment && this.dontShowServerDate ){
      return new Promise<any>((resolve, reject) => {
        resolve(moment())
      });
    }else{
      const url = 'http://menooapi.us-east-1.elasticbeanstalk.com/api/Utils/Date';
      const options = {
          headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      return this.http.get(url, options).toPromise();
    }
  }
}


