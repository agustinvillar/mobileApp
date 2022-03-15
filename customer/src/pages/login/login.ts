import { Component } from '@angular/core';
import { NavController, MenuController, Platform, NavParams } from 'ionic-angular';
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { UserProvider } from "../../providers/user/user";
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { RegisterPage } from "../register/register";
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views, LogEvents } from '../../providers/enums';

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;
  loginNeeded: boolean = false;
  showAppleLogin: boolean;

  constructor(
    public nav: NavController, 
    public userProvider: UserProvider, 
    private menuCtrl: MenuController, 
    private platform: Platform, protected navParams: NavParams,
    public analyticsProvider: AnalyticsProvider
  ) {
    this.loginNeeded = this.navParams.get('loginNeeded');
    this.menuCtrl.swipeEnable(false);    
    this.showAppleLogin = this.platform.is('ios');   
    this.analyticsProvider.trackPage(Views.LOGIN); 
  }


  ionViewDidEnter(){
    this.platform.registerBackButtonAction(()=>{
      this.platform.exitApp();
    })
  }

  register() {
    this.analyticsProvider.logEvent(LogEvents.REGISTER)
    this.nav.push(RegisterPage);
  }

  loginWithMail() {
    this.analyticsProvider.logEvent(LogEvents.LOGIN)
    this.nav.push(LoginWithMailPage);
  }

  goBack() {
    this.nav.pop();
  }

  guestAccess() {
    this.nav.setRoot(HomeSelectorPage);
  }

  loginWithFacebook() {
    this.analyticsProvider.logEvent(LogEvents.LOGIN_FB);
    this.userProvider.loginWithFacebook();
  }

  loginWithGoogle() {
    this.analyticsProvider.logEvent(LogEvents.LOGIN_GOOGLE);
    this.userProvider.loginWithGoogle();
  }

  loginWithApple() {
    this.analyticsProvider.logEvent(LogEvents.LOGIN_APPLE);
    this.userProvider.loginWithApple();
  }
}
