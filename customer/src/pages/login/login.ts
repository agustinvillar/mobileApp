import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, MenuController } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { UserProvider } from "../../providers/user/user";
import { LoginProvider } from '../../providers/login/login';
import { Storage } from '@ionic/storage';
import { InAppBrowser } from '@ionic-native/in-app-browser';

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {

  email: any;
  password: any;

  constructor(public nav: NavController, public userProvider: UserProvider, private storage: Storage,
    private menuCtrl: MenuController, private iab: InAppBrowser, private loginProvider: LoginProvider,
    private loader: LoadingProvider) {
    this.menuCtrl.swipeEnable(false);
    this.checkLogin();
  }

  findAccountKit() {
    this.storage.get('menooToken').then(menooToken => {
      if (menooToken) {
        this.loginProvider.getAccountKitToken(menooToken).then(response => {
          if (response && response.AccountKitToken && response.Xsrf) {
            this.authenticate(response.AccountKitToken, response.Xsrf);
          }
        }).catch(error => {
          console.log(error);
        });
      }
    });
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }

  checkLogin() {
    this.storage.get('auth_token').then((auth) => {
      if (auth) {
        this.login();
      }
    });
  }

  authenticate(accountKittoken, xsrf) {
    this.loginProvider.getIdentityFromExternal(accountKittoken, xsrf).then(user => {
      console.log(user);
    }).catch(error => {
      console.log(error);
    });
  }

  accountKit() {
    this.storage.get('menooToken').then((menooToken) => {
      if (menooToken) {
        this.loginProvider.getAccountKitToken(menooToken).then(token => {
          if (token && token.AccountKitToken && token.Xsrf) {
            this.authenticate(token.AccountKitToken, token.Xsrf);
          } else {
            this.openAccountKit(menooToken);
          }
        }).catch(error => {
          if (error.status == 404) {
            this.cleanAndCreateToken();
          }
        });
      } else {
        this.createToken();
      }
    });
  }
  openAccountKit(menooToken) {
    this.loader.present("Cargando...");
    this.loginProvider.prepareAccountKitLogin().then(xsrf => {
      this.loginProvider.saveXsrf(menooToken, xsrf).then(responseXsrf => {

        const url = 'http://menooaccountkit.us-east-1.elasticbeanstalk.com/Menoo/AccountKit?menooToken=' + menooToken + '&state=' + xsrf;
        const browser = this.iab.create(url, '_blank', { location: 'no', hardwareback: 'no' });

        browser.on('loadstop').subscribe(() => {
          this.loader.dismiss();
        });

        browser.on('exit').subscribe(() => {
          this.loader.dismiss();
          this.findAccountKit();
        });

      }).catch(error => {
        this.loader.present("Cargando...");
      });
    }).catch(error => {
      this.loader.present("Cargando...");
    });
  }

  createToken() {
    this.loginProvider.createMenooToken().then((token) => {
      const menooToken = token;
      this.storage.set('menooToken', token).then(() => {
        this.openAccountKit(menooToken);
      });
    }).catch(error => {
      //Loggin error
    });
  }

  cleanAndCreateToken() {
    this.storage.remove('menooToken').then(() => {
      this.createToken();
    });
  }

  login() {
    console.log('Login OK');
  }

  // login and go to home page
  loginWithPhone() {
    this.accountKit();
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
