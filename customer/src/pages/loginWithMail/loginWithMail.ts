import { Component } from '@angular/core';
import { NavController, AlertController, MenuController } from 'ionic-angular';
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
              public loadingProvider: LoadingProvider, private menuCtrl: MenuController) {
                this.menuCtrl.swipeEnable(false);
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
          title: '¿Solicitar cambio de contraseña?',
          type: 'question',
          html:'<br><br><div class="swalButtonContainer"><button id="btnforgotPasswordCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnforgotPasswordOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ok' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnforgotPasswordOk");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.userProvider.forgotPassword(this.email);
          Swal({
            type: 'success',
            title: 'Por favor revise su mail.',
            showConfirmButton: false,
            timer: 1200
          });
        this.nav.setRoot(LoginPage);
        });
        let btn2 = document.getElementById("btnforgotPasswordCancel");
        btn2.addEventListener("click", (e:Event) =>  Swal.close());

      }).catch(() =>  {
        Swal({
          title: 'El email no esta registrado',
          html: "¿Desea crear una cuenta nueva?"+
          '<br><br><div class="swalButtonContainer"><button id="btnNewAccCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnNewAccOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Crear cuenta' + '</button><br></div>',
          type: 'warning',
          showCancelButton: false,
          showConfirmButton: false,
        });

        let btn = document.getElementById("btnNewAccOk");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.nav.setRoot(RegisterPage);
        });
        let btn2 = document.getElementById("btnNewAccCancel");
        btn2.addEventListener("click", (e:Event) =>  Swal.close());
      });

    }else{
      Swal({
        title: 'Ingrese su correo por favor.',
        type: 'warning',
        showConfirmButton: true,
        reverseButtons: true,
        cancelButtonColor: '#f14c13',
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Ok',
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
        message: "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.",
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
