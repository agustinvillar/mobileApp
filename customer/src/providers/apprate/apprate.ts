import { Injectable } from '@angular/core';
import { AppRate } from '@ionic-native/app-rate';

@Injectable()
export class ApprateProvider {

  constructor(private appRate: AppRate) {
  }

  promptRate(){
    this.appRate.preferences.storeAppURL = {
      ios: '1483860480',
      android: 'market://details?id=com.menoouy.menoouy'
    }
    this.appRate.preferences.simpleMode = true;
    this.appRate.promptForRating(true);
  }

}
