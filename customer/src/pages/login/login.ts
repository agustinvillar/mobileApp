import { Component } from '@angular/core';
import { NavController, MenuController, Platform } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { UserProvider } from "../../providers/user/user";
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { LoginProvider } from '../../providers/login/login';
import { Storage } from '@ionic/storage';

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;

  constructor(public nav: NavController, public userProvider: UserProvider, private storage: Storage,
    private menuCtrl: MenuController, private iab: InAppBrowser, private loginProvider: LoginProvider,
    private platform: Platform) {
    this.menuCtrl.swipeEnable(false);
  }
  ngOnInit() {
  }
  ionViewDidEnter() {
    this.checkAccountKit();
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }

  checkAccountKit() {
    this.storage.get('menooToken').then(menooToken => {
      if (menooToken) {
        this.loginProvider.getAccountKitToken(menooToken).then(token => {
          if (token && token.AccountKitToken)
            this.login();
        }).catch(error => {
          //No hizo login
        });
      }
      else {
        //No tiene menoo token
      }
    })
  }

  // login and go to home page
  loginWithPhone() {
    this.storage.get('menooToken').then(menooToken => {

      if (menooToken) {

        this.storage.get('accountkit').then(accountkit => {

          if (accountkit)
            this.login();

          else {
            this.loginProvider.getAccountKitToken(menooToken).then(token => {

              if (token && token.AccountKitToken)
                this.login();

            }).catch(error => {

              //If it is 404 error, is because it doesnt has account kit token created in the api.
              if (error.status == 404)
                this.openAccountKit(menooToken);

              if (error.status == 410)
                this.storage.remove('menooToken').then(() => {
                  this.storage.remove('accountkit');
                });

            });
          }
        })
      } else {
        this.loginProvider.createMenooToken().then(token => {
          this.storage.set('menooToken', token);
          this.openAccountKit(token);
        }).catch(error => {
          //Loggin error
        });
      }
    });
  }
  openAccountKit(token) {
    this.iab.create('http://menooaccountkit.us-east-1.elasticbeanstalk.com/Menoo/AccountKit?menooToken=' + token, '_self');
  }
  login() {
    console.log('Login OK');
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
