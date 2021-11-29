import { PaymentOrderType } from './../enums';
import { MercadoPagoProvider } from './../mercado-pago/mercado-pago';
import { GeoPayProvider } from './../geo-pay/geo-pay';
import { Card } from './../../models/card';
import { PayMercadoPagoPage } from './../../pages/pay-mercado-pago/pay-mercado-pago';
import { GeoPayAddCardPage } from './../../pages/geo-pay-add-card/geo-pay-add-card';
import { Injectable } from '@angular/core';
import {
    AngularFirestore,
    AngularFirestoreCollection,
} from 'angularfire2/firestore';
import { HTTP_RESPONSE_401 } from '../constants';
import { Payment } from '../../models/payment';
import { User } from '../../models/user';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import moment from 'moment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { LogProvider } from '../log/log';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../constants';
import { ErrorLog } from '../../models/ErrorLog';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import firebase from 'firebase';
import { Store, PAYMENT_PROVIDER } from '../../models/store';
import { PayGeoPayPage } from '../../pages/pay-geo-pay/pay-geo-pay';
import { MercadoPagoAddCardPage } from '../../pages/mpCardAdd/mpCardAdd';
import { PaymentForEmail, Discount } from '../API/model/PaymentForEmail';
import { ModalController, Modal } from 'ionic-angular';
import * as Enums from '../../providers/enums';
import { OfferCupon } from '../../models/offerCupon';
import { OrderProvider } from '../order/order';
import { SwalProvider } from '../swal/swal';
import { LoadingProvider } from '../loading/loading';
import { AnalyticsProvider } from '../analytics/analytics';
import { BehaviorSubject } from 'rxjs';
import { Events } from 'ionic-angular';

@Injectable()
export class PaymentProvider {
    private readonly DEFAULT_PAYMENT_PAGE = PayMercadoPagoPage;
    private readonly DEFAULT_ADDCARD_PAGE = MercadoPagoAddCardPage;
    private userId: string;
    private paymentCollection: AngularFirestoreCollection<Payment>;
    private user: User;
    private payments: Array<Payment>;
    private currentStoreId: string;
    private currentProvider: PAYMENT_PROVIDER;
    public mpCards: Card[] = null;
    public userCardsSubject = new BehaviorSubject<Card[]>(null);
    constructor(
        public afs: AngularFirestore,
        public http: HttpClient,
        public logProvider: LogProvider,
        public generalProvider: GeneralProvider,
        public geopay: GeoPayProvider,
        private mercadopago: MercadoPagoProvider,
        private modalCtrl: ModalController,
        private orderProvider: OrderProvider,
        public swalProvider: SwalProvider,
        public loadingProvider: LoadingProvider,
        private analyticsProvider: AnalyticsProvider,
        public events: Events,
    ) { }
    init(userId) {
        this.userId = userId;
        this.paymentCollection = this.afs.collection<Payment>('payments', (ref) =>
            ref.where('userId', '==', this.userId).orderBy('paymentDate', 'desc')
        );
        this.all().subscribe((payments: Array<Payment>) => {
            this.payments = payments;
        });
        this.afs
            .doc<User>('customers/' + this.userId)
            .valueChanges()
            .take(1)
            .subscribe((user) => {
                this.user = user;
            });
    }
    destroy() {
        this.userId = '';
        this.paymentCollection = null;
    }

