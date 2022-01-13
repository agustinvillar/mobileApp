import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { LoginPage } from '../login/login';
import { RegisterPage } from '../register/register';
import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { GeneralProvider } from '../../providers/API/general/general';
import { passRegex } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, Views } from '../../providers/enums';

@Component({
  selector: 'page-forgotPassword',
  templateUrl: 'forgotPassword.html',
})
export class forgotPasswordPage {
  email: string;
  newPassword: string;
  loginForm: FormGroup;

  constructor(
    public userProvider: UserProvider, public nav: NavController, public formBuilder: FormBuilder,
    public generalProvider: GeneralProvider, private swalProvider: SwalProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
      let emailRexExp : RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      this.loginForm = formBuilder.group({
        'email' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailRexExp)])),
        'newPassword' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)])),
        'repeatPassword' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)]))
      });
      this.analyticsProvider.trackPage(Views.FORGOT_PASSWORD);
  }

  async forgotPassword() {
    try {
      this.validateForm();
      if (!this.email) return this.swalProvider.showInfo('Ingrese su correo por favor.', 'error');

      const swal = await this.swalProvider.showGeneric({
        title: `¿Solicitar cambio de contraseña?`,
        type: 'question',
        options: {
          'showCancelButton': true,
          'confirmButtonText': 'confirmar',
          'cancelButtonText': 'volver'
        }
      });
      if (!swal.value) return;
      try {
        await this.generalProvider.resetPassword(this.email, this.newPassword);
        this.swalProvider.showInfo('Por favor revise su email.', 'success', 1200, false);
        this.nav.setRoot(LoginPage);
      } catch(e) {
        this.analyticsProvider.logEvent(LogEvents.ERROR_RESET_PASSWORD);
        const swal = await this.swalProvider.showGeneric({
          title: `¿Desea registrarse?`,
          lines: [e.error.Message],
          type: 'error',
          options: {
            'showCancelButton': true,
            'confirmButtonText': 'registrarse',
            'cancelButtonText': 'volver'
          }
        });
        if (!swal.value) return;
        this.nav.setRoot(RegisterPage);
      }
    } catch(error) {
      this.swalProvider.showInfo(error, 'error');
    }
  }

  validateForm(){
    let controls = this.loginForm.controls;
    if(this.loginForm.valid){
      this.email = controls.email.value;
      this.newPassword = controls.newPassword.value
    }else if(!controls.email.valid){
      throw "El correo electrónico no es válido";
    }else if(!controls.newPassword.valid){
      if(controls.newPassword.errors.pattern)
      throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if(controls.newPassword.errors.required)
      throw "Ingrese una contraseña";
    }else if(!controls.repeatPassword.valid){
      if(controls.repeatPassword.errors.required)
      throw "Debe repetir la contraseña";
    }
    if(controls.newPassword.value != controls.repeatPassword.value)
    throw "Las contraseñas no coinciden";
  }
  
  isControlOk(name : string, typeError : string){
    let frmControl: AbstractControl = this.loginForm.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouched(name : string){
    let frmControl: AbstractControl = this.loginForm.get(name);
    return frmControl.touched;
  }
}
