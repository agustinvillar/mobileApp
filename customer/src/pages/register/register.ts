import { Component } from '@angular/core';
import { NavController, AlertController } from 'ionic-angular';
import { LoginPage } from "../login/login";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { HomePage } from '../home/home';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-register',
  templateUrl: 'register.html'
})
export class RegisterPage {
  email: any;
  name: any;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider) {
  }

  // register and go to home page
  save() {
    if (!this.email ) {
      let alert = this.alertCtrl.create({
        message: 'Ingresa tu email',
        buttons: ['OK']
      });
      return alert.present();
    }

  

    this.loadingProvider.present('Cargando...');

    this.userProvider.update({email:this.email, name:this.name, firstLogin:false});
    // this.userProvider.sendVerificationMail();
    this.loadingProvider.dismiss();
    this.nav.setRoot(HomePage);
  }

  // go to login page

}
