import { Component } from '@angular/core';
import { ViewController } from 'ionic-angular';
import { PRIVACY_POLICY_URL } from '../../providers/constants';
import { InAppBrowser, InAppBrowserOptions } from '@ionic-native/in-app-browser';
import { LoadingProvider } from '../../providers/loading/loading';


@Component({
  selector: 'page-privacy-policy',
  templateUrl: 'privacy-policy.html',
})
export class PrivacyPolicyPage {

  url = PRIVACY_POLICY_URL;

  constructor(private iab: InAppBrowser, protected viewCtrl: ViewController, protected loadingProvider: LoadingProvider){
    this.loadingProvider.present();
    const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no', toolbar: 'yes', toolbarposition: 'top' };
    const browser = this.iab.create(this.url, '_blank', options);    
    const subExit = browser.on('exit').subscribe(() => { this.viewCtrl.dismiss(); subExit.unsubscribe() });
    const loadStop = browser.on('loadstop').subscribe(() => { this.loadingProvider.dismiss(); loadStop.unsubscribe() });
  }
}
