import { Component } from '@angular/core';
import { NavController, NavParams, Platform } from 'ionic-angular';
import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { passRegex, namePattern } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';
import { AngularFireAuth } from 'angularfire2/auth';
import { GeneralProvider } from '../../providers/API/general/general';
import moment from 'moment';
import { LoginPage } from '../login/login';
import { Keyboard } from 'ionic-native';


@Component({
  selector: 'page-registercont',
  templateUrl: 'registercont.html',
})
export class RegistercontPage {
  registerForm: FormGroup;
  email: string;
  name: string;
  phone: string;
  password: string;
  confirmPassword: string;

  constructor(public navCtrl: NavController, public navParams: NavParams, public formBuilder: FormBuilder,
    public platform: Platform, public swalProvider: SwalProvider, public loadingProvider: LoadingProvider,
    public userProvider: UserProvider, public afAuth: AngularFireAuth, public generalProvider: GeneralProvider) {
    this.email = navParams.get('email');
    this.registerForm = formBuilder.group({
      'password': new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)])),
      'confirmPassword': new FormControl('', Validators.required),
      'name': new FormControl('', Validators.compose([Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(namePattern)])),
      'phone': new FormControl('', Validators.compose([Validators.required, Validators.minLength(8)]))
    });
  }

  isControlOk(name: string, typeError: string) {
    let frmControl: AbstractControl = this.registerForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
    let frmControl: AbstractControl = this.registerForm.get(name);
    return frmControl.touched;
  }
  ionViewDidEnter() {
    this.platform.registerBackButtonAction(() => {
      this.navCtrl.pop();
    });
  }

  validateForm() {
    let controls = this.registerForm.controls;
    if (controls.password.value != controls.confirmPassword.value) {
      throw "Las contraseñas no coinciden";
    }
    else if (this.registerForm.valid) {
      this.name = controls.name.value;
      this.password = controls.password.value;
      this.confirmPassword = controls.confirmPassword.value;
      this.phone = controls.phone.value;
    }
    else if (!controls.name.valid) {
      if (controls.name.errors.required) throw "El nombre no puede ser vacío";
      else throw "El nombre no es válido";
    }
    else if (!controls.phone.valid) {
      if (controls.phone.errors.minlength) throw "Ingrese un número de teléfono válido";
      else throw "Ingrese un celular";
    }
    else if (!controls.password.valid) {
      if (controls.password.errors.pattern)
        throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if (controls.password.errors.required)
        throw "Ingrese una contraseña";
    }
    else if (!controls.confirmPassword.valid) {
      throw "Ingrese su constraseña nuevamente";
    }
  }

  register() {
    try {
      this.validateForm();
    } catch (error) {
      this.swalProvider.showInfo(error, 'error');
      return;
    }

    this.loadingProvider.present('Cargando...');
    this.userProvider.isRegistering = true;
    this.userProvider.registerDotNet(this.name, this.email, this.password).then(token => {
      this.afAuth.auth.signInWithEmailAndPassword(this.email, this.password).then(authData => {
        this.loadingProvider.dismiss();
        // this.swalProvider.showInfo('Cuenta creada. Revisa tu dirección de correo para validar tu cuenta Menoo', 'success');
        // authData.sendEmailVerification();
        this.swalProvider.showInfo('Cuenta registrada exitosamente, por favor inicie sesión', 'success');
        this.userProvider.getUserById(authData.user.uid).subscribe(user => {
          this.generalProvider.getServerTime().then(time => {
            user.id = authData.user.uid;
            user.lastVerificationMailSended = moment(time, 'YYYY-MM-DD HH:mm').toString();
            this.userProvider.updateFromId(user);
          })
        });
        this.navCtrl.push(LoginPage);
      }).catch(error => {
        this.userProvider.isRegistering = false;
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(error.error.Message, 'error');
      });
    }).catch(error => {
      this.userProvider.isRegistering = false;
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(error.error.Message, 'error');
    });
  }

}
