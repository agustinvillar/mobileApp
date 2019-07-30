import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events } from 'ionic-angular';
import { settings } from '../../models/settings';
import { platformstatus } from '../../models/platformstatus';

/*
  Generated class for the SettingsProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class SettingsProvider {
  private serverstatus: boolean;

  constructor(public http: HttpClient, public afs: AngularFirestore, public events: Events) {
    console.log('Hello SettingsProvider Provider');
  }
  serverStatus() {
    this.serverStatus2().subscribe(doc => {
      this.serverstatus = doc.statusMobileApp;
      this.events.publish('status', this.serverstatus);
      });
    }
  getServerStatus(){
    return  this.serverstatus;
  }
  serverStatus2() {
    return this.afs.collection('settings').doc<platformstatus>('PlatformStatus').valueChanges();
  }

}
