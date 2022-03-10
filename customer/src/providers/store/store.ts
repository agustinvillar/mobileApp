import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { GeneralPromotion, Store } from "../../models/store";
import firebase from 'firebase/app';
import 'firebase/firestore';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { GeneralProvider } from '../API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import moment from 'moment';
import { Geolocation } from '@ionic-native/geolocation';
import { DaySchedule } from '../../models/daySchedule';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Interval } from '../../models/interval';
import { ZERO_HOURS, INTERVAL_MINUTES, UNDEFINED_PHOTO } from './../../providers/constants';
import { TWENTY_THREE_FORTY_FIVE } from './../../providers/constants';
import { TWENTY_FOUR } from './../../providers/constants';
import { ERROR_STORE_NOT_EXISTS } from '../errors';
import { OfferCuponProvider } from '../offerCupon/offerCupon';
import { OfferCupon } from '../../models/offerCupon';
import { PreLoadedMenu } from '../../models/preLoadedMenu';
import { RestoMenu } from '../../models/restoMenu';
import { CategoryPromotions } from '../../models/categoryPromotions';
import { NEW_STORE_LABEL_DAYS } from './../../providers/constants';
import { ViewTypes } from '../user/user';
import { Item } from '../../models/item';

@Injectable()
export class StoreProvider {
    public storeInUse: any;
    public currentStore: Store;
    public stores: Array<Store>;
    public firstLoad: boolean = true;
    public storesSubject: BehaviorSubject<Array<Store>> = new BehaviorSubject<Array<Store>>([]);
    public allStores: Array<Store>;
    private storesSubscription: Subscription;
    constructor(
        public afs: AngularFirestore,
        public commonCodeProvider: CommonCodeProvider,
        public generalProvider: GeneralProvider,
        public settingsProvider: SettingsProvider,
        public geolocation: Geolocation,
        public offerCuponProvider: OfferCuponProvider
    ) {
        this.storesSubject = new BehaviorSubject<Array<Store>>([]);
        this.storesSubscription = this.getStores().subscribe((stores: Store[]) => {
            this.stores = stores;
            this.storesSubject.next(this.stores);
        });
    }
    calculateDistance(userLat, userLong) {
        if (this.stores && userLat && userLong) {
            this.stores.forEach(store => {
                this.setStoreDistance(store, userLat, userLong);
            });
        }
    }
    getCashConfirmation(storeId, tableFamilyId) {
        return new Promise((resolve, reject) => {
            let cf;
            const collection = firebase.firestore().collection('cashConfirmations/' + storeId + '/cashConfirmations/').where('pending', '==', true).where('tableOpeningFamilyId', '==', tableFamilyId);
            collection.get().then((snapshot) => {
                snapshot.forEach((c) => {
                    cf = c.data();
                    cf.id = c.id;
                    resolve(cf);
                });
            });
        })
    }
    getStoreById(id) {
        let store;
        const db = firebase.firestore();
        const collection = db.doc('stores/' + id);
        return new Promise((resolve, reject) => {
            collection.get().then(doc => {
                if (doc && doc.exists) {
                    store = doc.data();
                    store.id = doc.id;
                    resolve(store);
                } else {
                    reject(ERROR_STORE_NOT_EXISTS);
                }
            });
        });
    }
    setStoresMemory(stores) {
        this.allStores = stores;
    }
    getStores() {
        return this.afs.collection<Store>('stores').snapshotChanges().map(actions => {
            return actions.map(a => {
                const data = a.payload.doc.data() as Store;
                data.isLoaded = false;
                const id = a.payload.doc.id;
                return {
                    id,
                    ...data
                };
            });
        });
    }

