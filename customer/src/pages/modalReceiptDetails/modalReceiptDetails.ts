import { Component } from '@angular/core';
import { NavParams, ModalController, Platform, ViewController } from 'ionic-angular';
import { Payment } from "../../models/payment";
import * as moment from 'moment';
import * as Enums from '../../providers/enums';
import { ModalShareReceiptPage } from '../modal-share-receipt/modal-share-receipt';
import { Screenshot } from '@ionic-native/screenshot';


@Component({
  selector: 'page-modalReceiptDetails',
  templateUrl: 'modalReceiptDetails.html',
})
export class ModalReceiptDetailsPage {
  paymentStatus = Enums.PaymentStatus
  myPayment: Payment;
  opening: any;
  isTableOpening: boolean;
  datePayment: moment.Moment;

  constructor(public navParams: NavParams, private modalCtrl: ModalController, private screenshot: Screenshot,
    public platform: Platform, public viewCtrl: ViewController) {
    this.myPayment = this.navParams.get('payment');
    debugger;
    if (this.myPayment.tableOpening) {
      this.opening = this.myPayment.tableOpening;
      this.isTableOpening = true;
    } else {
      this.opening = this.myPayment.taOpening;
      this.isTableOpening = false;
    }
    this.datePayment = moment(this.myPayment.paymentDate);
  }

  ionViewWillEnter(){
    this.platformOnDismiss();
  }

  joinOptions(options) {
    return options.map(option => {
     return option.qty>1?option.name + " x "+option.qty:option.name
    }).join(", ");
  }

  getDate() {
    return this.datePayment.format("DD/MM/YYYY");
  }
  getTime() {
    return this.datePayment.format("HH:mm");
  }

  shareReceipt() {
    this.screenshot.URI(80).then(photo => {
      let modal = this.modalCtrl.create(
        ModalShareReceiptPage,
        { photoShare: photo },
        { cssClass: "modal-auto-height" }
      );
      modal.onDidDismiss(()=>{
        this.platformOnDismiss();
      })
      modal.present();
    })
  }

  platformOnDismiss(){
    this.platform.registerBackButtonAction(() => {
      this.viewCtrl.dismiss();
    });
  }
}
