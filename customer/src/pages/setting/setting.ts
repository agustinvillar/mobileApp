import { FormBuilder, FormGroup, FormControl, Validator, Validators } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, LoadingController, ToastController, AlertController } from 'ionic-angular';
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
  settingsForm : FormGroup;


  constructor(public nav: NavController, public userProvider: UserProvider, public loadingCtrl: LoadingController, public toastCtrl: ToastController,
    public formBuilder: FormBuilder,public alertCtrl : AlertController, public logProvider: LogProvider) {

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
    this.settingsForm = formBuilder.group({});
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


  addCreditCard(){
    this.nav.push(CreditCardAddPage);
  }

  save(){
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      this.logProvider.addError({
        error:error,
        userId:this.userProvider.getCurrentUser().id,
        page:"setting",
        function:"save L89",
        object:null,
      });
      return alert.present();
    }
    Swal({
      title: '<strong>Cambios Guardados</strong>',
      type: 'info',
      html:''+
      '<div class="swalButtonContainer" style="margin-top: 1px; margin-left: -30px; margin-right: -30px;"><button id="btnKeepChanging" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'OK' + '</button>' +
      '<div class="swalButtonContainer" style="margin-bottom: -20px;"><button id="btnAcceptChanges" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Inicio' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
      customClass: 'customSwal',
    });
    this.userProvider.update(this.user).then(() => {
    let btn = document.getElementById("btnAcceptChanges");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
        this.nav.setRoot(HomePage);
    });
    let btn2 = document.getElementById("btnKeepChanging");
    btn2.addEventListener("click", (e:Event) => Swal.close());
    })
  }
  // choose file for upload
  chooseFile() {
    document.getElementById('avatar').click();
  }

  seeMyReceipts(){
   this.nav.push(ModalReceiptsPage);
  }

  // upload thumb for item
  upload() {
    // Create a root reference
    let storageRef = firebase.storage().ref();
    let loading = this.loadingCtrl.create({
      content: 'Espera por favor...'
    })
    loading.present();
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('avatar')).files[0]]) {
      if(selectedFile.name.endsWith(".jpg") || (selectedFile.name.endsWith(".png")) || (selectedFile.name.endsWith(".jpeg"))){
      let path = '/users/' + Date.now() + `${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        loading.dismiss();
        this.user.photoUrl = snapshot.downloadURL;
    });
  }
    else{
      loading.dismiss();
      Swal({
        title: '<strong>Archivo no Permitido</strong>',
        type: 'error',
        html:'El tipo de archivo seleccionado debe ser JPG o PNG'+
        '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn = document.getElementById("btnAccept");
      btn.addEventListener("click", (e:Event) => {
        Swal.close();
      });
    }
  }
 }
}