    async getAllStores() {
        return firebase.firestore().collection('stores').get()
            .then(querySnapshot => {
                return querySnapshot.docs.map(doc => {
                    const data = doc.data() as Store;
                    data.isLoaded = false;
                    const id = doc.id;
                    return {
                        id,
                        ...data
                    };
                });
            });
    }
    filterStores(stores) {
        this.stores = stores.filter(s => !s.isBlocked && !s.isEditing && s.inProduction && s.daysSchedule && s.daysSchedule.length >= 7);
    }
    findTableInStoreById(id: Number, store) {
        for (let table of store.tables) {
            if (table.numberId == id) {
                return table;
            }
        }
        return null;
    }
    getStoresFromMemory() {
        return this.stores;
    }
    setCurrentStore(store: Store) {
        this.currentStore = store;
    }
    getFreeTables(store: Store) {
        let tables = [];
        for (let i = 0; i < store.tables.length; i++) {
            if (!store.tables[i].isBusy) {
                tables.push(store.tables[i].numberId);
            }
        }
        return tables;
    }
    getFreeTablesComplete(store: Store) {
        let tables = [];
        for (let i = 0; i < store.tables.length; i++) {
            if (!store.tables[i].isBusy) {
                tables.push(store.tables[i]);
            }
        }
        return tables;
    }
    getStoreByTakeAwayQR(qrCode) {
        return this.stores.find(st => {
            return qrCode == st.takeAwayCode;
        })
    }
    getAllRestoMenus() {
        let menu;
        let menus = [];
        const db = firebase.firestore();
        const collection = db.collection('restoMenu');
        return new Promise((resolve, reject) => {
            collection.get().then(snapshot => {
                if (snapshot.empty) {
                    reject();
                } else {
                    snapshot.forEach(doc => {
                        let data = doc.data();
                        if (data.restoMenu) {
                            menu = data.restoMenu;
                            menu.storeId = doc.id;
                            menus.push(menu);
                        }
                    });
                    resolve(menus);
                }
            });
        });
    }
    listenToPreLoadedMenus() {
        return this.afs.collection<RestoMenu>('restoMenu')
            .snapshotChanges().map(actions => {
                return actions.map(a => {
                    const data = a.payload.doc.data() as any;
                    const id = a.payload.doc.id;
                    return {
                        id,
                        ...data
                    };
                });
            });
    }
    listenToRestoMenus() {
        return this.afs.collection<PreLoadedMenu>('preLoadedMenus')
            .snapshotChanges().map(actions => {
                return actions.map(a => {
                    const data = a.payload.doc.data() as any;
                    const id = a.payload.doc.id;
                    return {
                        id,
                        ...data
                    };
                });
            });
    }
    getAllPreLoadedMenusOnce() {
        let menu;
        let menus = [];
        const db = firebase.firestore();
        const collection = db.collection('preLoadedMenus');
        return new Promise((resolve, reject) => {
            collection.get().then(snapshot => {
                if (snapshot.empty) {
                    reject();
                } else {
                    snapshot.forEach(doc => {
                        let data = doc.data();
                        if (data.menu) {
                            menu = doc.data().menu;
                            menu.storeId = doc.id;
                            this.commonCodeProvider.concatArray(menus, menu);
                        }
                    });
                    resolve(menus);
                }
            });
        });
    }
    getRestoMenusOnce(storeId) {
        let menus;
        const db = firebase.firestore();
        const doc = db.collection('restoMenu').doc(storeId);
        return new Promise<RestoMenu>((resolve, reject) => {
            doc.get().then(doc => {
                if (doc.data()) {
                    menus = doc.data().restoMenu;
                    resolve(menus);
                } else {
                    resolve(null);
                }
            });
        });
    }
    getPreLoadedMenusOnce(storeId) {
        let menus;
        const db = firebase.firestore();
        const doc = db.collection('preLoadedMenus').doc(storeId);
        return new Promise((resolve, reject) => {
            doc.get().then(doc => {
                if (doc.data()) {
                    menus = doc.data();
                    resolve(menus);
                } else {
                    resolve(null);
                }
            });
        });
    }
    hasActiveValidGifts(store: Store) {
        if (!store.giftedProducts || store.giftedProducts.length == 0) return false;
        let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD')
        for (let gift of store.giftedProducts) {
            if (gift.active && gift.validUntil >= now) return gift;
        }
        return false;
    }
    setStoreAvailability(storeId: string, available: boolean) {
        return this.afs.doc('stores/' + storeId).update({
            'hasAvailability': available
        });
    }
    setStoreAvailabilityFromTable(store: Store) {
        let hasAvailability = false;
        for (let i = 0; i < store.tables.length; i++) {
            if (!store.tables[i].isBusy) {
                hasAvailability = true;
            }
        }
        return this.afs.doc('stores/' + store.id).update({
            'hasAvailability': hasAvailability
        });
    }
    get(id: string) {
        return this.afs.doc<Store>('stores/' + id).valueChanges();
    }
    getStore(id: string) {
        this.afs.collection("stores")
            .doc(id)
            .ref
            .get().then((x) => this.storeInUse = x.data());
    }
    getStoresByMarketQR(code) {
        return this.stores.filter(store => {
            return store.market ? store.market.marketCode == code : false;
        })
    }
    getStoreInUse() {
        return this.storeInUse;
    }
    findStoreById(stoId) {
        return this.stores ? this.stores.find(sto => {
            return sto.id == stoId;
        }) : null;
    }
    getStoreAsync(id: string) {
        let store;
        const db = firebase.firestore();
        const doc = db.collection('stores').doc(id);
        return new Promise((resolve, reject) => {
            doc.get().then(doc => {
                store = doc.data();
                store.id = doc.id;
                resolve(store);
            });
        });
    }
    setStoreDistance(store, userLat, userLong) {
        //calculate distance from user
        let distanceCalulated = this.commonCodeProvider.distance(userLat, userLong, store.lat, store.long);
        store.distanceFromUser = Number(this.commonCodeProvider.financial(distanceCalulated));
    }
    update(store: Store) {
        return this.afs.doc('stores/' + store.id).update(store);
    }
    updateReviewRating(store: Store) {
        return this.afs.doc('stores/' + store.id).update({
            storeFeedbacks: store.storeFeedbacks,
            feedbackCount: store.feedbackCount,
            rating: store.rating
        });
    }
    updateTableNotification(store: Store, tableNum: number) {
        const documentReference = this.afs.doc<Store>('stores/' + store.id);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            return t.get(documentReference.ref)
                .then(doc => {
                    let store = doc.data();
                    store.tables[tableNum - 1].notification = true;
                    return this.generalProvider.getServerIncremental().then(time => {
                        t.update(documentReference.ref, {
                            updatedAt: time,
                            tables: store.tables,
                        });
                    });
                });
        }).then(res => { },
            err => {
                throw err;
            });
    }
    updateRating(store: Store) {
        return this.afs.doc('stores/' + store.id).update({
            rating: store.rating,
            price: store.price,
            storeFeedbacks: store.storeFeedbacks,
            feedbackCount: store.feedbackCount,
        });
    }
    //NEW BOOKING MODULE 
    getIntervalsOnce(storeId) {
        let interval;
        const db = firebase.firestore();
        const doc = db.collection('intervals').doc(storeId);
        return new Promise((resolve, reject) => {
            doc.get().then(doc => {
                interval = doc.data().intervals;
                resolve(interval);
            });
        });
    }
    createBookingTransaction(date, guestQuantity, store) {
        const documentReference = this.afs.doc<Interval>('intervals/' + store.id);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            return t.get(documentReference.ref)
                .then(doc => {
                    let intervalsArray = doc.data().intervals;
                    let dateOnly = moment(date).format('YYYY-MM-DD');
                    let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
                    let hourStart = moment(date).format('HH:mm');
                    let dayOFweek = moment(date).day();
                    let dateEnd = moment(date).add(store.stay, 'minutes');
                    let hourEnd = dateEnd.format('HH:mm');
                    let dayTomorrow = this.commonCodeProvider.getTomorrow(dayOFweek);
                    let interval = intervalsArray[dayOFweek]
                    let intervalTom = intervalsArray[dayTomorrow];
                    let intervalToCheck;
                    let res2;
                    let amountOfIntervals = store.stay / INTERVAL_MINUTES;
                    if (interval) {
                        interval = this.commonCodeProvider.cloneArray(interval.day);
                        intervalToCheck = this.commonCodeProvider.cloneArray(intervalsArray[dayOFweek].day);
                    } else {
                        throw "booked";
                    }
                    if (intervalTom) {
                        intervalTom = this.commonCodeProvider.cloneArray(intervalTom.day);
                        intervalToCheck = this.commonCodeProvider.concatIntervalArray(intervalToCheck, intervalTom, amountOfIntervals, dateOnly);
                    }
                    if (this.checkIfItFits(intervalToCheck, dateOnly, date, dateEnd, store, guestQuantity, dayOFweek, amountOfIntervals)) {
                        if (this.commonCodeProvider.checkIfIneedToAddOneDay(hourStart, hourEnd)) {
                            if (intervalTom && interval[interval.length - 1].hour == TWENTY_THREE_FORTY_FIVE && intervalTom[0].hour == ZERO_HOURS) {
                                res2 = this.searchInIntervals(intervalTom, tomorroDateOnly, ZERO_HOURS, hourEnd, store, guestQuantity, dayOFweek)
                                hourEnd = TWENTY_FOUR;
                            } else {
                                throw "booked";
                            }
                        }
                        if (interval) {
                            let res = this.searchInIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity, dayOFweek);
                            if (res) {
                                intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res));
                                if (res2) {
                                    intervalsArray[dayTomorrow].day = JSON.parse(JSON.stringify(res2));
                                }
                                t.update(documentReference.ref, {
                                    intervals: intervalsArray,
                                });
                            } else {
                                throw "booked";
                            }
                        } else {
                            throw "booked";
                        }
                    } else {
                        throw "booked";
                    }
                });
        })
    }
    cancelBookingTransaction(date, guestQuantity, store) {
        const documentReference = this.afs.doc<Interval>('intervals/' + store.id);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            return t.get(documentReference.ref)
                .then(doc => {
                    let intervalsArray = doc.data().intervals;
                    let dateOnly = date.format('YYYY-MM-DD');
                    let tomorroDateOnly = moment(date).add(1, 'day').format('YYYY-MM-DD');
                    let hourStart = date.format('HH:mm');
                    let dayOFweek = date.day();
                    let dateEnd = moment(date).add(store.stay, 'minutes');
                    let hourEnd = dateEnd.format('HH:mm');
                    let dayTomorrow = this.commonCodeProvider.getTomorrow(dayOFweek);
                    let interval = intervalsArray[dayOFweek]
                    let intervalTom = intervalsArray[dayTomorrow];
                    let res2;
                    if (interval) {
                        interval = interval.day
                    } else {
                        return;
                    }
                    if (intervalTom) {
                        intervalTom = intervalTom.day;
                    }
                    if (this.commonCodeProvider.checkIfIneedToAddOneDay(hourStart, hourEnd)) {
                        if (intervalTom && interval[interval.length - 1].hour == TWENTY_THREE_FORTY_FIVE && intervalTom[0].hour == ZERO_HOURS) {
                            res2 = this.getCancelIntervals(intervalTom, tomorroDateOnly, ZERO_HOURS, hourEnd, store, guestQuantity)
                            hourEnd = TWENTY_FOUR;
                        }
                    }
                    if (interval) {
                        let res = this.getCancelIntervals(interval, dateOnly, hourStart, hourEnd, store, guestQuantity);
                        intervalsArray[dayOFweek].day = JSON.parse(JSON.stringify(res));
                        if (res2) {
                            intervalsArray[dayTomorrow].day = JSON.parse(JSON.stringify(res2));
                        }
                        t.update(documentReference.ref, {
                            intervals: intervalsArray,
                        });
                    }
                });
        })
    }
    searchInIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty, pos) {
        let startInterval;
        //makes sure the algorithm found the time
        startInterval = false;
        let length = intervalsArray.length;
        let storeBookingGuestQty;
        if (store.daysSchedule[pos].bookingGuestQty) {
            storeBookingGuestQty = Number(store.daysSchedule[pos].bookingGuestQty);
        } else {
            storeBookingGuestQty = Number(store.bookingGuestQty);
        }
        for (let i = 0; i < length; i++) {
            if ((intervalsArray[i].hour >= hourStart && intervalsArray[i].hour < hourEnd && hourEnd > hourStart) || (intervalsArray[i].hour >= hourStart && hourEnd < hourStart)) {
                startInterval = true;
                if (intervalsArray[i].dateBooks && intervalsArray[i].dateBooks.length > 0) {
                    if (!this.checkDatesOfDateBooks(storeBookingGuestQty, intervalsArray[i].dateBooks, dateToCheck, qty)) {
                        return false;
                    }
                } else {
                    intervalsArray[i].dateBooks = [];
                    if (storeBookingGuestQty - qty >= 0) {
                        intervalsArray[i].dateBooks.push({
                            date: dateToCheck,
                            qty: storeBookingGuestQty - qty
                        })
                    } else {
                        return false;
                    }
                }
                //if the for loop continues but already checked all my hours and found them, return array
            } else if (startInterval && intervalsArray[i].hour >= hourEnd && hourEnd > hourStart) {
                return intervalsArray;
            }
        }
        //if the algorithm found the time once and the loop ended without toruble, it returns the arrray
        if (startInterval) {
            return intervalsArray;
        } else {
            return false;
        }
    }
    getCancelIntervals(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty) {
        for (let int of intervalsArray) {
            if (int.hour >= hourStart && int.hour < hourEnd) {
                if (int.dateBooks && int.dateBooks.length > 0) {
                    this.addToDateBooks(int.dateBooks, dateToCheck, store, qty);
                } else {
                    int.dateBooks = [];
                }
            } else if (int.hour >= hourEnd) {
                return intervalsArray;
            }
        }
        return intervalsArray;
    }
    checkIfItFits(intervalsArray, dateToCheck, hourStart, hourEnd, store, qty, pos, amountOfIntervals) {
        let timesLooped = 0;
        let length = intervalsArray.length;
        let momentChecking;
        let momentCheckingNextInInterval;
        let momentCheckingNextInSequence;
        for (let i = 0; i < length; i++) {
            momentChecking = moment(dateToCheck + " " + intervalsArray[i].hour);
            if (momentChecking >= hourStart || timesLooped > 0) {
                if (intervalsArray[i + 1]) {
                    momentCheckingNextInSequence = moment(dateToCheck + " " + intervalsArray[i].hour).add(INTERVAL_MINUTES, 'minutes');
                    momentCheckingNextInInterval = moment(dateToCheck + " " + intervalsArray[i + 1].hour);
                    if (momentCheckingNextInInterval < momentChecking) {
                        momentCheckingNextInInterval.add(1, 'days');
                    }
                    momentCheckingNextInInterval = momentCheckingNextInInterval.format('YYYY-MM-DD HH:mm');
                    momentCheckingNextInSequence = momentCheckingNextInSequence.format('YYYY-MM-DD HH:mm');
                    if (momentCheckingNextInInterval == momentCheckingNextInSequence) {
                        if (!this.checkDatesOfDateBooksNoAdd(intervalsArray[i].dateBooks, dateToCheck, qty)) {
                            return false;
                        }
                    } else {
                        return false;
                    }
                    timesLooped++;
                    if (timesLooped > 0 && timesLooped >= amountOfIntervals) {
                        return true;
                    }
                } else if (timesLooped > 0 && timesLooped < amountOfIntervals) {
                    return false;
                }
            }
        }
        //if the algorithm found the time once and the loop ended without toruble, it returns the arrray
        return timesLooped >= amountOfIntervals;
    }
    addToDateBooks(date, dateToCheck, store, qty) {
        for (let i = 0; i < date.length; i++) {
            if (date[i].date == dateToCheck) {
                date[i].qty = date[i].qty + Number(qty);
                return true;
            }
        }
        date.push({
            date: dateToCheck,
            qty: Number(store.daysSchedule[moment(dateToCheck).day()].bookingGuestQty)
        })
        return true;
    }
    checkDatesOfDateBooks(storeBookingGuestQty, date, dateToCheck, qty) {
        for (let i = 0; i < date.length; i++) {
            if (date[i].date == dateToCheck) {
                date[i].qty = date[i].qty - qty;
                return date[i].qty >= 0;
            } else if (date[i].date > dateToCheck) {
                date.splice(i, 0, {
                    date: dateToCheck,
                    qty: Number(storeBookingGuestQty) - qty
                })
                return true;
            }
        }
        date.push({
            date: dateToCheck,
            qty: Number(storeBookingGuestQty) - qty
        })
        return true;
    }
    checkDatesOfDateBooksNoAdd(date, dateToCheck, qty) {
        for (let i = 0; i < date.length; i++) {
            if (date[i].date == dateToCheck) {
                return (date[i].qty - qty) >= 0;
            } else if (date[i].date > dateToCheck) {
                return true;
            }
        }
        return true;
    }
    getCurrentShift(day: DaySchedule) {
        let now = moment(moment(), 'YYYY-MM-DD');
        let nowFormat = now.format('YYYY-MM-DD');
        let nowFormatWithHour = now.format('YYYY-MM-DD HH:mm');
        let storeOpen;
        let storeCloses;
        let openFormatted;
        let closesFormatted;
        let zeroHourFormatted;
        if (day.open24Hours) {
            storeOpen = moment(nowFormat + ZERO_HOURS, 'YYYY-MM-DD HH:mm').add(-2, 'hours');
            openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
            storeCloses = now.add(1, 'day');
            closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
            return {
                open: openFormatted,
                closes: closesFormatted
            }
        } else if (day.secondShift) {
            storeOpen = moment(nowFormat + " " + day.secondOpen, 'YYYY-MM-DD HH:mm').add(-2, 'hours');
            storeCloses = moment(nowFormat + " " + day.secondCloses, 'YYYY-MM-DD HH:mm');
            if (this.commonCodeProvider.checkIfIneedToAddOneDay(day.secondOpen, day.secondCloses)) {
                storeCloses.add(1, 'day');
            }
            openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
            closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
            if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
                return {
                    open: openFormatted,
                    closes: closesFormatted
                }
            }
        }
        storeOpen = moment(nowFormat + " " + day.firstOpen, 'YYYY-MM-DD HH:mm').add(-2, 'hours');
        storeCloses = moment(nowFormat + " " + day.firstCloses, 'YYYY-MM-DD HH:mm');
        zeroHourFormatted = moment(nowFormat + " " + ZERO_HOURS, 'YYYY-MM-DD HH:mm').format('YYYY-MM-DD HH:mm');
        if (this.commonCodeProvider.checkIfIneedToAddOneDay(day.firstCloses, day.firstCloses)) {
            storeCloses.add(1, 'day');
        }
        openFormatted = storeOpen.format('YYYY-MM-DD HH:mm');
        closesFormatted = storeCloses.format('YYYY-MM-DD HH:mm');
        if (nowFormatWithHour > openFormatted && nowFormatWithHour < closesFormatted) {
            return {
                open: openFormatted,
                closes: closesFormatted
            }
        } else if (nowFormatWithHour > zeroHourFormatted && nowFormatWithHour < closesFormatted) {
            return {
                open: zeroHourFormatted,
                closes: closesFormatted
            }
        }
        return {
            open: now.format('YYYY-MM-DD HH:mm'),
            closes: now.add(1, 'day').format('YYYY-MM-DD HH:mm')
        }
    }
    evaluateAndPush(day, closedDaysArray, num) {
        if (day.length == 0) {
            num++;
            if (num == 7) num = 0;
            closedDaysArray.push(num);
        }
    }
    getActiveCoupon(store: Store) {
        return new Promise((resolve, reject) => {
            this.offerCuponProvider.getStoreCoupons(store).then((coupons: OfferCupon[]) => {
                if (coupons.length) {
                    for (const coupon of coupons) {
                        if (this.offerCuponProvider.isActive(coupon) && coupon.genericCoupon) resolve(coupon);
                    }
                }
                return resolve(null);
            });
        });
    }
    hasPromo(promo: CategoryPromotions | GeneralPromotion, nav: number): boolean {
        return this.isPromoTA(promo, nav) || this.isPromoTable(promo, nav) || this.isPromoMarket(promo, nav);
    }
    isPromoTA(promo: CategoryPromotions | GeneralPromotion, nav: number): boolean {
        return Boolean(promo.takeAway && nav == 2);
    }
    isPromoTable(promo: CategoryPromotions | GeneralPromotion, nav: number): boolean {
        return Boolean(promo.table && (nav == 0 || nav == 1));
    }
    isPromoMarket(promo: CategoryPromotions | GeneralPromotion, nav: number): boolean {
        return Boolean(promo.market && nav == 3);
    }
    ionViewDidLeave() {
        this.storesSubscription.unsubscribe();
    }
    /**
     * Validate if the restaurant has an active coupon/discount
     * @param store 
     * @returns 
     */
    checkIsPromo(store: Store) {
        if ((store.highestDiscount && store.highestDiscount.discountPercent > 0) ||
            ((store.activeCoupon && store.activeCoupon.showApp) || store.activePromotion)) {
            return true;
        }
        return false;
    }
    /**
     * Validate if the restaurant has more than one discount available
     * @param store 
     * @returns 
     */
    checkTwoDiscounts(store: Store) {
        if ((store.highestDiscount && store.highestDiscount.discountPercent > 0) &&
            ((store.activeCoupon && store.activeCoupon.showApp) || store.activePromotion)) {
            return true;
        }
        return false;
    }
    /**
     * Check if the menu is active
     * @param storeMenu 
     * @param viewType 
     * @returns 
     */
    hasActiveMenu(storeMenu: RestoMenu, viewType) {
        if (!storeMenu.restoMenuType) return false;
        const type = storeMenu.restoMenuType;
        if (type.menuGlobalRef) return true;
        else if (viewType === ViewTypes.TAKE_AWAY && type.menuTakeAwayRef) return true;
        else if (viewType !== ViewTypes.TAKE_AWAY && type.menuTableOpeningRef) return true;
        return false;
    }
    /**
     * Get restaurants with active promotions
     * @param filteredStore 
     * @param viewType 
     * @param navigation 
     * @returns 
     */
    async getStoresPromos(filteredStore, viewType, navigation, itemList) {
        let promos: Store[] = [];
        let allMenus: RestoMenu[] = [];
        let allPreloadedMenus: PreLoadedMenu[] = [];
        this.getAllRestoMenus().then((res: RestoMenu[]) => {
            if (res && res.length > 0) allMenus = res;
        })
        this.getAllPreLoadedMenusOnce().then((res: PreLoadedMenu[]) => {
            allPreloadedMenus = res;
        })
        let storeMenu: RestoMenu;
        let storePreloadedMenu: PreLoadedMenu;
        if (filteredStore) {
            for (let i = 0; i < filteredStore.length; i++) {
                let storePushed = false;
                const store: Store = filteredStore[i];
                store.activePromotion = null;
                storeMenu = allMenus.find(am => {
                    return am.storeId == store.id
                });
                if (storeMenu && this.hasActiveMenu(storeMenu, viewType)) {
                    if (storeMenu.restoMenuType.menuGlobalRef) {
                        storePreloadedMenu = allPreloadedMenus.find(ap => {
                            return ap.id == storeMenu.restoMenuType.menuGlobalRef.id
                        });
                    } else if (storeMenu.restoMenuType.menuTableOpeningRef) {
                        storePreloadedMenu = allPreloadedMenus.find(ap => {
                            return ap.id == storeMenu.restoMenuType.menuTableOpeningRef.id
                        })
                    } else if (storeMenu.restoMenuType.menuTakeAwayRef) {
                        storePreloadedMenu = allPreloadedMenus.find(ap => {
                            return ap.id == storeMenu.restoMenuType.menuTakeAwayRef.id
                        })
                    }
                    if (storePreloadedMenu) {
                        if (store.generalPromotion && store.generalPromotion.activated && this.hasPromo(store.generalPromotion, navigation)) {
                            promos.push(store);
                            store.activePromotion = store.generalPromotion;
                            continue;
                        }
                        let categories = [];
                        for (let l = 0; l < storePreloadedMenu.categories.length; l++) {
                            const cats = storePreloadedMenu.categories[l];
                            if (cats.promotions && cats.promotions.storeId == store.id) {
                                categories.push(cats);
                            }
                            for (let z = 0; z < cats.items.length; z++) {
                                const item = cats.items[z];
                                let itemFound = itemList.find(i => i.id == item.id);

                                if (itemFound && itemFound.promotions && itemFound.promotions.activated && itemFound.isActive) {
                                    storePushed = true;
                                    promos.push(store);
                                    store.activePromotion = itemFound.promotions;
                                    break;

                                }
                            }
                            if (storePushed) break;
                        }
                        if (categories && !storePushed) {
                            for (let n = 0; n < categories.length; n++) {
                                const cat = categories[n];
                                if (cat.promotions && cat.promotions.activated && this.hasPromo(cat.promotions, navigation)) {
                                    storePushed = true;
                                    promos.push(store);
                                    store.activePromotion = cat.promotions;
                                    break;
                                }
                            }
                        }
                    }
                } else {
                    if (store.generalPromotion && store.generalPromotion.activated && this.hasPromo(store.generalPromotion, navigation)) {
                        promos.push(store);
                        store.activePromotion = store.generalPromotion;
                        continue;
                    }
                    let items: any;
                    items = itemList.filter(i => {
                        return i.storeId == store.id
                    });
                    if (!storePushed) {
                        for (let i = 0; i < items.length; i++) {
                            const item = items[i];
                            if (item.promotions && item.promotions.activated && item.isActive && this.hasPromo(item.promotions, navigation)) {
                                storePushed = true;
                                promos.push(store);
                                store.activePromotion = item.promotions;
                                break;
                            }
                        }
                    }
                    for (let i = 0; i < store.categoryStore.length; i++) {
                        const category = store.categoryStore[i];
                        if (category.promotions && category.promotions.activated && category.isActive && this.hasPromo(category.promotions, navigation)) {
                            storePushed = true;
                            promos.push(store);
                            store.activePromotion = category.promotions;
                            break;
                        }
                    }
                }
                if (storePushed) continue;
                // search for active coupons
                if (this.offerCuponProvider.hasActiveCoupons(store)) {
                    promos.push(store);
                    continue;
                }
                if ((navigation == 0 || navigation == 1) && this.hasActiveValidGifts(store)) {
                    promos.push(store);
                    continue;
                }
            }
        }
        return promos;
    }
    isNewStore(store: Store) {
        const now = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD");
        const newStoreDate = moment(store.inProductionAt || store.createdAt, 'YYYY-MM-DD');
        return NEW_STORE_LABEL_DAYS > moment.duration(moment(now, 'YYYY-MM-DD').diff(newStoreDate)).asDays();
    }
    getIfOpen(store) {
        let time = this.generalProvider.getCalculatedTime();
        return this.commonCodeProvider.storeIsOpen(store, time).status != false;
    }
    loadValuesForStore(store) {
        store.costPerPersonSign = this.sign(store.costPerPerson)
        //check photo
        if (store.photo == undefined) {
            store.photo = UNDEFINED_PHOTO;
        }
    }
    sign(precio: number) {
        precio = precio ? precio : 0;
        var sign: string;
        if (precio <= 350) {
            sign = "$";
        } else if (precio <= 500) {
            sign = "$$";
        } else if (precio <= 750) {
            sign = "$$$";
        } else if (precio <= 1200) {
            sign = "$$$$";
        } else {
            sign = "$$$$$";
        }
        return sign;
    }

    setDiscounts(store: Store) {
        let highestDiscount = {
            acquirers: [],
            discountPercent: 0,
            issuer: "",
            number: "",
        };
        if (store.cardDiscounts) {
            for (let n = 0; n < store.cardDiscounts.length; n++) {
                const cd = store.cardDiscounts[n];
                highestDiscount.issuer = cd.issuer;
                highestDiscount.discountPercent = cd.discountPercent;
                if (!highestDiscount.acquirers.find(hd => {
                    return hd == cd.acquirer
                })) {
                    highestDiscount.acquirers.push(cd.acquirer);
                }
                highestDiscount.number = cd.number;
            }
            store.highestDiscount = highestDiscount;
        }
        return store;
    }
    setBankDiscounts(stores: Store[]) {
        for (let i = 0; i < stores.length; i++) {
            const store = stores[i];
            let highestDiscount = {
                acquirers: [],
                discountPercent: 0,
                issuer: "",
                number: "",
            };
            if (store.cardDiscounts) {
                for (let n = 0; n < store.cardDiscounts.length; n++) {
                    const cd = store.cardDiscounts[n];
                    if (Number(cd.discountPercent) >= Number(highestDiscount.discountPercent)) {
                        highestDiscount.issuer = cd.issuer;
                        highestDiscount.discountPercent = cd.discountPercent;
                        if (!highestDiscount.acquirers.find(hd => {
                            return hd == cd.acquirer
                        })) {
                            highestDiscount.acquirers.push(cd.acquirer);
                        }
                        highestDiscount.number = cd.number;
                    }
                }
            }
            store.highestDiscount = highestDiscount;
        }
        return stores;
    }

    async setLocationStores(stores: Store[]) {
        let userLocation = await this.geolocation.getCurrentPosition();
        if (userLocation) {
            stores.forEach(store => {
                let distanceCalulated = this.commonCodeProvider.distance(userLocation.coords.latitude, userLocation.coords.longitude, store.lat, store.long);
                store.distanceFromUser = Number(this.commonCodeProvider.financial(distanceCalulated));
            });
        }
        return stores;
    }

    async getStoreItems(): Promise<Item[]> {
        let item: Item;
        let items: Item[] = [];
        const db = firebase.firestore();
        const collection = db.collection('items').where('isActive', '==', true);
        return new Promise((resolve) => {
            collection.get().then(snapshot => {
                snapshot.forEach(doc => {
                    item = doc.data() as Item;
                    item.id = doc.id;
                    items.push(item);
                });
                resolve(items);
            });
        });
    }
}