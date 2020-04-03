import { Component } from '@angular/core';
import { NavController, MenuController, Platform } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { UserProvider } from "../../providers/user/user";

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
    this.nav.push(RegisterPage);
  }

  // login and go to home page
  loginWithMail() {
    this.nav.push(LoginWithMailPage);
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
