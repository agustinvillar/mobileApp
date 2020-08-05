import { Component } from '@angular/core';
import { MenuController, NavController, NavParams, Platform } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { RegisterPage } from "../register/register";

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;
  loginNeeded: boolean = false;

  constructor(
    public nav: NavController, public userProvider: UserProvider, private menuCtrl: MenuController,
    private platform: Platform, protected navParams: NavParams
  ) {
    this.loginNeeded = this.navParams.get('loginNeeded');
    this.menuCtrl.swipeEnable(false);
  }


  ionViewDidEnter() {
    this.platform.registerBackButtonAction(() => {
      this.platform.exitApp();
    })
  }

  register() {
    this.nav.push(RegisterPage);
  }

  loginWithMail() {
    this.nav.push(LoginWithMailPage);
  }

  goBack() {
    this.nav.pop();
  }

  guestAccess() {
    this.nav.setRoot(HomeSelectorPage);
  }

  loginWithFacebook() {
    this.userProvider.loginWithFacebook();
  }

  loginWithGoogle() {
    this.userProvider.loginWithGoogle();
  }
}
