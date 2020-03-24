import { Component } from '@angular/core';
import { NavController, AlertController, Platform } from 'ionic-angular';
import { LoginPage } from "../login/login";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { FormBuilder, Validators, FormControl, FormGroup, AbstractControl } from '@angular/forms';
import { AngularFireAuth } from 'angularfire2/auth';
import swal from 'sweetalert2';
import { passRegex, emailPattern, phonePattern, namePattern } from '../../providers/constants';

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
  registerForm : FormGroup;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider, public formBuilder : FormBuilder,
              public afAuth: AngularFireAuth, private platform: Platform) {
              

                this.registerForm = formBuilder.group({
                  'email' : new FormControl('', Validators.compose([Validators.pattern(emailPattern), Validators.required])),
                  'password' :  new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)]) ),
                  'confirmPassword' : new FormControl('', Validators.required),
                  'name' : new FormControl('', Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
                  'phone' :  new FormControl('',Validators.compose([Validators.required, Validators.pattern(phonePattern)]))
                });
  }

  isControlOk(name : string, typeError : string){
    let frmControl: AbstractControl = this.registerForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name : string){
    let frmControl: AbstractControl = this.registerForm.get(name);
    return frmControl.touched;
  }
  ionViewDidEnter(){
    this.platform.registerBackButtonAction(()=>{
      this.nav.pop();
    })
  }
  validateForm(){
    let controls : any  = this.registerForm.controls;

    if(this.registerForm.valid){
      this.name = controls.name.value;
      this.password = controls.password.value;
      this.confirmPassword = controls.confirmPassword.value;
      this.phone = controls.phone.value;
      this.email = controls.email.value;

      if (this.password != this.confirmPassword){
        throw "Las contraseñas no coinciden";
      }
    }
    else if(!controls.name.valid){
      throw "Nombre es incorrecto";
    }
    else if(!controls.phone.valid){
      throw "Telefono es incorrecto";
    }
    else if(!controls.email.valid){
      throw "Email es incorrecto";
    }
    else if(!controls.password.valid){
      if(controls.password.errors.pattern)
      throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if(controls.password.errors.required)
      throw "Ingrese una contraseña";
    }
    else if(!controls.confirmPassword.valid){
      throw 'Ingrese su constraseña nuevamente';
    }
  }

  // register and go to home page
  register() {
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }

    this.loadingProvider.present('Cargando...');

    this.userProvider.registerDotNet(this.name, this.phone, this.email, this.password).then(token => {
      this.afAuth.auth.signInWithEmailAndPassword(this.email, this.password).then(authData => {
        this.loadingProvider.dismiss();
        swal({
          type: 'success',
          title: 'Cuenta Creada',
          text: 'Revisa tu dirección de correo para validar tu cuenta Menoo',
          showConfirmButton: true
        });
        authData.sendEmailVerification();
      }).catch(error => {
        this.loadingProvider.dismiss();
        let alert = this.alertCtrl.create({
          message: error,
          buttons: ['OK']
        });
        alert.present();
      });
    }).catch(error => {
      this.loadingProvider.dismiss();
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      alert.present();
    });
  }

  // go to login page
  login() {
    this.nav.setRoot(LoginPage);
  }
}
