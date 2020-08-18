import { Component } from '@angular/core';
import { InAppBrowserOptions, InAppBrowser } from '@ionic-native/in-app-browser';
import { TERMS_AND_CONDITIONS_URL } from '../../providers/constants';
import { ViewController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'terms-and-conditions',
  templateUrl: 'termsAndConditions.html'
})

export class TermsAndConditions {

  url = TERMS_AND_CONDITIONS_URL;
  loaded = false;

  constructor(private iab: InAppBrowser, protected viewCtrl: ViewController, protected loadingProvider: LoadingProvider){
    this.loadingProvider.present();
    const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no', toolbar: 'no' };
    const browser = this.iab.create(this.url, '_blank', options);
    const subExit = browser.on('exit').subscribe(() => { this.viewCtrl.dismiss({loaded: this.loaded}); subExit.unsubscribe() });
    const loadStop = browser.on('loadstop').subscribe(() => { this.loadingProvider.dismiss(); this.loaded = true; loadStop.unsubscribe() });
  }
}
