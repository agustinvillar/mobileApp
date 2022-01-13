import { Component } from '@angular/core';
import { NavParams, ModalController, Platform, ViewController } from 'ionic-angular';
import { Discount, Payment } from "../../models/payment";
import * as moment from 'moment';
import * as Enums from '../../providers/enums';
import { ModalShareReceiptPage } from '../modal-share-receipt/modal-share-receipt';
import { Screenshot } from '@ionic-native/screenshot';
import { OfferCupon } from '../../models/offerCupon';
import { TableProvider } from '../../providers/table/table';
import { PricesProvider } from '../../providers/prices/prices';
import { DISCOUNT_VAT } from '../../providers/messages';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-modalReceiptDetails',
  templateUrl: 'modalReceiptDetails.html',
})
export class ModalReceiptDetailsPage {
  paymentStatus = Enums.PaymentStatus
  myPayment: Payment;
  opening: any;
  isTableOpening: boolean;
  offerCoupon: OfferCupon;
  datePayment: moment.Moment;
  discounts: Discount[] = [];
  subtotal: number = 0;
  total: number = 0;
  constructor(
    public navParams: NavParams, private modalCtrl: ModalController, private screenshot: Screenshot,
    public tableProvider: TableProvider, public platform: Platform, public viewCtrl: ViewController,
    public priceServ: PricesProvider, public analyticsProvider: AnalyticsProvider
  ) {
    this.analyticsProvider.trackPage(Enums.Views.DETAIL_RECEIPT);
    this.myPayment = this.navParams.get('payment');
    if (this.myPayment.tableOpening) {
      this.opening = this.myPayment.tableOpening;
      this.subtotal = this.opening.subTotal ? this.opening.subTotal : this.tableProvider.getItemsAmount(this.opening);
      this.isTableOpening = true;
      if (!this.opening.payingForAll) {
        this.offerCoupon = this.opening.offerCupon;

      } else {
        this.tableProvider.getTableFamilyFromId(this.opening.tableFamilyId).take(1).subscribe(tableFamily => {
          this.offerCoupon = tableFamily.offerCupon;
          this.opening.discountAmmount = tableFamily.discountAmmount;
        });
      }
      this.total = this.opening.totalPaidByClient || this.opening.totalToPay;
    } else {
      this.opening = this.myPayment.taOpening;
      this.subtotal = this.opening.subTotal ? this.opening.subTotal : this.tableProvider.getItemsAmount(this.opening);
      this.offerCoupon = this.opening.offerCupon;
      this.total = this.myPayment.totalToPay;
      this.isTableOpening = false;
    }
    this.datePayment = moment(this.myPayment.paymentDate);
    /**
     * filter discounts and remove if it is POS/CASH with VAT 
     */
     this.discounts = this.myPayment.discounts.filter(item => {
      if ((this.myPayment.paymentType == Enums.PaymentType.POS && item.name == DISCOUNT_VAT) ||
        (this.myPayment.paymentType == Enums.PaymentType.EFECTIVO && item.name == DISCOUNT_VAT)) {
        return false;
      } else {
        return item;
      }
    }) || [];
  }
  ionViewWillEnter() {
    this.platformOnDismiss();
  }
  joinOptions(options) {
    return options.map(option => {
      return option.qty > 1 ? option.name + " x " + option.qty : option.name
    }).join(", ");
  }
  getDate() {
    return this.datePayment.format("DD/MM/YYYY");
  }
  getTime() {
    return this.datePayment.format("HH:mm:ss");
  }
  shareReceipt() {
    this.screenshot.URI(80).then(photo => {
      let modal = this.modalCtrl.create(
        ModalShareReceiptPage, {
        photoShare: photo
      }, {
        cssClass: "modal-auto-height"
      }
      );
      modal.onDidDismiss(() => {
        this.platformOnDismiss();
      })
      modal.present();
    })
  }
  platformOnDismiss() {
    this.platform.registerBackButtonAction(() => {
      this.viewCtrl.dismiss();
    });
  }

  /**
     * set name payment method
     * @param type 
     * @returns 
     */
   setPaymentMethod(type: string){
    if(type == Enums.methodName.TARJETA){
        return Enums.methodName.ONLINE;
    }
    return type;
}
}