import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2'
import { LoginPage } from '../login/login';
import { RegisterPage } from '../register/register';
import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { GeneralProvider } from '../../providers/API/general/general';
import { passRegex } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';


@Component({
  selector: 'page-forgotPassword',
  templateUrl: 'forgotPassword.html',
})
export class forgotPasswordPage {

  email: string;
  newPassword: string;
  loginForm: FormGroup;

  constructor(public userProvider: UserProvider,
    public nav: NavController, public formBuilder: FormBuilder,
    public generalProvider: GeneralProvider, private swalProvider: SwalProvider) {
      let emailRexExp : RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      this.loginForm = formBuilder.group({
        'email' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailRexExp)])),
        'newPassword' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)])),
        'repeatPassword' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)]))
      });
  }
  forgotPassword(){
    try{
      this.validateForm();
      if(this.email){
        this.userProvider.isEmailUsed(this.email).then(() => {
          this.swalProvider.showConfirm(
            'confirmar', 
            'btnforgotPasswordOk', 
            'volver', 
            'btnforgotPasswordCancel',
            '¿Solicitar cambio de contraseña?',
            '',
            'question'
          );

          let btn = document.getElementById("btnforgotPasswordOk");
          btn.addEventListener("click", () => {
            Swal.close();
            this.generalProvider.resetPassword(this.email, this.newPassword)
            this.swalProvider.showInfo('Por favor revise su mail.', 'success', 1200, false);
            this.nav.setRoot(LoginPage);
          });
          let btn2 = document.getElementById("btnforgotPasswordCancel");
          btn2.addEventListener("click", () =>  Swal.close());

        }).catch(() =>  {
          this.swalProvider.showConfirm(
            'crear cuenta', 
            'btnNewAccOk', 
            'volver', 
            'btnNewAccCancel',
            'El correo electrónico no está registrado',
            '¿Desea crear una cuenta nueva?',
            'error'
          );              

          let btn = document.getElementById("btnNewAccOk");
          btn.addEventListener("click", () => {
            Swal.close();
            this.nav.setRoot(RegisterPage);
          });
          let btn2 = document.getElementById("btnNewAccCancel");
          btn2.addEventListener("click", () =>  Swal.close());
        });
      }else{
        this.swalProvider.showInfo('Ingrese su correo por favor.', 'warning');
      }
    }
    catch(error){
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
