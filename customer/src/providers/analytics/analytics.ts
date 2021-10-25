import { Injectable } from '@angular/core';
import { FirebaseAnalytics } from '@ionic-native/firebase-analytics';
import { Platform } from 'ionic-angular';
import { BUILD_TYPE } from '../constants';

@Injectable()
export class AnalyticsProvider {

  constructor(private firebaseAnalytics: FirebaseAnalytics, public platform: Platform) {
  }
  logButtonClicked(action, pageName){
    if(BUILD_TYPE == 'PRODUCTION' && this.platform.is('cordova')) {
      this.firebaseAnalytics.logEvent(action, {page: pageName})
    }
  }
}
