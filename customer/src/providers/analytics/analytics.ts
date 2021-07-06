import { Injectable } from '@angular/core';
import { FirebaseAnalytics } from '@ionic-native/firebase-analytics';
import { BUILD_TYPE } from '../constants';

@Injectable()
export class AnalyticsProvider {

  constructor(private firebaseAnalytics: FirebaseAnalytics) {}


  logButtonClicked(action, pageName){
    if(BUILD_TYPE == 'PRODUCTION'){
      this.firebaseAnalytics.logEvent(action, {page: pageName})
    }
  }



}