    async add(data: {
        user: User;
        tableOpening: TableOpening;
        tableOpeningFamily: TableOpeningFamily;
        paymentId: number;
        rut?: string;
    }) {
        const tableOpeningFamily = data.tableOpening.payingForAll ?
            data.tableOpeningFamily :
            null;
        try {
            await this.getPaymentItemsFirebase(data.paymentId);
        } catch (e) {
            try {
                const createdAt = moment(
                    this.generalProvider.serverTime,
                    'YYYY-MM-DD HH:mm'
                )
                    .toDate()
                    .valueOf();
                let topening = JSON.parse(JSON.stringify(data.tableOpening));
                topening.orders = topening.orders.filter((o) => {
                    return o.status != Enums.orderStatus.Cancelado;
                });
                const pay = await this.getPaymentInfo(data.paymentId);
                let payment: Payment = {
                    userId: this.userId,
                    user: data.user,
                    tableOpening: topening,
                    tableOpeningFamily: tableOpeningFamily,
                    mailSended: false,
                    status: 'Confirmed',
                    totalToPay: pay.Amount,
                    paymentDate: createdAt,
                    rut: data.rut || null,
                    type: 'tableOpening',
                    payMethod: pay.CardBrand,
                    paymentType: pay.PaymentMethod,
                    paymentId: data.paymentId,
                    provider: pay.Provider,
                    menooPercent: pay.MenooPercent,
                    restoPercent: pay.RestoPercent,
                    restoAmount: pay.RestoAmount,
                    menooAmount: pay.MenooAmount,
                    surcharge: pay.Surcharge,
                    discounts: pay.Discounts.map((d) => {
                        return {
                            amount: d.Amount,
                            name: d.Name,
                            type: d.Type
                        };
                    }),
                };
                if (pay.Card) {
                    payment.expirationMonth = pay.Card.ExpirationMonth;
                    payment.expirationYear = pay.Card.ExpirationYear;
                    payment.firstSixDigits = pay.Card.FirstSixDigits;
                    payment.lastFourDigits = pay.Card.LastFourDigits;
                }
                this.afs
                    .collection<Payment>('payments')
                    .add(payment)
                    .catch((err) => {
                        this.analyticsProvider.logEvent(
                            'err_addPayment',
                            'PAYMENT_PROVIDER'
                        );
                        throw err;
                    });
            } catch (e) {
                this.analyticsProvider.logEvent(
                    'err_getPaymentInfo',
                    'PAYMENT_PROVIDER'
                );
                const error: ErrorLog = {
                    error: JSON.stringify(e),
                    userId: this.user.email,
                    page: 'PaymentProvider',
                    function: 'add L58',
                    module: 'mobileApp',
                };
                this.logProvider.addError(error);
                this.logProvider.logErrors(error);
                this.logProvider.sendErrorViaEmail(error);
            }
        }
    }
    async addTA(user: User, taOpening: TakeAwayOpening, paymentId: number) {
        try {
            await this.getPaymentItemsFirebase(paymentId);
        } catch (err) {
            try {
                const createdAt = moment(
                    this.generalProvider.serverTime,
                    'YYYY-MM-DD HH:mm'
                )
                    .toDate()
                    .valueOf();
                const payment = await this.getPaymentInfo(paymentId);
                await this.afs.collection<Payment>('payments').add({
                    userId: this.userId,
                    user: user,
                    taOpening: JSON.parse(JSON.stringify(taOpening)),
                    mailSended: false,
                    status: 'Confirmed',
                    totalToPay: payment.Amount,
                    paymentDate: createdAt,
                    type: 'takeAway',
                    payMethod: payment.CardBrand,
                    paymentType: payment.PaymentMethod,
                    expirationMonth: payment.Card.ExpirationMonth,
                    expirationYear: payment.Card.ExpirationYear,
                    firstSixDigits: payment.Card.FirstSixDigits,
                    lastFourDigits: payment.Card.LastFourDigits,
                    paymentId: paymentId,
                    provider: payment.Provider,
                    menooPercent: payment.MenooPercent,
                    restoPercent: payment.RestoPercent,
                    restoAmount: payment.RestoAmount,
                    menooAmount: payment.MenooAmount,
                    surcharge: payment.Surcharge,
                    discounts: payment.Discounts.map((d) => {
                        return {
                            amount: d.Amount,
                            name: d.Name,
                            type: d.Type
                        };
                    }),
                });
                this.orderProvider.updateDiscounts(
                    taOpening.id,
                    payment.Discounts,
                    payment.Amount
                );
            } catch (e) {
                this.analyticsProvider.logEvent(
                    'err_addPayment',
                    'PAYMENT_PROVIDER'
                );
                const error: ErrorLog = {
                    error: JSON.stringify(e),
                    userId: this.user.email,
                    page: 'PaymentProvider',
                    function: 'addTA L137',
                    module: 'mobileApp',
                };
                this.logProvider.addError(error);
                this.logProvider.logErrors(error);
                this.logProvider.sendErrorViaEmail(error);
            }
        }
    }
    getPaymentItemsFirebase(paymentId) {
        let payment;
        const db = firebase.firestore();
        const collection = db.collection('payments');
        const query = collection.where('paymentId', '==', paymentId);
        return new Promise<{
            payment: Payment; entity: any
        }>((resolve, reject) => {
            return query
                .get()
                .then((snapshot) => {
                    snapshot.forEach((doc) => {
                        payment = doc.data();
                        payment.id = doc.id;
                    });
                    !payment
                        ?
                        reject() :
                        resolve({
                            payment: payment,
                            entity: payment.type == Enums.PaymentOrderType.TABLE_OPENING ?
                                payment.tableOpening :
                                payment.taOpening,
                        });
                })
                .catch((err) => {
                    this.analyticsProvider.logEvent(
                        'err_getPaymentItems',
                        'PAYMENT_PROVIDER'
                    );
                    return reject(err);
                });
        });
    }
    all() {
        return this.paymentCollection.snapshotChanges().map((actions) => {
            return actions.map((a) => {
                const data = a.payload.doc.data() as Payment;
                const id = a.payload.doc.id;
                return {
                    id,
                    ...data
                };
            });
        });
    }
    getAll() {
        return this.payments;
    }
    getPaymentByTableOpeningId(tableOpeningId) {
        for (let payment of this.payments) {
            if (payment.tableOpening && payment.tableOpening.id == tableOpeningId) {
                return payment;
            } else if (payment.taOpening && payment.taOpening.id == tableOpeningId) {
                return payment;
            }
        }
    }
    getPaymentInfo(paymentId: number) {
        return this.generalProvider.getJsonWebToken().then((token) => {
            const url = API_URL + 'api/Payments/GetPaymentInfoForEmail';
            const options = {
                params: new HttpParams().append('paymentId', paymentId + ''),
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
                    .append('Authorization', token),
            };
            return this.http.get<PaymentForEmail>(url, options).toPromise();
        });
    }
    refundByOrder(orderId) {
        return this.generalProvider.getJsonWebToken().then((token) => {
            const url = API_URL + '/api/Payments/RefundCustomer';
            const options = {
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
                    .append('Authorization', token),
            };
            const body = {
                Id: orderId
            };
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
    refundBooking(bookingRef: string) {
        return this.generalProvider.getJsonWebToken().then((token) => {
            const url = API_URL + '/api/Payments/RefundBooking';
            const options = {
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
                    .append('Authorization', token),
            };
            const body = {
                Id: bookingRef
            };
            return this.http.post<any>(url, body, options).toPromise();
        });
    }
    /**
     * Pay by coupon
     */
    async payWithCoupon(data: {
        storeId: string;
        type: PaymentOrderType;
        entity: string;
        offerCupons: OfferCupon[];
        discountAmount: number;
    }): Promise<number> {
        const token = await this.generalProvider.getJsonWebToken();
        const url = API_URL + '/api/Payments/ZeroPayment';
        const options = {
            headers: new HttpHeaders()
                .append('Content-Type', 'application/json')
                .append('Authorization', token),
        };
        const body = data;
        return this.http.post<any>(url, body, options).toPromise();
    }

    /**
     * Pay by user credit
     */
    
     async payWithCredit(data: {
        customerEmail: string,
        storeId: string;
        type: PaymentOrderType;
        entityId: string;
        amount: number;
    }): Promise<number> {
        const token = await this.generalProvider.getJsonWebToken();
        const url = API_URL + 'api/Payments/PaymentUserCredit';
        const options = {
            headers: new HttpHeaders()
                .append('Content-Type', 'application/json')
                .append('Authorization', token),
        };
        const body = data;
        return this.http.post<any>(url, body, options).toPromise();
    }
    
    async payExtraZeroOrder(
        tableFamilyId: string,
        tableOpeningId: string
    ): Promise<number> {
        const token = await this.generalProvider.getJsonWebToken();
        const url = API_URL + '/api/Payments/ExtraPayment';
        const options = {
            headers: new HttpHeaders()
                .append('Content-Type', 'application/json')
                .append('Authorization', token),
        };
        const body = {
            tableFamilyId,
            tableOpeningId
        };
        return this.http.post<any>(url, body, options).toPromise();
    }
    private getPaymentPage(store?: Store): any {
        if (store && store.paymentProvider)
            return store.paymentProvider == PAYMENT_PROVIDER.GEOPAY ?
                PayGeoPayPage :
                store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ?
                    PayMercadoPagoPage :
                    this.DEFAULT_PAYMENT_PAGE;
        return this.DEFAULT_PAYMENT_PAGE;
    }
    public getPaymentModal(
        data: {
            amount: number;
            type: PaymentOrderType;
            entityId: string;
            store: Store;
            card?: Card;
            service?: number;
            fingerPrint?: string;
            offerCupons?: OfferCupon[];
            discountCreditAmount?: number;
            discountAmount?: number;
        },
        successCallback: (paymentId: number) => void,
        failCallback: (message: string) => void
    ): Modal {
        const page = this.getPaymentPage(data.store);
        const modal = this.modalCtrl.create(page, data);
        modal.onDidDismiss((data) => {
            if (data !== undefined && data.Payment === true)
                successCallback(data.PaymentId);
            else failCallback(data.message);
        });
        return modal;
    }
    /**
     * get add card page
     * @param store 
     * @returns 
     */
    private getAddCardPage(store?: Store): any {
        if (store && store.paymentProvider)
            return store.paymentProvider == PAYMENT_PROVIDER.GEOPAY ?
                GeoPayAddCardPage :
                store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO ?
                    MercadoPagoAddCardPage :
                    this.DEFAULT_ADDCARD_PAGE;
        return this.DEFAULT_ADDCARD_PAGE;
    }
    /**
     * show credit card modal
     * @param store 
     * @returns 
     */
    public getAddCardModal(store?: Store): Modal {
        const page = this.getAddCardPage(store);
        return this.modalCtrl.create(page, {
            store: store
        });
    }
    /**
     * remove credit card
     * @param card 
     * @param store 
     * @returns 
     */
    async deleteCard(card: Card, store?: Store): Promise<Card[]> {
        const cards =
            store && store.paymentProvider == PAYMENT_PROVIDER.GEOPAY ?
                await this.geopay.deleteCard(card, store) :
                await this.mercadopago.deleteCard(card);
        this.getCards();
        return cards;
    }
    /**
     * get credit cards user
     * @param store 
     * @returns 
     */
    async getCards(store?: Store): Promise<Card[]> {
        try {
            // reset cards if store changes
            if (!this.checkIfCurrentStore(store)) {
                this.userCardsSubject.next(null);
            }
            let cards;
            if (store && store.paymentProvider == PAYMENT_PROVIDER.GEOPAY) {
                this.currentStoreId = store.id;
                this.currentProvider = PAYMENT_PROVIDER.GEOPAY;
                cards = await this.geopay.getCards(store).catch((e) => {
                    if (e.status == HTTP_RESPONSE_401) {
                        this.events.publish('user:logout');
                    };
                });
            } else {
                this.currentStoreId = null;
                this.currentProvider = PAYMENT_PROVIDER.MERCADO_PAGO;
                // get previously loaded and refresh
                this.userCardsSubject.next(this.mpCards);
                cards = await this.mercadopago.getCards().catch((e) => {
                    if (e.status == HTTP_RESPONSE_401) {
                        this.events.publish('user:logout');
                    }
                });
            }
            return this.setCards(cards, store);
        } catch (error) {
            // prevent race errors
            if (this.checkIfCurrentStore(store)) {
                this.userCardsSubject.next([]);
                if (
                    !this.mpCards &&
                    (!store || store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO)
                ) {
                    this.mpCards = [];
                }
            }
            return [];
        }
    }
    /**
     * set credit cards
     * @param cards 
     * @param store 
     * @returns 
     */
    setCards(cards: Card[], store?: Store): Card[] {
        if (!store || store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO) {
            this.mpCards = cards;
        }
        // prevent race errors
        if (this.checkIfCurrentStore(store)) {
            this.userCardsSubject.next(cards);
        }
        return this.userCardsSubject.getValue();
    }
    checkIfCurrentStore(store: Store): boolean {
        const isMP =
            (!store || store.paymentProvider == PAYMENT_PROVIDER.MERCADO_PAGO) &&
            this.currentProvider == PAYMENT_PROVIDER.MERCADO_PAGO;
        const isGeoPay =
            store &&
            store.paymentProvider == PAYMENT_PROVIDER.GEOPAY &&
            this.currentProvider == PAYMENT_PROVIDER.GEOPAY &&
            this.currentStoreId === store.id;
        return isMP || isGeoPay;
    }
    /**
     * Get Discounts order
     * @param total 
     * @param bin 
     * @param storeId 
     * @returns 
     */
    getDiscounts(total: number, bin: string, storeId: string) {
        return this.generalProvider.getJsonWebToken().then((token) => {
            const url = API_URL + '/api/Payments/Discounts';
            const options = {
                headers: new HttpHeaders().append('Authorization', token),
                params: new HttpParams()
                    .append('total', total.toString())
                    .append('bin', bin)
                    .append('storeId', storeId),
            };
            return this.http.get<Discount[]>(url, options).toPromise();
        });
    }
    /**
     * Mask credit card
     * @param card 
     * @returns 
     */
    getCardNumber(card: Card) {
        return card.FirstSixDigits + '********' + card.LastFourDigits;
    }
    /**
     * Delete the user credit card
     * @param card 
     * @param store 
     * @returns 
     */
    async deleteCardConfirm(card: Card, store: Store = null) {
        const swal = await this.swalProvider.showGeneric({
            title: `¿Seguro de eliminar la tarjeta ${this.getCardNumber(card)}?`,
            type: 'warning',
            options: {
                showCancelButton: true,
                confirmButtonText: 'eliminar tarjeta',
                cancelButtonText: 'volver',
                allowOutsideClick: false,
                allowEscapeKey: false,
            },
        });
        if (!swal.value) return false;
        this.loadingProvider.present();
        const cards = await this.deleteCard(card, store);
        return cards;
    }
    /**
     * get api messages mercado pago
     * @param codes 
     * @returns 
     */
    getApiMessages(codes: string[]) {
        return this.generalProvider.getJsonWebToken().then((token) => {
            const url = API_URL + '/api/Payments/ApiMessages';
            const options = {
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
                    .append('Authorization', token),
            };
            return this.http.post<any>(url, codes, options).toPromise();
        });
    }

}
