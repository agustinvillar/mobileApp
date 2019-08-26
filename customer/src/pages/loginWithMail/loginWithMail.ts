import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, AlertController, MenuController } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { LoginPage } from "../login/login";
import { RegisterPage } from "../register/register";
import Swal from 'sweetalert2'
import { SettingsProvider } from '../../providers/settings/settings';
import { facebook } from '../../app/app.module';
declare var AccountKit;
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
  phone: string;
  email: any;
  password: any;
  loginForm: FormGroup;
  phones: string[];

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
    public loadingProvider: LoadingProvider, private menuCtrl: MenuController, public formBuilder: FormBuilder,
    public settingsProvider: SettingsProvider) {

    this.menuCtrl.swipeEnable(false);
    let phoneRegEx: RegExp = /^09[1-9][0-9]{6}$/;
    this.loginForm = formBuilder.group({
      'phone': new FormControl('', Validators.compose([Validators.required, Validators.pattern(phoneRegEx)])),
    });
  }

  isControlOk(name: string, typeError: string) {
    let frmControl: AbstractControl = this.loginForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
    let frmControl: AbstractControl = this.loginForm.get(name);
    return frmControl.touched;
  }
  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }
  forgotPassword() {
    if (this.email) {
      let flag = false;
      this.userProvider.isEmailUsed(this.email).then(() => {
        Swal({
          title: '¿Solicitar cambio de contraseña?',
          type: 'question',
          html: '<br><br><div class="swalButtonContainer"><button id="btnforgotPasswordCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
            '<button id="btnforgotPasswordOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ok' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnforgotPasswordOk");
        btn.addEventListener("click", (e: Event) => {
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
        btn2.addEventListener("click", (e: Event) => Swal.close());

      }).catch(() => {
        Swal({
          title: 'El email no esta registrado',
          html: "¿Desea crear una cuenta nueva?" +
            '<br><br><div class="swalButtonContainer"><button id="btnNewAccCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
            '<button id="btnNewAccOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Crear cuenta' + '</button><br></div>',
          type: 'warning',
          showCancelButton: false,
          showConfirmButton: false,
        });

        let btn = document.getElementById("btnNewAccOk");
        btn.addEventListener("click", (e: Event) => {
          Swal.close();
          this.nav.setRoot(RegisterPage);
        });
        let btn2 = document.getElementById("btnNewAccCancel");
        btn2.addEventListener("click", (e: Event) => Swal.close());
      });
    } else {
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
  validateForm() {
    let controls = this.loginForm.controls;

    // if (this.loginForm.valid) {
    //   this.email = controls.email.value;
    //   this.password = controls.password.value;
    // } else if (!controls.email.valid) {
    //   throw "El email no es válido";
    // } else if (!controls.password.valid) {
    //   throw "Ingrese su contraseña";
    // }

    if (this.loginForm.valid) {
      this.phone = controls.phone.value;
    } else if (!controls.phone.valid) {
      throw "Número de teléfono no es correcto";
    }
  }
  // login and go to home page
  login() {
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }

    // this.smsLogin();

    // if (this.settingsProvider.getServerStatus()) {
    //   this.loadingProvider.present('Ingresando...');
    //   this.userProvider.login(this.email, this.password).subscribe(authData => {
    //     this.loadingProvider.dismiss();
    //   }, error => {
    //     this.loadingProvider.dismiss();
    //     let alert = this.alertCtrl.create({
    //       message: "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.",
    //       buttons: ['OK']
    //     });
    //     alert.present();
    //   });
    // } else {
    //   this.databaseError();
    // }

  }
  // login callback Facebook
  loginCallback(response) {

    console.log(response);

    if (response.status === "PARTIALLY_AUTHENTICATED") {
      var code = response.code;
      var csrf = response.state;
      // Send code to server to exchange for access token
    }
    else if (response.status === "NOT_AUTHENTICATED") {
      // handle authentication failure
    }
    else if (response.status === "BAD_PARAMS") {
      // handle bad parameters
    }
  }

  // phone form submission handler
  // smsLogin() {

  //   let countryCode = '+598';
  //   let phoneNumber = this.phone;

  //   AccountKit.login('PHONE', { countryCode: countryCode, phoneNumber: phoneNumber }, (response) => {
  //     console.log(response);
  //   });
  // }
  databaseError() {
    Swal({
      type: 'info',
      title: 'Problema con Base de Datos',
      html: 'Error al conectarse con la base de datos. Intente mas tarde.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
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
