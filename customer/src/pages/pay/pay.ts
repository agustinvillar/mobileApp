import { API_URL } from './../../app/app.module';
import { User } from './../../models/user';
import { PaymentReference } from './../../models/paymentReference';
import { StoreProvider } from './../../providers/store/store';
import { LoadingProvider } from './../../providers/loading/loading';
import { PaymentProvider } from './../../providers/payment/payment';
import { UserProvider } from './../../providers/user/user';
import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { InAppBrowserOptions, InAppBrowser } from '@ionic-native/in-app-browser';
import { Store } from '../../models/store';
import { AngularFirestore } from 'angularfire2/firestore';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';

@Component({
    selector: 'page-pay',
    templateUrl: 'pay.html',
})
export class PayPage {

    cards: any;
    customerId: string;
    cardsId: string;
    html: any;
    amount: number;
    store: Store;
    type: number;
    user: User;

    constructor(public navCtrl: NavController, public navParams: NavParams, private iab: InAppBrowser,
        private userProvider: UserProvider, private paymentProvider: PaymentProvider,
        private loadingProvider: LoadingProvider, private viewCtrl: ViewController, private storeProvider: StoreProvider,
        private afs: AngularFirestore, public generalProvider: GeneralProvider, public logProvider: LogProvider) {
        this.loadingProvider.present('Cargando...');
        this.init();
    }

    init() {

        this.amount = this.navParams.get('amount');
        this.type = this.navParams.get('type');
        this.store = this.navParams.get('store');
        this.user = this.userProvider.currentUser;

        this.paymentProvider.getCards(this.user.email).then(cards => {
            this.cards = cards;
            this.cardsId = '';
            for (const card of this.cards) {
                this.cardsId += card.Id + ',';
            }
            this.cardsId = this.cardsId.substr(0, this.cardsId.length - 1);
            this.customerId = cards[0].CustomerId;

            this.paymentProvider.createPaymentReference().then(reference => {

                const domain = API_URL;
                const html = domain + `Payment/New?cards=${this.cardsId}&email=${this.user.email}&amount=${this.amount}&customerId=${this.customerId}&reference=${reference}&storeId=${this.store.id}&tipo=${this.type}`;

                const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
                const browser = this.iab.create(html, '_blank', options);

                browser.hide();

                const subs = browser.on('exit').subscribe(() => {
                    this.rejected();
                });

                browser.on('loadstop').subscribe(() => {
                    setTimeout(() => {
                        browser.show();
                    }, 100);
                });

                this.afs.collection("paymentsReference").doc(reference).valueChanges().subscribe(payment => {
                    const pay = payment as PaymentReference;
                    if (pay.status != 'IN_PROCESS' && pay.status == 'APPROVED' && pay.paymentId) {
                        subs.unsubscribe();
                        browser.close();
                        this.approved(pay.paymentId);
                    }
                    if (pay.status != 'IN_PROCESS' && pay.status == 'REJECTED' && pay.paymentId) {
                        subs.unsubscribe();
                        browser.close();
                        this.rejected();
                    }

                });

            }).catch(error => {
                this.generalProvider.getServerIncremental().then(time =>{
                    this.logProvider.addError({
                      error:error,
                      date: time,
                      userId:this.user.id,
                      page:"PayPage",
                      function:"init L90",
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
                this.rejected();
            });
        }).catch(error => {
            this.generalProvider.getServerIncremental().then(time =>{
                this.logProvider.addError({
                  error:error,
                  date: time,
                  userId:this.user.id,
                  page:"PayPage",
                  function:"init L120",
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
            this.rejected();
        });
    }

    approved(paymentId) {
        this.loadingProvider.dismiss();
        this.viewCtrl.dismiss({ Payment: true, PaymentId: paymentId });
    }

    rejected() {
        this.loadingProvider.dismiss();
        this.viewCtrl.dismiss({ Payment: false });
    }

    dismiss() {
        this.viewCtrl.dismiss();
    }

}