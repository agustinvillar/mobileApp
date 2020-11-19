import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import firebase from 'firebase';
import { UserProvider } from '../../providers/user/user';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { namePattern, emailPattern } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';

@Component({
  selector: 'page-registerphonecont',
  templateUrl: 'registerphonecont.html',
})
export class RegisterphonecontPage {

  recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  name: string;
  email: string;
  phoneNumber: number;
  renderedCaptchaId: number;
  registerPhoneForm: FormGroup;
  isRegisteringWithPhone: boolean = false;
  confirmation;
  sixDigitCode: number;
  confirmationForm: FormGroup;

  constructor(public navCtrl: NavController, public navParams: NavParams, private userProvider: UserProvider,
    private formBuilder: FormBuilder, private swalProvider: SwalProvider) {
    this.phoneNumber = navParams.get('phone');

    this.registerPhoneForm = formBuilder.group({
      'name': new FormControl('', Validators.compose([Validators.required, Validators.pattern(namePattern), Validators.minLength(2), Validators.maxLength(50)])),
      'email': new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailPattern)]))
    });
    this.confirmationForm = formBuilder.group({
      'sixDigitCode': new FormControl('', Validators.compose([Validators.required, Validators.minLength(6), Validators.maxLength(6)]))
    })
  }

  
  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
    this.recaptchaVerifier.render().then((renderId)=>{
      this.renderedCaptchaId = renderId;
    })
  }

  validateRegisterPhoneForm(){
    let controls = this.registerPhoneForm.controls;

    if(this.registerPhoneForm.valid){
      this.name = controls.name.value;
      this.email = controls.name.value;
    }
    else if(!controls.name.valid){
      throw "Ingrese un nombre válido";
    }
    else if(!controls.email.valid){
      throw "Ingrese un email válido"
    }
  }

  validateConfirmationForm(){
    let controls = this.confirmationForm.controls;

    if(this.confirmationForm.valid){
      this.sixDigitCode = controls.sixDigitCode.value;
    }
    else if(!controls.sixDigitCode.valid){
      throw "El código ingresado no es válido";
    }
  }

  async signIn() {
    try{
      this.validateRegisterPhoneForm();
      const appVerifier = this.recaptchaVerifier;
      const phoneNumberString = "+598" + this.phoneNumber;
      try{
        this.confirmation = await this.userProvider.loginWithPhone(this.email, phoneNumberString, appVerifier);
        this.isRegisteringWithPhone = true;
      }
      catch(err){
        this.swalProvider.showInfo('Ha ocurrido un error al registrarse con celular, por favor intente mas tarde', 'error');
        this.isRegisteringWithPhone = false;
      }
    }
    catch(err){
      this.swalProvider.showInfo(err, 'error');
    }
    
  }

  isControlOkName(name: string, typeError: string){
    let frmControl: AbstractControl = this.registerPhoneForm.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouchedName(name: string){
    let frmControl: AbstractControl = this.registerPhoneForm.get(name);
    return frmControl.touched;
  }

  enterCode(){
    try{
      this.validateConfirmationForm();
      this.confirmation.confirm(this.sixDigitCode).then((result)=>{
        this.userProvider.updateUserPosition();
      }).catch(err=>{
        console.log(err);
      })
    }
    catch(err){
      this.swalProvider.showInfo(err, 'error');
    }
  }

}
