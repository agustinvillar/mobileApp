import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { FormBuilder, Validators, FormControl, FormGroup, AbstractControl } from '@angular/forms';
import { LoginWithMailPage } from '../loginWithMail/loginWithMail';
import { AngularFireAuth } from 'angularfire2/auth';
import { emailPattern, phonePattern } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { RegistercontPage } from '../registercont/registercont';
import { Keyboard } from 'ionic-native';
import { RegisterType } from '../../providers/enums';
import { RegisterphonecontPage } from '../registerphonecont/registerphonecont';
import { LogincontPage } from '../logincont/logincont';
import { CountryProvider } from '../../providers/country/country';
import { Country } from '../../models/country';


@Component({
  selector: 'page-register',
  templateUrl: 'register.html'
})
export class RegisterPage {
  email: string;
  phone: string
  registerFormEmail: FormGroup;
  registerFormPhone: FormGroup;
  registerType: number = 0;
  phoneCode: string;
  country: Country;
  countryCode: string;
  selectOptions = {
    cssClass : 'course-popover'
  };
  countries: Country[];

  constructor(
    public nav: NavController, public userProvider: UserProvider, public loadingProvider: LoadingProvider,
    public afAuth: AngularFireAuth, public formBuilder : FormBuilder, 
    private swalProvider: SwalProvider,private analyticsProvider: AnalyticsProvider, private keyboard: Keyboard,
    private countryProvider: CountryProvider
  ) {
    this.countries = this.countryProvider.getCountries();
    this.countries.sort((a,b)=>{
      if(a.name < b.name)
        return -1;
      if(a.name > b.name)
        return 1;
      return 0;
    })
    this.registerFormEmail = formBuilder.group({
      'email' : new FormControl('', Validators.compose([Validators.pattern(emailPattern), Validators.required]))
    });
    this.registerFormPhone = formBuilder.group({
      'phone' : new FormControl('', Validators.compose([Validators.pattern(phonePattern), Validators.maxLength(9), Validators.required])),
      'country' : new FormControl('', Validators.compose([Validators.required]))  
    });
  }

  isControlOkEmail(name: string, typeError: string){
    let frmControl: AbstractControl = this.registerFormEmail.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouchedEmail(name: string){
    let frmControl: AbstractControl = this.registerFormEmail.get(name);
    return frmControl.touched;
  }

  isControlOkPhone(name: string, typeError: string){
    let frmControl: AbstractControl = this.registerFormPhone.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouchedPhone(name: string){
    let frmControl: AbstractControl = this.registerFormPhone.get(name);
    return frmControl.touched;
  }

  validateFormEmail(){
    let controls = this.registerFormEmail.controls;
    if(this.registerFormEmail.valid){
      this.email = controls.email.value;
    }
    else if (!controls.email.valid) {
      if(controls.email.errors.required) throw "El email no puede estar vacío";
      else throw "El correo electrónico no es válido";
    }
  }

  validateFormPhone(){
    let controls = this.registerFormPhone.controls;
    if(this.registerFormPhone.valid){
      this.phone = controls.phone.value;
      this.countryCode = controls.country.value.code;
    }
    else if(!controls.phone.valid){
      if(controls.phone.errors.required) throw "El celular no puede estar vacío";
      else throw "El celular no es válido";
    }
    else if(!controls.country.valid){
      throw "Debe ingresar un código identificador para continuar";
    }
  }

  registerWithEmail(){
    this.registerType = RegisterType.Email;
  }

  registerWithEmailCont() {
    try{
      this.validateFormEmail();
      this.nav.push(RegistercontPage, {email: this.email});
    }
    catch(error){
      this.swalProvider.showInfo(error, 'error');
    }
  }

  registerWithPhone(){
    this.registerType = RegisterType.Phone;
  }

  registerWithPhoneCont(){
    try{
      this.validateFormPhone();
      let phone = this.countryCode + this.phone;
      this.nav.push(RegisterphonecontPage, {phone: phone});
    }
    catch(error){
      this.swalProvider.showInfo(error, 'error');
    }
  }

  loginPush(){
    this.nav.push(LogincontPage);
  }

  loginWithFacebook() {
    this.userProvider.loginWithFacebook();
  }

  loginWithGoogle() {
    this.userProvider.loginWithGoogle();
  }

  loginWithApple() {
    this.userProvider.loginWithApple();
  }

  // go to login page
  login() {
    this.nav.push(LoginWithMailPage);
  }

  loadFlags() {
    setTimeout(function(){ 
        let radios=document.getElementsByClassName('alert-radio-label');
        console.log(radios);
        for (let index = 1; index < radios.length; index++) {
            let element = radios[index];
            element.innerHTML=element.innerHTML.concat(`<img class="country-image" 
           style="width: 30px;height:16px;" src="'+countries[index-1].flag+'" />`);
           console.log(element);
          }
      }, 2000);

  }

}
