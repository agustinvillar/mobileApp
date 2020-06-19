import { Component } from '@angular/core';
import { NavController, MenuController, Platform } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { MOBILE_PAGES } from '../../providers/constants';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;

  constructor(public nav: NavController, public userProvider: UserProvider,
              private menuCtrl: MenuController, private platform: Platform) {
                this.menuCtrl.swipeEnable(false);
  }


  ionViewDidEnter(){
    this.platform.registerBackButtonAction(()=>{
      this.platform.exitApp();
    })
  }

  // go to register page
  register() {
    this.nav.push(MOBILE_PAGES.REGISTER_PAGE);
  }

  // login and go to home page
  loginWithMail() {
    this.nav.push(MOBILE_PAGES.LOGIN_WITH_MAIL_PAGE);
  }

  // login with facebook
  loginWithFacebook() {
    this.userProvider.loginWithFacebook();
  }

  // login with google
  loginWithGoogle() {
    this.userProvider.loginWithGoogle();
  }
}
