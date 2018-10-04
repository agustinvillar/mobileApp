import { Component } from '@angular/core';
import { NavController, AlertController } from 'ionic-angular';
import { LoginPage } from "../login/login";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";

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
  password: any;
  confirmPassword: any;
  name: any;
  phone: any;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider) {
  }

  // register and go to home page
  register() {
    if (!this.email || !this.password) {
      let alert = this.alertCtrl.create({
        message: 'Ingresa tu email y contraseña',
        buttons: ['OK']
      });
      return alert.present();
    }

    if (this.password != this.confirmPassword) {
      let alert = this.alertCtrl.create({
        message: 'Las contraseñas no coinciden',
        buttons: ['OK']
      });
      return alert.present();
    }

    this.loadingProvider.present('Cargando...');

    this.userProvider.register(this.name, this.phone, this.email, this.password).subscribe(authData => {
      this.loadingProvider.dismiss();
//       firebase.auth().currentUser.sendEmailVerification().then(function() {
// console.log("mail enviado");
// }, function(error) {
//  // An error happened.
// });
      // this.navCtrl.setRoot(HomePage);
    }, error => {
      this.loadingProvider.dismiss();
      let alert = this.alertCtrl.create({
        message: error.message,
        buttons: ['OK']
      });

      alert.present();
    });
    // this.userProvider.sendVerificationMail();
    this.loadingProvider.dismiss();
  }

  // go to login page
  login() {
    this.nav.setRoot(LoginPage);
  }
}
