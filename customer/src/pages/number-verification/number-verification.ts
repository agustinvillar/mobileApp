import { Component } from '@angular/core';
import { NavParams, AlertController, NavController } from 'ionic-angular';
import firebase from 'firebase';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'page-number-verification',
  templateUrl: 'number-verification.html',
})
export class NumberVerificationPage {
  public recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  phoneNumber: any = '';
  email: string = ''
  constructor(public navCtrl: NavController,public loadingProvider: LoadingProvider, public navParams: NavParams, private alertCtrl: AlertController,
    public userProvider: UserProvider) {
  }
}