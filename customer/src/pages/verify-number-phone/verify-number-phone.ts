import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { HttpClient } from '@angular/common/http';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';
import { SwalProvider } from '../../providers/swal/swal';
import { ERROR_INVALID_PHONE, ERROR_TRY_AGAIN, ERROR_INVALID_CODE } from '../../providers/errors';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';

@Component({
  selector: 'page-verify-number-phone',
  templateUrl: 'verify-number-phone.html',
})
export class SendCodePhonePage {
  phoneNumber = this.userProvider.currentUser.phone;
  code: string;
  retrievedNumber: boolean;
  Authorized: boolean = false;

  constructor(
    public navCtrl: NavController, public navParams: NavParams, public httpClient: HttpClient,
    public viewCtrl: ViewController, private userProvider: UserProvider, private generalProvider: GeneralProvider,
    private loader: LoadingProvider, private swalProvider: SwalProvider, public analyticsProvider: AnalyticsProvider
  ) {
    this.analyticsProvider.trackPage(Views.SEND_CODE);
   }

  sendCodeNumber() {
    const regular = /^09[0-9]{7}$/;
    const regular1 = /^.+598[0-9]{8}$/;
    if (!regular.test(this.phoneNumber) && !regular1.test(this.phoneNumber)) {
      return this.swalProvider.showInfo(ERROR_INVALID_PHONE, 'error');
    }

    if (regular.test(this.phoneNumber)) {
      this.phoneNumber = "+598" + this.phoneNumber.substring(1, 9);
    }

    this.loader.present();
    this.generalProvider.sendCodeNumber(this.phoneNumber, this.userProvider.currentUser.email).then(() => {
      this.retrievedNumber = true;
      this.loader.dismiss();
    }).catch(response => {
      this.phoneNumber = "";
      this.loader.dismiss();
      let errorMsg = response.error ? response.error.Message : ERROR_TRY_AGAIN;
      this.swalProvider.showInfo(errorMsg, 'error');
    });
  }

  //BORRAR CUANDO SE ARREGLE VERIFICACION TELEFONICA
  confirmCode() {
    const regular = /^09[0-9]{7}$/;
    const regular1 = /^.+598[0-9]{8}$/;
    if (!regular.test(this.phoneNumber) && !regular1.test(this.phoneNumber)) {
      return this.swalProvider.showInfo(ERROR_INVALID_PHONE, 'error');
    }

    if (regular.test(this.phoneNumber)) {
      this.userProvider.updateUserPhoneNumber(this.phoneNumber).then(res => {
        this.viewCtrl.dismiss({ 'verified': true });
      })
    }
  }

  verifyCode() {
    this.loader.present();
    this.userProvider.verifyNumber(this.phoneNumber, this.code).then(response => {
      this.loader.dismiss();
      if (response["Message"] !== 'OK') return this.swalProvider.showInfo(ERROR_INVALID_CODE, 'error');
      this.viewCtrl.dismiss({ 'verified': true });
    }).catch(response => {
      this.Authorized = false;
      this.loader.dismiss();
      let errorMsg = response.error ? response.error.Message : ERROR_TRY_AGAIN;
      this.swalProvider.showInfo(errorMsg, 'error');
    });
  }

  modalClose() {
    this.viewCtrl.dismiss();
  }
}