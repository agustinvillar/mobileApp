import { Injectable } from '@angular/core';
import { UserProvider } from '../user/user';

@Injectable()
export class ApprateProvider {

  constructor(private userProvider: UserProvider) {
  }

  promptRate() {
    const appRate: any = window['AppRate'];
    const preferences = appRate.getPreferences();
    preferences.simpleMode = true;
    preferences.storeAppURL = {
      ios: '1483860480',
      android: 'market://details?id=com.menoouy.menoouy'
    }
    preferences.callbacks = {
      onButtonClicked: (buttonIndex) => {
        if (buttonIndex != 2) {
          this.userProvider.updateRatingPrompt();
        }
      }
    }
    appRate.setPreferences(preferences);
    appRate.promptForRating(true);
    }
  }
