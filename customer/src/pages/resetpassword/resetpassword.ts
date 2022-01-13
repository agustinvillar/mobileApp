import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoginPage } from '../login/login';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';

@Component({
  selector: 'page-resetpassword',
  templateUrl: 'resetpassword.html',
})
export class ResetpasswordPage {

  resetPasswordForm: FormGroup;
  currentPassword: string;
  newPassword: string;

  constructor(
    public navCtrl: NavController, public navParams: NavParams, public formBuilder: FormBuilder,
    public generalProvider: GeneralProvider, public swalProvider: SwalProvider, public analyticsProvider: AnalyticsProvider
  ) {

    this.analyticsProvider.trackPage(Views.RESET_PASSWORD);

    let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{8,18}$/;

    this.resetPasswordForm = formBuilder.group({
      'currentPassword' : new FormControl('', Validators.compose([Validators.required])),
      'newPassword' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)]))
    });
  }

  async forgotPassword() {
    try {
      this.validateForm();
    } catch(error) {
      return this.swalProvider.showInfo(error, 'error');
    }

    const swal = await this.swalProvider.showGeneric({
      title: '¿solicitar cambio de contraseña?',
      type: 'question',
      options: {
        'showCancelButton': true,
        'confirmButtonText': 'solicitar',
        'cancelButtonText': 'volver'
      }
    });
    if (!swal.value) return;

    this.generalProvider.resetNewPassword(this.currentPassword, this.newPassword);
    this.swalProvider.showInfo('Por favor revise su mail.', 'success', 2000, false);
    this.navCtrl.setRoot(LoginPage);
  }

  validateForm() {
    let controls = this.resetPasswordForm.controls;
    if(this.resetPasswordForm.valid){
      this.newPassword = controls.newPassword.value;
      this.currentPassword = controls.currentPassword.value;
    }
    else if(!controls.newPassword.valid){
      if(controls.newPassword.errors.pattern)
      throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if(controls.newPassword.errors.required)
      throw "Ingrese una contraseña";
      if(controls.currentPassword.errors.pattern)
      throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if(controls.currentPassword.errors.required)
      throw "Ingrese una contraseña";
    }
  }

  isControlOk(name : string, typeError : string){
    let frmControl: AbstractControl = this.resetPasswordForm.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouched(name : string){
    let frmControl: AbstractControl = this.resetPasswordForm.get(name);
    return frmControl.touched;
  }

}
