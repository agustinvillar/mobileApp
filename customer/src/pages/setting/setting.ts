import { PaymentProvider } from './../../providers/payment/payment';
import { MercadoPagoProvider } from './../../providers/mercado-pago/mercado-pago';
import { FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, AlertController, MenuController, Platform, ModalController, Events } from 'ionic-angular';
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { ModalReceiptsPage } from '../modalReceipts/modalReceipts';
import * as firebase from 'firebase';
import { LogProvider } from '../../providers/log/log';
import { LoadingProvider } from '../../providers/loading/loading';
import { ErrorLog } from './../../models/ErrorLog';
import Swal from 'sweetalert2';
import { SwalProvider } from '../../providers/swal/swal';
import { ResetpasswordPage } from '../resetpassword/resetpassword';
import { GeneralProvider } from '../../providers/API/general/general';


@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html'
})
export class SettingPage {
  user: User;
  payMethod: Array<string>;
  settingsForm: FormGroup;
  cards: any;

  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  updatePassword: boolean = false;
  
  constructor(
    public nav: NavController, public userProvider: UserProvider, private modalCtrl: ModalController, public events: Events,
    public formBuilder: FormBuilder, public alertCtrl: AlertController, public menuCtrl: MenuController,
    public mercadoPagoProvider: MercadoPagoProvider, public logProvider: LogProvider, private loadingProvider: LoadingProvider,
    public generalProvider: GeneralProvider, public platform: Platform, private swalProvider: SwalProvider, 
    public paymentProvider : PaymentProvider
  ) {
    events.subscribe('menu:closed', () => {
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    events.subscribe('menu:opened', () => {
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });

    userProvider.getCurrent().subscribe(user => {
      this.user = user;      

      this.mercadoPagoProvider.getCards().then(cards => {
        this.cards = cards;
        this.loadingProvider.dismiss();
      }).catch(e => {
        const error : ErrorLog = {
          error: JSON.stringify(e),
          userId: user.email,
          page: "CardsPage",
          function: "init L47",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        this.loadingProvider.dismiss();
      });

      //Regular Expressions
      let emailPattern: RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      let phonePattern: RegExp = /^[0-9]+$/;
      let namePattern: RegExp = /^(([a-zA-ZñÑáéíóúÁÉÍÓÚ]+)([ ]+)?)+$/;
      let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{8,18}$/;

      this.settingsForm = formBuilder.group({
        email: new FormControl(this.user.email, Validators.compose([Validators.pattern(emailPattern), Validators.required])),
        name: new FormControl(this.user.name, Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(50), Validators.pattern(namePattern)])),
        phone: new FormControl(this.user.phone, Validators.compose([Validators.required, Validators.pattern(phonePattern)])),
        currentPassword : new FormControl(''),
        newPassword : new FormControl('', Validators.compose([Validators.pattern(passRegex)])),
        confirmPassword : new FormControl(''),
        notificationsEnabled: new FormControl(this.user.notificationsEnabled),
        mailSubscriptionEnabled: new FormControl(this.user.mailSubscriptionEnabled)
      });
    });
    this.settingsForm = formBuilder.group({});
  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }

  resetPassword(){
    this.nav.push(ResetpasswordPage);
  }

  validateForm() {
    let controls = this.settingsForm.controls;
    
    if (controls.newPassword.value) {
      this.validatePassword(controls);
      this.updatePassword = true;
    }

    if (this.settingsForm.valid) {
      this.user.email = controls.email.value;
      this.user.name = controls.name.value;
      this.user.phone = controls.phone.value;
      this.user.notificationsEnabled = controls.notificationsEnabled.value;
      this.user.mailSubscriptionEnabled = controls.mailSubscriptionEnabled.value;      
    } else {
      if (!controls.name.valid) {      
        if (controls.name.hasError('required')) { throw "Nombre es requerido"; }
        if (controls.name.hasError('pattern')) { throw "Nombre debe tener solo letras"; }      
        throw "Nombre debe tener entre 5 y 30 letras";
      }
      if (!controls.email.valid) { throw "El email no es válido"; }
      if (!controls.phone.valid) { throw "Teléfono debe tener solo números"; }        
    }
  }

  validatePassword(controls) {
    this.currentPassword = controls.currentPassword.value;
    this.newPassword = controls.newPassword.value;
    this.confirmPassword = controls.confirmPassword.value;

    if(!this.currentPassword) { throw("Ingrese su contraseña actual")}
    if(!controls.newPassword.valid){ 
      throw "La contraseña debe tener un largo de 6 a 18 carácteres, al menos una mayúscula y una minúscula";
    }
    if (this.newPassword != this.confirmPassword){ throw "Las contraseñas no coinciden"; }
  }

  save() {
    try {      
      this.validateForm();
      this.userProvider.update(this.user).then(() => {
        if (this.updatePassword) {
          this.generalProvider.resetNewPassword(this.currentPassword, this.newPassword);
          this.swalProvider.showInfo(
            '<p>¡Cambios guardados!</p><p>Por favor revise su email.</p>', 
            'success'
          );
        } else {
          this.swalProvider.showInfo('¡Cambios guardados!', 'success');
        }
      })
    } catch (error) {
      this.updatePassword = false;
      return this.swalProvider.showInfo(error, 'error');
    }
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
      this.swalProvider.showInfo(
        'La imagen sólo puede ser del tipo JPEG,  JPG o PNG', 
        'error'
      );
    }
    else{
    for (let selectedFile of [(<HTMLInputElement>document.getElementById('avatar')).files[0]]) {
      let path = `/images/${selectedFile.name}`;
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.user.photoUrl = snapshot.downloadURL;
      })
    }
    }
  }

  deleteCard(cardId, firtsDigits, lastDigits) {
    const cardNumber = firtsDigits + '********' + lastDigits;
    
    this.swalProvider.showConfirm(
      'eliminar tarjeta',
      'btnDeleteCardOk',
      'volver',
      'btnDeleteCardCancel',
      '¿Seguro de eliminar la tarjeta ' + cardNumber + '?',
      '',
      'warning'
    );

    let btn = document.getElementById("btnDeleteCardOk");
    btn.addEventListener("click", () => {
      Swal.close();
      this.loadingProvider.present('Borrando...');
      this.mercadoPagoProvider.deleteCard(cardId).then(cards => {
        this.cards = cards;
        this.loadingProvider.dismiss();
      }).catch(e => {
        this.swalProvider.showInfo(
          'Ocurrió un error al borrar la tarjeta por favor, inténtelo nuevamente.', 
          'error'
        );
        this.loadingProvider.dismiss();
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "CardsPage",
          function: "deleteCard L94",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
    let btn2 = document.getElementById("btnDeleteCardCancel");
    btn2.addEventListener("click", () => {
      Swal.close();
    });
  }
  
  addCard() {
    const addCardPage = this.paymentProvider.getAddCardPage();
    const modal = this.modalCtrl.create(addCardPage);
    return modal.present();
  }
}
