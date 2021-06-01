import { Injectable } from '@angular/core';
import { AppRate } from '@ionic-native/app-rate';
import { UserProvider } from '../user/user';

@Injectable()
export class ApprateProvider {

  constructor(private appRate: AppRate, private userProvider: UserProvider) {
  }

  promptRate() {
    this.appRate.preferences = {
      storeAppURL: {
        ios: '1483860480',
        android: 'market://details?id=com.menoouy.menoouy'
      },
      simpleMode: true,
      callbacks: {
        onButtonClicked: (buttonIndex) => {
          if (buttonIndex != 2) {
            this.userProvider.updateRatingPrompt();
          }
        }
      }
    }
    this.appRate.promptForRating(true);
  }
}
