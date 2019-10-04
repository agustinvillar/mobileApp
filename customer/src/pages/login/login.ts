import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavController, MenuController, AlertController } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { UserProvider } from "../../providers/user/user";
import { LoginProvider } from '../../providers/login/login';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { LoginWithMailPage } from '../loginWithMail/loginWithMail';

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {

  email: any;
  password: any;
  isProd: boolean;


  constructor(public nav: NavController, public userProvider: UserProvider, private menuCtrl: MenuController,
    private iab: InAppBrowser, private loginProvider: LoginProvider, private loader: LoadingProvider,
    private alert: AlertController) {
    this.menuCtrl.swipeEnable(false);
    this.isProd = false;
  }

  findAccountKit() {
    this.loader.present("Cargando...");
    this.loginProvider.getMenooToken().then(menooToken => {
      if (menooToken) {
        this.loginProvider.getAccountKitToken(menooToken).then(response => {
          if (response && response.AccountKitToken && response.Xsrf) {
            this.authenticate(response.AccountKitToken, response.Xsrf);
          }
          else {
            this.loader.dismiss();
            const alert = this.alert.create({
              message: 'Login telefónico no fué completado, por favor, intente nuevamente.',
              buttons: ['OK']
            });
            alert.present();
          }
        }).catch(error => {
          this.loader.dismiss();
        });
      }
    });
  }

  authenticate(accountKittoken, xsrf) {
    this.loginProvider.getIdentityFromExternal(accountKittoken, xsrf).then(user => {
      console.log(user);
      if (user && !user.userExists) {
        this.loader.dismiss();
        this.nav.push(RegisterPage, { phone: user.data });
      } else if (user.userExists) {
        this.loginProvider.setAuthToken(user.data);
        this.loginProvider.getUser().then(u => {
          this.userProvider.login(u.email, u.pass).then(() => {
            this.loader.dismiss();
          }).catch(error => {
            this.loader.dismiss();
          });
        });
      }
    }).catch(error => {
      const alert = this.alert.create({ message: 'Ocurrió un error, por favor intentelo nuevamente.', buttons: ['OK'] });
      alert.present();
      this.loader.dismiss();
    });
  }

  accountKit() {
    this.loginProvider.getMenooToken().then((menooToken) => {
      if (menooToken) {
        this.loginProvider.getAccountKitToken(menooToken).then(token => {
          this.openAccountKit(menooToken);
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
    this.loginProvider.prepareAccountKitLogin().then(xsrf => {
      this.loginProvider.saveXsrf(menooToken, xsrf).then(responseXsrf => {

        const url = 'http://menooaccountkit.us-east-1.elasticbeanstalk.com/Menoo/AccountKit?menooToken=' + menooToken + '&state=' + xsrf;
        const browser = this.iab.create(url, '_blank', { location: 'no', hardwareback: 'no', zoom : 'no' });

        this.loader.dismiss();

        browser.on('exit').subscribe(() => {
          this.findAccountKit();
        });

      }).catch(error => {
        this.loader.dismiss();
      });
    }).catch(error => {
      this.loader.dismiss();
    });
  }

  createToken() {
    this.loginProvider.createMenooToken().then((token) => {
      const menooToken = token;
      this.loginProvider.setMenooToken(token).then(() => {
        this.openAccountKit(menooToken);
      });
    }).catch(error => {
      //Loggin error
    });
  }

  cleanAndCreateToken() {
    this.loginProvider.deleteMenooToken().then(() => {
      this.createToken();
    });
  }
  // login and go to home page
  loginWithPhone() {
    this.loader.present("Cargando...");
    this.accountKit();
  }
  loginWithMail() {
    this.nav.push(LoginWithMailPage);
  }
}
