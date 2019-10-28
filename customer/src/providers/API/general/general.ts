import { Injectable } from '@angular/core';
import moment, { Moment } from 'moment';
import firebase from 'firebase';
import { Events } from 'ionic-angular';
import { interval } from 'rxjs/observable/interval'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SettingsProvider } from '../../settings/settings';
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


  constructor(private http: HttpClient, public events: Events, public settingsProvider:SettingsProvider) {
    this.testingEnvironment= this.settingsProvider.getTestingEnvironment();
    try{
      this.getServerTime().then(time => {
        this.calculatedTime = moment.utc(time, 'YYYY-MM-DD HH:mm:ss');
        interval(1000).subscribe(x => {
          this.calculatedTime.add(1, 'seconds');
          events.publish("gotServerTime");
          console.log(this.calculatedTime.format('YYYY-MM-DD HH:mm:ss'));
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
    return this.calculatedTime;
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


