import { Card } from './../../models/card';
import { PaymentProvider } from './../../providers/payment/payment';
import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { Component } from '@angular/core';
import {
  NavController,
  AlertController,
  MenuController,
  Platform,
  ModalController,
  Events,
} from 'ionic-angular';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { ModalReceiptsPage } from '../modalReceipts/modalReceipts';
import * as firebase from 'firebase';
import { LogProvider } from '../../providers/log/log';
import { LoadingProvider } from '../../providers/loading/loading';
import { ErrorLog } from './../../models/ErrorLog';
import { SwalProvider } from '../../providers/swal/swal';
import { ResetpasswordPage } from '../resetpassword/resetpassword';
import { GeneralProvider } from '../../providers/API/general/general';
import { Subscription } from 'rxjs';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SendCodePhonePage } from '../verify-number-phone/verify-number-phone';
import { DEFAULT_AVATAR } from '../../providers/constants';
import {
  INVALID_IMG_FORMAT,
  ERROR_IMG_UPLOAD,
  ERROR_CARD_REMOVAL,
} from '../../providers/errors';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html',
})
export class SettingPage {
  user: User;
  payMethod: Array<string>;
  settingsForm: FormGroup;
  cards: Card[];

  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  updatePassword: boolean = false;
  userSub: Subscription;

  constructor(
    public nav: NavController,
    public userProvider: UserProvider,
    private modalCtrl: ModalController,
    public events: Events,
    public formBuilder: FormBuilder,
    public alertCtrl: AlertController,
    public menuCtrl: MenuController,
    public logProvider: LogProvider,
    private loadingProvider: LoadingProvider,
    public generalProvider: GeneralProvider,
    public platform: Platform,
    private swalProvider: SwalProvider,
    public paymentProvider: PaymentProvider,
    public commonCodeProvider: CommonCodeProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.loadingProvider.present();

    this.events.subscribe('menu:closed', () => {
      let menu = this.menuCtrl.get('myMenu');
      menu.swipeEnable(true);
    });
    this.events.subscribe('menu:opened', () => {
      let menu = this.menuCtrl.get('myMenu');
      menu.swipeEnable(true);
    });

    this.userSub = this.userProvider.getCurrent().subscribe((user) => {
      this.user = user;
      this.user.photoIsLoaded = false;

      this.paymentProvider
        .getCards()
        .then((cards) => {
          if (cards) {
            this.cards = cards;
            this.loadingProvider.dismiss();
          }
        })
        .catch((e) => {
          this.analyticsProvider.logButtonClicked(
            'err_getCardsSettings',
            'SETTINGS'
          );
          const error: ErrorLog = {
            error: JSON.stringify(e),
            userId: user.email,
            page: 'CardsPage',
            function: 'init L47',
            module: 'mobileApp',
          };
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.loadingProvider.dismiss();
        });

      //Regular Expressions
      let emailPattern: RegExp =
        /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      let namePattern: RegExp = /^(([a-zA-ZñÑáéíóúÁÉÍÓÚ]+)([ ]+)?)+$/;
      let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{8,18}$/;

      this.settingsForm = this.formBuilder.group({
        email: new FormControl(
          this.user.email,
          Validators.compose([
            Validators.pattern(emailPattern),
            Validators.required,
          ])
        ),
        name: new FormControl(
          this.user.name,
          Validators.compose([
            Validators.required,
            Validators.minLength(5),
            Validators.maxLength(50),
            Validators.pattern(namePattern),
          ])
        ),
        currentPassword: new FormControl(''),
        newPassword: new FormControl(
          '',
          Validators.compose([Validators.pattern(passRegex)])
        ),
        confirmPassword: new FormControl(''),
        notificationsEnabled: new FormControl(this.user.notificationsEnabled),
        mailSubscriptionEnabled: new FormControl(
          this.user.mailSubscriptionEnabled
        ),
      });
    });
    this.settingsForm = this.formBuilder.group({});
  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu');
    menu.swipeEnable(true);
    this.checkIfUploadedPhoto();
  }

  ionViewWillLeave() {
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
    if (this.userSub) this.userSub.unsubscribe();
  }

