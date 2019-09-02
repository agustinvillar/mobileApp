import { Component } from '@angular/core';
import { NavController, MenuController } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { UserProvider } from "../../providers/user/user";
import { facebook } from '../../app/app.module';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
declare var AccountKit;

export enum AccountKitStatus {
  PARTIALLY_AUTHENTICATED, NOT_AUTHENTICATED, BAD_PARAMS
}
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
  status: AccountKitStatus;
  statusStr: string;

  constructor(public nav: NavController, public userProvider: UserProvider,
    private menuCtrl: MenuController, private iab: InAppBrowser) {
    this.menuCtrl.swipeEnable(false);
  }
  ngOnInit() {
    try {
      AccountKit.init(facebook);
    } catch (error) {
      console.log(error);
    }
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }

  // login and go to home page
  loginWithPhone() {
    this.iab.create('https://www.accountkit.com/v1.1/dialog/sms_login/?app_id=2055496108092505&country_code=%2B1&debug=true&display=popup&enable_sms=true&fb_app_events_enabled=true&locale=en_US&logging_ref=f186919ff55565&origin=null&redirect=http%3A%2F%2Flocalhost%3A8100%2F&sdk=web&state=menoo&test_sms_with_infobip=false');
    // AccountKit.login('PHONE', { countryCode: '+598', phoneNumber: '' }, (response) => {

    //   console.log(response);

    //   if (response.status === "PARTIALLY_AUTHENTICATED") {
    //     this.status = AccountKitStatus.PARTIALLY_AUTHENTICATED;
    //     this.statusStr = "AUTENTICADO";
    //   }
    //   else if (response.status === "NOT_AUTHENTICATED") {
    //     this.status = AccountKitStatus.NOT_AUTHENTICATED;
    //     this.statusStr = "NO AUTENTICADO";

    //   }
    //   else if (response.status === "BAD_PARAMS") {
    //     this.status = AccountKitStatus.BAD_PARAMS;
    //     this.statusStr = "ERROR EN PARAMETROS";
    //   }
    // });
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
