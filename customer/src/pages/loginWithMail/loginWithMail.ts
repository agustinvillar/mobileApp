import { Component } from '@angular/core';
import { NavController, AlertController } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { LoginPage } from "../login/login";
import { RegisterPage } from "../register/register";
import Swal from 'sweetalert2'

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-loginWithMail',
  templateUrl: 'loginWithMail.html'
})
export class LoginWithMailPage {
  email: any;
  password: any;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider) {
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }
  forgotPassword(){

    if(this.email){
      let flag = false;
      this.userProvider.isEmailUsed(this.email).then(() => {
        Swal({
          title: 'Olvido su contraseña?',
        //  html: "",
          html: "desea solicitar una nueva?",
          //text: 'Mesa Para '+ this.customerNumber +' personas, '+ this.displayedDate +', '+ this.selectedHour + 'hrs.',
          type: 'question',
          showConfirmButton: true,
          showCancelButton: true,
          reverseButtons: true,
          confirmButtonColor: '#4abdac',
          confirmButtonText: 'ok',
          cancelButtonText: 'Cancelar',
          cancelButtonColor: '#f14c13',
        }).then((result) => {
          if (result.value) {
            this.userProvider.forgotPassword(this.email);
              Swal({
                type: 'success',
                title: 'Por favor revise su mail.',
                showConfirmButton: false,
                timer: 1200
              });
            this.nav.setRoot(LoginPage);
          }
        });
      }).catch(() =>  {
        Swal({
          title: 'El email no esta registrado',
          html: "Desea crear una cuenta nueva?",
          type: 'warning',
          showConfirmButton: true,
          showCancelButton: true,
          reverseButtons: true,
          confirmButtonColor: '#4abdac',
          confirmButtonText: 'Crear cuenta',
          cancelButtonText: 'Cancelar',
          cancelButtonColor: '#f14c13',
        }).then((result) => {
          if (result.value) {
            this.nav.setRoot(RegisterPage);
          }
        });
      });

    }else{
      Swal({
        title: 'Ingrese su correo por favor!',
        type: 'warning',
        showConfirmButton: true,
        reverseButtons: true,
        cancelButtonColor: '#f14c13',
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'ok',
      });
    }
  }
  // login and go to home page
  login() {
    if (!this.email || !this.password) {
      let alert = this.alertCtrl.create({
        message: 'Ingresa tu email y contraseña',
        buttons: ['OK']
      });
      return alert.present();
    }

    this.loadingProvider.present('Ingresando...');

    this.userProvider.login(this.email, this.password).subscribe(authData => {
      this.loadingProvider.dismiss();
      // this.nav.setRoot(HomePage);
    }, error => {
      this.loadingProvider.dismiss();
      let alert = this.alertCtrl.create({
        message: error.message,
        buttons: ['OK']
      });
      alert.present();
    });
  }

  // go to login page
  backToLogin() {
    this.nav.setRoot(LoginPage);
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
