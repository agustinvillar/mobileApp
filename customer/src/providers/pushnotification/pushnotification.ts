import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Push } from '../../models/push';
import { Platform } from 'ionic-angular';
import { HuaweiAccessToken } from '../../models/huaweiAccessToken';
import { API_URL } from '../constants';

/*
  Generated class for the PushnotificationProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class PushnotificationProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore, private platform: Platform) {
  }

  sendPush(title, content, userId, userToken){
    if(this.platform.is('ios')){
      return this.afs.collection<Push>('pushNotifications').add({
        title:title,
        content:content,
        userId:userId
    });
    }
    else{
        const url = API_URL + "api/";
        const options = {
          headers: new HttpHeaders().append("Content-Type", "application/json")
        };
        const body = {
          "VALIDATE_ONLY" : false,
          "MESSAGE" : {
            "TOKEN":[
              userToken
            ],
            "ANDROID":{
              "URGENCY" : "HIGH",
              "NOTIFICATION": {
                "TITLE": title,
                "BODY": content,
                "CLICK_ACTION":{
                  "TYPE": 3
                }
              }
            }
          }
        }
        return this.http.post(url,body,options).toPromise();
    }
  }
}
