import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, AlertController } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import { TableOpening } from "../../models/tableOpening";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
// import { OrderPage } from '../order/order';
import * as moment from 'moment';



/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalReceiptDetails',
  templateUrl: 'modalReceiptDetails.html',
})
export class ModalReceiptDetailsPage {
  myPayment: Payment;
  opening: any;
  isTableOpening: boolean;
  datePayment: string;
  additionalCosts:number;
  additionalCostsCount:number;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
              public alertCtrl: AlertController,public paymentProvider: PaymentProvider) {
                this.myPayment = this.navParams.get('payment');
                this.additionalCosts = 0;
                this.additionalCostsCount = 0;
                if(this.myPayment.tableOpening){
                  this.opening = this.myPayment.tableOpening;
                  this.isTableOpening = true;
                }else{
                    this.opening = this.myPayment.taOpening;
                    this.isTableOpening = false;
                }
                this.datePayment =  moment(this.myPayment.paymentDate,"YYYY-MM-DD HH:mm").format("DD-MM-YYYY HH:mm");

                if(this.opening.extras && this.opening.extras.length>0){
                  for(let extra of this.opening.extras){
                    this.additionalCosts += Number(extra.price);
                  }
                  this.additionalCostsCount = this.opening.extras.length;
                }
               /*  if(this.opening.culterPrice){
                  this.additionalCosts += this.opening.culterPrice;
                  this.additionalCostsCount++;
                } */
                console.log("hello",this.opening.propina);
                if(this.opening.propina){
                  this.additionalCosts += Number(this.opening.propina);
                  this.additionalCostsCount++;
                }
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  
}
