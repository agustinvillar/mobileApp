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

@Component({
    selector: 'page-pay',
    templateUrl: 'pay.html',
})
export class PayPage {

    cards: any;
    user: any;
    customerId: string;
    cardsId: string;
    html: any;
    amount: number;
    store: Store;
    type: number;
    isFromPay: boolean;
    hasOpenedPayment: boolean;

    constructor(public navCtrl: NavController, public navParams: NavParams, private iab: InAppBrowser,
        private userProvider: UserProvider, private paymentProvider: PaymentProvider,
        private loadingProvider: LoadingProvider, private viewCtrl: ViewController, private storeProvider: StoreProvider,
        private afs: AngularFirestore) {
        this.loadingProvider.present('Cargando...');
        this.init();
    }

    init() {
        this.amount = this.navParams.get('amount');
        this.type = this.navParams.get('type');
        this.store = this.navParams.get('store');

        this.userProvider.getCurrent().subscribe(user => {
            this.user = user;
            this.paymentProvider.getCards(user.email).then(cards => {
                this.cards = cards;
                this.cardsId = '';
                for (const card of this.cards) {
                    this.cardsId += card.Id + ',';
                }
                this.cardsId = this.cardsId.substr(0, this.cardsId.length - 1);
                this.customerId = cards[0].CustomerId;

                this.paymentProvider.createPaymentReference().then(reference => {

                    const domain = 'https://10.90.0.148:44391/';
                    const html = domain + `Payment/New?cards=${this.cardsId}&email=${user.email}&amount=${this.amount}&customerId=${this.customerId}&reference=${reference}&storeId=${this.store.id}&tipo=${this.type}`;

                    const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
                    let browser = this.iab.create(html, '_blank', options);
                    browser.hide();

                    const subs = browser.on('exit').subscribe(() => {
                        this.rejected();
                        browser = null;
                    });
                    browser.on('loadstop').subscribe(() => {
                        setTimeout(() => {
                            browser.show();
                        }, 100);
                    });

                    this.afs.collection("paymentsReference").doc(reference).valueChanges().subscribe(payment => {
                        const pay = payment as PaymentReference;
                        if (pay.status != 'IN_PROCESS' && pay.status == 'APPROVED' && pay.paymentId) {
                            this.approved(pay.paymentId);
                            subs.unsubscribe();
                            browser.close();
                            browser = null;
                        }
                        if (pay.status != 'IN_PROCESS' && pay.status == 'REJECTED' && pay.paymentId) {
                            this.rejected();
                            subs.unsubscribe();
                            browser.close();
                            browser = null;
                        }
                    });

                }).catch(error => {
                    console.error(error);
                });
            }).catch(error => {
                this.loadingProvider.dismiss();
            });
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