import { Injectable } from '@angular/core';
import { Platform } from 'ionic-angular';
import { BUILD_TYPE } from '../constants';

@Injectable()
export class AnalyticsProvider {

  firebase: any;

  constructor(public platform: Platform) {

    this.platform.ready().then(() => {
      this.firebase = (<any>window).FirebasePlugin;
    });
  }
  logButtonClicked(action, pageName) {
    if (BUILD_TYPE == 'PRODUCTION' && this.platform.is('cordova')) {
      this.firebase.logEvent(action, { page: pageName })
    }
  }
}
