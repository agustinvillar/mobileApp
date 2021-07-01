import { Component } from '@angular/core';
import { NavController, MenuController, Platform, NavParams } from 'ionic-angular';
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { UserProvider } from "../../providers/user/user";
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { RegisterPage } from '../register/register';
import { LogincontPage } from '../logincont/logincont';

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;
  loginNeeded: boolean = false;
  showAppleLogin: boolean;

  constructor(public nav: NavController, public userProvider: UserProvider, private menuCtrl: MenuController, 
    private platform: Platform, protected navParams: NavParams) {
    this.loginNeeded = this.navParams.get('loginNeeded');
    this.menuCtrl.swipeEnable(false);    
    this.showAppleLogin = this.platform.is('ios');    
  }

  ionViewDidEnter(){
    this.platform.registerBackButtonAction(()=>{
      this.platform.exitApp();
    })
  }

  loginWithMail() {
    this.nav.push(LoginWithMailPage);
  }

  register(){
    this.nav.push(RegisterPage);
  }

  goBack() {
    this.nav.pop();
  }

  login(){
    this.nav.push(LogincontPage);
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

  loginWithApple() {
    this.userProvider.loginWithApple();
  }
}
