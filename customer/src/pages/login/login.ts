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
  xsrf: any;

  constructor(public nav: NavController, public userProvider: UserProvider, private storage: Storage,
    private menuCtrl: MenuController, private iab: InAppBrowser, private loginProvider: LoginProvider) {
    this.menuCtrl.swipeEnable(false);
    this.checkLogin();
  }

  findAccountKit() {
    console.log('Metodo findAccountKit() // chequea si hay account kit token');
    this.storage.get('menooToken').then(menooToken => {
      if (menooToken) {
        this.loginProvider.getAccountKitToken(menooToken).then(accountKitToken => {
          if (accountKitToken) {
            this.authenticate(accountKitToken);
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

  authenticate(accountKittoken) {
    this.storage.set('accountkit', accountKittoken);
    console.log('entra al autenticate');
    this.loginProvider.getIdentityFromExternal(accountKittoken, this.xsrf).then(user => {
      console.log(user);
    }).catch(error => {
      console.log(error);
      console.log('entro al error de login with phone');
      //this.cleanAndCreateToken();
    });
  }

  accountKit(): Promise<any> {

    return new Promise((resolve, reject) => {

      this.storage.get('menooToken').then((menooToken) => {

        if (menooToken) {

          this.storage.get('accountkit').then((accountkit) => {

            if (accountkit) {
              return resolve(accountkit);
              //this.login();
            } else {
              this.loginProvider.getAccountKitToken(menooToken).then((token) => {

                if (token && token.AccountKitToken) {
                  return resolve(token.AccountKitToken);
                  //this.login();
                }

              }).catch(error => {

                //If it is 404 error, is because it doesnt has account kit token created in the api.
                if (error.status == 404) {
                  this.openAccountKit(menooToken, this.xsrf);
                }

                if (error.status == 410) {
                  this.cleanAndCreateToken();
                }

              });
            }
          });
        } else {
          this.createToken();
        }
      });
    });
  }
  openAccountKit(token, xsrf) {
    const url = 'http://menooaccountkit.us-east-1.elasticbeanstalk.com/Menoo/AccountKit?menooToken=' + token + '&state=' + xsrf;
    const browser = this.iab.create(url, '_blank', { location: 'no', hardwareback: 'no' });
    browser.on('exit').subscribe(() => {
      this.findAccountKit();
    });
  }
  createToken() {
    this.loginProvider.prepareAccountKitLogin().then(xsrf => {
      this.xsrf = xsrf;
      this.loginProvider.createMenooToken().then((token) => {
        const menooToken = token;
        this.storage.set('menooToken', token).then(() => {
          this.openAccountKit(menooToken, xsrf);
        });

      }).catch(error => {
        //Loggin error
      });

    }).catch(error => {
      console.log(error);
    });

  }

  cleanAndCreateToken() {
    this.storage.remove('menooToken').then(() => {
      this.storage.remove('accountkit').then(() => {
        this.createToken();
      });
    });
  }

  login() {
    console.log('Login OK');
  }

  // login and go to home page
  loginWithPhone() {
    this.accountKit().then(accountkit => {
      this.authenticate(accountkit);
    }).catch(error => {


    });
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