  resetPassword() {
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
      this.user.notificationsEnabled = controls.notificationsEnabled.value;
      this.user.mailSubscriptionEnabled =
        controls.mailSubscriptionEnabled.value;
    } else {
      if (!controls.name.valid) {
        if (controls.name.hasError('required')) {
          throw 'Nombre es requerido';
        }
        if (controls.name.hasError('pattern')) {
          throw 'Nombre debe tener solo letras';
        }
        throw 'Nombre debe tener entre 5 y 30 letras';
      }
      if (!controls.email.valid) {
        throw 'El email no es válido';
      }
    }
  }

  validatePassword(controls) {
    this.currentPassword = controls.currentPassword.value;
    this.newPassword = controls.newPassword.value;
    this.confirmPassword = controls.confirmPassword.value;

    if (!this.currentPassword) {
      throw 'Ingrese su contraseña actual';
    }

    if (!controls.currentPassword.valid || this.currentPassword == '')
      throw 'La contraseña actual debe tener un largo de 6 a 18 carácteres, al menos una mayúscula y una minúscula';

    if (!controls.newPassword.valid)
      throw 'La nueva contraseña debe tener un largo de 6 a 18 carácteres, al menos una mayúscula y una minúscula';

    if (this.newPassword != this.confirmPassword)
      throw 'Las contraseñas no coinciden';

    if (this.newPassword == this.currentPassword)
      throw 'La nueva contraseña no puede ser igual a la antigua';
  }

  async save() {
    this.loadingProvider.present();
    try {
      this.validateForm();
      await this.userProvider.update(this.user);
      if (this.updatePassword) {
        try {
          await this.generalProvider.resetNewPassword(
            this.currentPassword,
            this.newPassword
          );
        } catch (e) {
          this.swalProvider.showInfo('Contraseña actual incorrecta', 'error');
        }
      } else {
        this.checkIfUploadedPhoto();
      }
      await this.swalProvider.showInfo('¡Cambios guardados!', 'success');
    } catch (error) {
      this.analyticsProvider.logButtonClicked('err_saveChanges', 'SETTINGS');
      this.updatePassword = false;
      return this.swalProvider.showInfo(error, 'error');
    }
    this.loadingProvider.dismiss();
  }

  chooseFileUserPhoto() {
    document.getElementById('avatar').click();
  }

  seeMyReceipts() {
    this.loadingProvider.present();
    this.nav.push(ModalReceiptsPage);
  }

  async uploadUserPhoto() {
    this.loadingProvider.present();
    const file: File = (<HTMLInputElement>document.getElementById('avatar'))
      .files[0];
    const supported: string[] = ['image/jpeg', 'image/jpg', 'image/png'];

    if (!supported.some((t) => t == file.type.trim().toLocaleLowerCase())) {
      this.loadingProvider.dismiss();
      return this.swalProvider.showInfo(INVALID_IMG_FORMAT, 'error');
    }

    try {
      for (let selectedFile of [
        (<HTMLInputElement>document.getElementById('avatar')).files[0],
      ]) {
        let path = '/images/' + new Date().getTime() + '_' + selectedFile.name;
        let iRef = firebase.storage().ref().child(path);

        const snapshot = await iRef.put(selectedFile);
        this.user.photoUrl = await snapshot.ref.getDownloadURL();
        this.user.photoIsLoaded = true;
        this.loadingProvider.dismiss();
      }
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_uploadUserPhoto',
        'SETTINGS'
      );
      console.log('ERROR: ', e);
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(ERROR_IMG_UPLOAD, 'error');
    }
  }

  async deleteCard(card: Card) {
    try {
      const cards = await this.paymentProvider.deleteCardConfirm(card);
      if (cards !== false) this.cards = cards;
    } catch (e) {
      this.analyticsProvider.logButtonClicked(
        'err_deleteCardSettings',
        'SETTINGS'
      );
      this.swalProvider.showInfo(ERROR_CARD_REMOVAL, 'error');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: 'CardsPage',
        function: 'deleteCard L94',
        module: 'mobileApp',
      };
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
    this.loadingProvider.dismiss();
  }

  callAddCardModal() {
    const modal = this.paymentProvider.getAddCardModal();
    modal.onDidDismiss((data) => {
      if (data && data.cards) this.cards = data.cards;
    });
    return modal.present();
  }

  async addCard() {
    this.analyticsProvider.logButtonClicked('mn_addCardSettings', 'SETTINGS');
    if (!this.cards || !this.cards.length) {
      await this.swalProvider.showCardAddInfo();
    }
    this.callAddCardModal();
  }

  removePhoto(user) {
    user.photoUrl = DEFAULT_AVATAR;
    user.photoIsLoaded = false;
  }

  checkIfUploadedPhoto() {
    this.user.photoIsLoaded = this.user.photoUrl !== DEFAULT_AVATAR;
  }

  changePhone() {
    // fix temporal para no cargar teléfono
    // return this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');

    let modal = this.modalCtrl.create(SendCodePhonePage);
    modal.present();
    modal.onDidDismiss((response) => {
      if (response && response.verified === true) {
        this.swalProvider.showInfo('¡Teléfono actualizado!', 'success');
      }
    });
  }

  async logout() {
    const swal = await this.swalProvider.showGeneric({
      title: '¿Está seguro que quiere salir?',
      type: 'question',
      options: {
        showCancelButton: true,
        confirmButtonText: 'cerrar sesión',
        cancelButtonText: 'volver',
        allowOutsideClick: false,
        allowEscapeKey: false,
      },
    });
    if (!swal.value) return;

    this.loadingProvider.present();
    this.events.publish('user:logout');
  }
}
