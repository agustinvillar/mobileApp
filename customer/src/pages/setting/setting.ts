import { FormBuilder, FormGroup, FormControl, Validator, Validators } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, LoadingController, ToastController, AlertController, MenuController } from 'ionic-angular';
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { CreditCardAddPage } from "../creditCardAdd/creditCardAdd";
import { ModalReceiptsPage } from '../modalReceipts/modalReceipts';
import { HomePage } from "../home/home";
import * as firebase from 'firebase';
import Swal from 'sweetalert2'
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { AngularFirestore } from 'angularfire2/firestore';
import { LogProvider } from '../../providers/log/log';
import { LandingPage } from '../landing/landing';
import { CardsPage } from '../cards/cards';
import { GeneralProvider } from '../../providers/API/general/general';

declare let swal: any;


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html'
})
export class SettingPage {
  user: User;
  payMethod: Array<string>;
  settingsForm: FormGroup;


  constructor(public nav: NavController, public userProvider: UserProvider, public loadingCtrl: LoadingController, public toastCtrl: ToastController,
    public logProvider: LogProvider, public formBuilder: FormBuilder, public alertCtrl: AlertController, public menuCtrl: MenuController,
    public generalProvider: GeneralProvider) {
    userProvider.getCurrent().subscribe(user => {
      this.user = user;
      this.payMethod = [];
      this.payMethod.push('************2345');
      this.payMethod.push('************2324');
      //Regular Expressions
      let emailPattern: RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      let phonePattern: RegExp = /^[0-9]+$/;
      let namePattern: RegExp = /^(([a-zA-Z]+)([ ]+)?)+$/;

      this.settingsForm = formBuilder.group({
        email: new FormControl(this.user.email, Validators.compose([Validators.pattern(emailPattern), Validators.required])),
        name: new FormControl(this.user.name, Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
        phone: new FormControl(this.user.phone, Validators.compose([Validators.required, Validators.pattern(phonePattern)])),
        notificationsEnabled: new FormControl(this.user.notificationsEnabled),
        mailSubscriptionEnabled: new FormControl(this.user.mailSubscriptionEnabled)
      });
    });
    menuCtrl.enable(false);
    this.settingsForm = formBuilder.group({});
    console.log('usuario exide', this.user);
  }

  ionViewWillEnter() {
    this.menuCtrl.enable(false);
  }
  validateForm() {
    let controls = this.settingsForm.controls;
    if (this.settingsForm.valid) {
      this.user.email = controls.email.value;
      this.user.name = controls.name.value;
      this.user.phone = controls.phone.value;
      this.user.notificationsEnabled = controls.notificationsEnabled.value;
      this.user.mailSubscriptionEnabled = controls.mailSubscriptionEnabled.value;
    }
    else if (!controls.name.valid)
      if (controls.name.hasError('required'))
        throw "Nombre es requerido";
      else if (controls.name.hasError('pattern'))
        throw "Nombre debe tener solo letras";
      else
        throw "Nombre debe tener entre 5 y 30 letras";
    else if (!controls.email.valid)
      throw "El email no es válido";
    else if (!controls.phone.valid)
      throw "Teléfono debe tener solo números";
  }


  addCreditCard() {
    this.nav.push(CreditCardAddPage);
  }

  save() {
    try {
      this.validateForm();
    } catch (error) {
      this.generalProvider.getServerIncremental().then(time =>{
        this.logProvider.addError({
          error: error,
          date: time,
          userId:this.userProvider.getCurrentUser().id,
          page:"SettingPage",
          function:"save L96",
          module:"mobileApp"
        }).then(a =>{
          this.generalProvider.logErrors().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
          this.generalProvider.sendErrorViaEmail().then(res =>{
            if(res){
              return true;
            }
            else{
              return false;
            }
          });
        });
      });
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    Swal({
      title: '<strong>Cambios Guardados</strong>',
      type: 'info',
      html: '' +
        '<div class="swalButtonContainer" style="margin-top: 1px; margin-left: -30px; margin-right: -30px;"><button id="btnKeepChanging" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'OK' + '</button>' +
        '<div class="swalButtonContainer" style="margin-bottom: -20px;"><button id="btnAcceptChanges" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Inicio' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
      customClass: 'customSwal',
    });
    this.userProvider.update(this.user).then(() => {
      let btn = document.getElementById("btnAcceptChanges");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
        this.nav.setRoot(LandingPage);
      });
      let btn2 = document.getElementById("btnKeepChanging");
      btn2.addEventListener("click", (e: Event) => Swal.close());
    })
  }

  chooseFileUserPhoto() {
    document.getElementById('avatar').click();
  }

  seeMyReceipts() {
    this.nav.push(ModalReceiptsPage);
  }

  uploadUserPhoto() {
    let storageRef = firebase.storage().ref();
    let file: File = (<HTMLInputElement>document.getElementById('avatar')).files[0];
    let supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!supported.some(t => t == file.type.trim().toLocaleLowerCase())) {
      Swal({
        type: 'error',
        title: 'Error',
        html: 'La imagen sólo puede ser del tipo JPEG,  JPG o PNG' +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnGiveOptionsAccept");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
      })
    }

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('avatar')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.user.photoUrl = snapshot.downloadURL;
      })
    }
  }
  seeCards() {
    this.nav.push(CardsPage);
  }
}
