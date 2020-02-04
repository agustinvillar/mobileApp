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
import { API_URL } from '../../providers/constants';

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
    service: number;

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
        this.service = this.navParams.get('service');
        this.service = this.service ? this.service : 0;
        this.user = this.userProvider.currentUser;

        this.paymentProvider.getCards().then(cards => {
            this.cards = cards;
            this.cardsId = '';
            for (const card of this.cards) {
                this.cardsId += card.Id + ',';
            }
            this.cardsId = this.cardsId.substr(0, this.cardsId.length - 1);
            this.customerId = cards[0].CustomerId;

            this.paymentProvider.createPaymentReference().then(reference => {
                this.generalProvider.getJsonWebToken().then(token=>{

                    const domain = API_URL;
                    const html = domain + `Payment/New?cards=${this.cardsId}&jwt=${token}&amount=${this.amount}&customerId=${this.customerId}&reference=${reference}&storeId=${this.store.id}&tipo=${this.type}&service=${this.service}`;
                    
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
            });
                
            }).catch(error => {
                this.generalProvider.getServerIncremental().then(time => {
                    let errors = {
                        error: error,
                        date: time,
                        userId: this.user.email,
                        page: "PayPage",
                        function: "init L90",
                        module: "mobileApp"
                    }
                    this.logProvider.addError(
                        errors
                    )
                    this.generalProvider.logErrors(errors).then(res => {
                        return true;
                    });
                    this.generalProvider.sendErrorViaEmail(errors);
                });
                this.rejected();
            });
        }).catch(error => {
            this.generalProvider.getServerIncremental().then(time => {
                let errors = {
                    error: error,
                    date: time,
                    userId: this.user.email,
                    page: "PayPage",
                    function: "init L112",
                    module: "mobileApp"
                }
                this.logProvider.addError(
                    errors
                )
                this.generalProvider.logErrors(errors).then(res => {
                    return true;
                });
                this.generalProvider.sendErrorViaEmail(errors);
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