import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import { Payment } from "../../models/payment";
import * as moment from 'moment';


@Component({
  selector: 'page-modalReceiptDetails',
  templateUrl: 'modalReceiptDetails.html',
})
export class ModalReceiptDetailsPage {
  myPayment: Payment;
  opening: any;
  isTableOpening: boolean;
  datePayment: string;

  constructor(public navParams: NavParams) {
    this.myPayment = this.navParams.get('payment');
    if (this.myPayment.tableOpening) {
      this.opening = this.myPayment.tableOpening;
      this.isTableOpening = true;
    } else {
      this.opening = this.myPayment.taOpening;
      this.isTableOpening = false;
    }
    this.datePayment =  moment(this.myPayment.paymentDate,"YYYY-MM-DD HH:mm").format("DD/MM/YYYY HH:mm");
  }

  joinOptions(options) {
    return options.map(option => option.name).join(", ");
  }

  getDate(date: string){
    return moment(date,"DD/MM/YYYY HH:mm").format("DD/MM/YYYY");
  }
  getTime(date: string){
    return moment(date,"DD/MM/YYYY HH:mm").format("HH:mm");
  }

  shareTicket() { }
}
