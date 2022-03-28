import { Injectable } from '@angular/core';
import { Diagnostic } from 'ionic-native';
import { Platform } from 'ionic-angular';
import moment from 'moment';
import { Store } from '../../models/store';
import { INTERVAL_MINUTES, ZERO_HOURS, TWENTY_FOUR, TWENTY_THREE_FORTY_FIVE, RESIZED_IMG_FOLDER, ALPHA_NUMERIC_ALPHABET, KOMMUNICATE_APP_ID, BUILD_TYPE, KOMMUNICATE_API_KEY, EXCLUDE_IMG, EMPTY, TIME_ZONE } from './../../providers/constants';
import { ERROR_NO_TAKEAWAY_HOURS_FOR_TODAY } from '../errors';
import firebase from 'firebase/app';
import 'firebase/firestore';
import 'firebase/auth';
import 'firebase/storage';
import { firebaseConfig } from './../constants';
import { AngularFirestore } from 'angularfire2/firestore';
import { LoadingProvider } from '../loading/loading';
import { User } from '../../models/user';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { storeIsOpen } from '../../models/storeIsOpen';
declare var kommunicate: any;

@Injectable()
export class CommonCodeProvider {
    readonly STORAGE_URL = 'https://firebasestorage.googleapis.com/v0/b/' + firebaseConfig.storageBucket + '/o/';
    hoursInAday = 24;
    sundayArrayPosition = 0
    saturdayArrayPosition = 6;
    zeroMoment = this.buildDateFromMoment(moment().tz(TIME_ZONE), ZERO_HOURS);
    midnightMoment = this.buildDateFromMoment(moment().tz(TIME_ZONE), TWENTY_FOUR);
    quarterToMidnight = this.buildDateFromMoment(moment().tz(TIME_ZONE), TWENTY_THREE_FORTY_FIVE);
    buttonClicked: boolean = false;
    showTutorial: boolean = true;
    constructor(
        public loadingProvider: LoadingProvider, public afs: AngularFirestore, public platform: Platform,
        public http: HttpClient,
    ) { }
    capitalize(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }
    checkIfTodayIsClosedDayCalendar(store, time) {
        let now = moment(time, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE);
        if (store.closedDays && store.closedDays.length != 0) {
            for (let mom of store.closedDays) {
                if (now.format("YYYY-MM-DD") == moment(mom.day).tz(TIME_ZONE).format("YYYY-MM-DD")) {
                    return false;
                }
            }
        }
        return true;
    }
    async storeIsOpen(store, time) {
        return new Promise<storeIsOpen>((resolve) => {
            const date = moment(time, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE);
            const day = date.day();
            if (
                !store.availability ||
                (store.daysSchedule && store.daysSchedule[day] && !store.daysSchedule[day].open)
            ) {
                return resolve({
                    text: 'Cerrado hoy',
                    status: false
                });
            }
            const checkDate = this.checkCalendar(store, date);
            if (!checkDate.status) {
                return resolve(checkDate);
            }
            if (!store.daysSchedule || !store.daysSchedule[day]) {
                return resolve({
                    text: 'Sin horarios',
                    status: false
                });
            }
            const shift = this.checkShift(store, date, false);
            return resolve({
                text: this.buildTimeText(shift),
                closes: shift.currentCloses,
                status: shift.currentOpen != null
            });
        });
    }
    checkTaTime(time, store: Store, orderHour) {
        const todayFormatted = moment(time).tz(TIME_ZONE).format('YYYY-MM-DD');
        const takeAwayHour = moment(todayFormatted + " " + orderHour, "YYYY-MM-DD HH:mm").tz(TIME_ZONE);
        const shift = this.checkShift(store, takeAwayHour, true);
        let message = ERROR_NO_TAKEAWAY_HOURS_FOR_TODAY;
        let result = false;
        let shiftWithMargins;
        if (shift.currentOpen) {
            shiftWithMargins = this.getTaShiftResult(todayFormatted, shift.currentCloses, store, takeAwayHour.format('YYYY-MM-DD HH:mm:ss'));
            if (this.evaluateShiftMargins(shiftWithMargins)) {
                result = true;
            } else {
                result = moment(shiftWithMargins.nowPlusLimit, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE) < takeAwayHour && moment(shiftWithMargins.storeCloseWithCloseMargin, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE) > takeAwayHour;
            }
        } else if (shift.open > moment().tz(TIME_ZONE)) {
            shiftWithMargins = this.getTaShiftResult(todayFormatted, shift.closes, store, shift.open);
            message = "Solo puedes programar take away entre las " + moment(shiftWithMargins.nowPlusLimit, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).add(1, "m").format('HH:mm') + " y las " + moment(shiftWithMargins.storeCloseWithCloseMargin, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).subtract(1, "m").format('HH:mm');
            if (shift.secondOpen) {
                let secondShiftWithMargins = this.getTaShiftResult(todayFormatted, shift.secondCloses, store, shift.secondOpen);
                message += " o entre las " + moment(secondShiftWithMargins.nowPlusLimit, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).add(1, "m").format('HH:mm') + " y las " + moment(secondShiftWithMargins.storeCloseWithCloseMargin, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).subtract(1, "m").format('HH:mm');
            }
        } else if (shift.secondOpen > moment().tz(TIME_ZONE)) {
            let secondShiftWithMargins = this.getTaShiftResult(todayFormatted, shift.secondCloses, store, shift.secondOpen);
            message += " o entre las " + moment(secondShiftWithMargins.nowPlusLimit, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).add(1, "m").format('HH:mm') + " y las " + moment(secondShiftWithMargins.storeCloseWithCloseMargin, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).subtract(1, "m").format('HH:mm');
        } else {
            message = ERROR_NO_TAKEAWAY_HOURS_FOR_TODAY;
        }
        return {
            result: result,
            message: message
        };
    }
    evaluateShiftMargins(shiftWithMargins) {
        return moment(moment(shiftWithMargins.nowPlusLimit, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE)).isBefore(shiftWithMargins.storeCloseWithCloseMargin)
    }
    getTaShiftResult(todayFormatted, closes, store, time) {
        if (moment(closes._i).format('HH:mm') == ZERO_HOURS) {
            closes = moment(todayFormatted + " " + TWENTY_FOUR);
        }
        let storeCloseWithCloseMargin = this.substractIfMargin(closes, store.takeAwayBeforeClose);
        const date_close = todayFormatted + " " + TWENTY_FOUR;
        if (moment(date_close).tz(TIME_ZONE).isBefore(closes._i)) {
            storeCloseWithCloseMargin = moment(date_close).tz(TIME_ZONE).subtract(Number(store.takeAwayBeforeClose), 'm');
        } else {
            let differenceFromMidnightToClosing = storeCloseWithCloseMargin.tz(TIME_ZONE).diff(this.midnightMoment, 'm');
            if (differenceFromMidnightToClosing > 0) {
                let differenceFromMidnightToMargin = differenceFromMidnightToClosing - Number(store.takeAwayBeforeClose);
                if (differenceFromMidnightToMargin > 0) {
                    storeCloseWithCloseMargin = moment(closes).tz(TIME_ZONE);
                } else {
                    storeCloseWithCloseMargin = moment(date_close).tz(TIME_ZONE).subtract(Number(store.takeAwayBeforeClose), 'm');;
                }
            }
        }
        if (!storeCloseWithCloseMargin.isValid()) {
            storeCloseWithCloseMargin = moment(date_close).tz(TIME_ZONE).subtract(Number(store.takeAwayBeforeClose), 'm');
        }
        return {
            nowPlusLimit: time,
            storeCloseWithCloseMargin: storeCloseWithCloseMargin.format('YYYY-MM-DD HH:mm')
        }
    }
    substractIfMargin = (date, margin) => moment(date._i, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).subtract(Number(margin), 'm');

    checkCalendar(store, date) {
        if (store.closedDaysCalendar) {
            let isDayInClosedDays = store.closedDaysCalendar.find(time => {
                return moment(time).tz(TIME_ZONE).format('YYYY-MM-DD') == date.format('YYYY-MM-DD');
            });
            if (isDayInClosedDays) return {
                text: 'Cerrado por el día',
                status: false
            };
        }
        return {
            text: '',
            status: true
        };
    }
    concatIntervalArray(array1, array2, amountOfIntervals, today) {
        let i = 0;
        while (i < array2.length && i <= amountOfIntervals &&
            (i == 0 || (moment(today + " " + array2[i].hour, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).diff(moment(today + " " + array2[i - 1].hour, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE), 'm')) == INTERVAL_MINUTES)) {
            array1.push(array2[i]);
            i++;
        }
        return array1;
    }
    concatArray(array1, array2) {
        for (let item of array2) {
            array1.push(JSON.parse(JSON.stringify(item)));
        }
        return array1;
    }
    cloneArray(array1) {
        let array2 = [];
        array1.forEach(i => {
            array2.push(JSON.parse(JSON.stringify(i)));
        })
        return array2;
    }
    cloneObject(obj) {
        return JSON.parse(JSON.stringify(obj));
    }
    distance(lat1, lon1, lat2, lon2) {
        let p = 0.017453292519943295; // Math.PI / 180
        let c = Math.cos;
        let a = 0.5 - c((lat2 - lat1) * p) / 2 +
            c(lat1 * p) * c(lat2 * p) *
            (1 - c((lon2 - lon1) * p)) / 2;
        return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
    }
    /**
     * get kilometros by lat and long
     * @param lat1 
     * @param lon1 
     * @param lat2 
     * @param lon2 
     * @returns 
     */
    getKilometros(lat1, lon1, lat2, lon2) {
        var R = 6378.137; //Radio de la tierra en km
        var dLat = this.rad(lat2 - lat1);
        var dLong = this.rad(lon2 - lon1);
        var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(this.rad(lat1)) * Math.cos(this.rad(lat2)) * Math.sin(dLong / 2) * Math.sin(dLong / 2);
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        var d = R * c;
        return d.toFixed(3); //Retorna tres decimales
    }
    /**
     * caculate radio
     * @param x 
     * @returns 
     */
    rad(x) {
        return x * Math.PI / 180;
    }
    financial(x) {
        return Number.parseFloat(x).toFixed(2);
    }
    getTomorrow(num) {
        if (num == this.saturdayArrayPosition) {
            return this.sundayArrayPosition;
        }
        return num + 1;
    }
    getYesterday(num) {
        if (num == this.sundayArrayPosition) {
            return this.saturdayArrayPosition;
        }
        return num - 1;
    }
    checkIfIneedToAddOneDay(open, closes) {
        return open > closes;
    }
    setInterval(callback, delay) {
        var dateNow = Date.now,
            requestAnimation = window.requestAnimationFrame,
            start = dateNow(),
            stop,
            intervalFunc = function () {
                dateNow() - start < delay || (start += delay, callback());
                stop || requestAnimation(intervalFunc)
            }
        requestAnimation(intervalFunc);
        return {
            clear: function () {
                stop = 1
            }
        }
    }
    setTimeOut(callback, delay) {
        var dateNow = Date.now,
            requestAnimation = window.requestAnimationFrame,
            start = dateNow(),
            stop,
            timeoutFunc = function () {
                dateNow() - start < delay ? stop || requestAnimation(timeoutFunc) : callback()
            };
        requestAnimation(timeoutFunc);
        return {
            clear: function () {
                stop = 1
            }
        }
    }
    //Moment management
    //moment builders
    buildDate(yearMonthDay, hour) {
        return moment(yearMonthDay + " " + hour, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE);
    }
    buildDateFromMoment(yearMonthDay, hour) {
        return moment(yearMonthDay.format('YYYY-MM-DD') + " " + hour, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE);
    }
    buildDateFormatted(yearMonthDay, hour) {
        return moment(yearMonthDay + " " + hour, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).format('YYYY-MM-DD HH:mm');
    }
    buildDateFormattedFromMoment(yearMonthDay, hour) {
        return moment(yearMonthDay.format('YYYY-MM-DD') + " " + hour, 'YYYY-MM-DD HH:mm').tz(TIME_ZONE).format('YYYY-MM-DD HH:mm');
    }
    //moment formatters 
    formatDateYYYYMMDD(date) {
        return moment(date).tz(TIME_ZONE).format('YYYY-MM-DD HH:mm');
    }
    formatDateYYYYMMDDHHmm(date) {
        return moment(date).tz(TIME_ZONE).format('YYYY-MM-DD HH:mm');
    }
    formatDateHmm(date) {
        return moment(date).tz(TIME_ZONE).format('HH:mm');
    }
    resetDate(date) {
        return moment(date.format('YYYY-MM-DD HH:mm')).tz(TIME_ZONE);
    }
    addDayIfNeccesary(date1, date2) {
        if (date2.format('HH:mm') < date1.format('HH:mm')) {
            return date2.add(1, 'days');
        }
        return date2;
    }
    buildTimeText(shift: {
        open,
        closes,
        secondOpen,
        secondCloses
    }) {
        let text = '24 Horas';
        if (shift.open != this.zeroMoment && shift.closes != this.midnightMoment) {
            text = `${this.formatDateHmm(shift.open)} a ${this.formatDateHmm(shift.closes)}`;
            if (shift.secondOpen) {
                text += ` y de ${this.formatDateHmm(shift.secondOpen)} a ${this.formatDateHmm(shift.secondCloses)}`;
            }
        }
        return text;
    }
    evaluateIfPreviousDay(store, now) {
        let yesterday = store.daysSchedule[this.getYesterday(now.day())];
        let yesterDayCloses;
        let yesterDayTime = moment(now).tz(TIME_ZONE).subtract(1, 'day')
        if (yesterday && yesterday.open && !yesterday.open24Hours) {
            if (yesterday.secondCloses)
                yesterDayCloses = this.addDayIfNeccesary(this.buildDateFromMoment(yesterDayTime, yesterday.secondOpen), this.buildDateFromMoment(yesterDayTime, yesterday.secondCloses));
            else
                yesterDayCloses = this.addDayIfNeccesary(this.buildDateFromMoment(yesterDayTime, yesterday.firstOpen), this.buildDateFromMoment(yesterDayTime, yesterday.firstCloses));
            if (now.isBefore(yesterDayCloses)) {
                return yesterday;
            }
        }
        return null;
    }
    checkShift(store: Store, now, ta) {
        let daySchedule = store.daysSchedule[now.day()];
        let tomorrow = store.daysSchedule[this.getTomorrow(now.day())];
        let buildDate = now;
        let secondOpen;
        let secondCloses;
        let auxCloses;
        if (daySchedule.open) {
            if (daySchedule.open24Hours) {
                auxCloses = this.midnightMoment;
                if (tomorrow.open) {
                    if (tomorrow.open24Hours) {
                        auxCloses = moment(this.midnightMoment).tz(TIME_ZONE).add(1, 'day');
                    } else if (tomorrow.firstOpen == ZERO_HOURS) {
                        auxCloses = this.buildDateFromMoment(moment(now).tz(TIME_ZONE).add(1, 'day'), tomorrow.firstCloses);
                    }
                }
                return {
                    open: this.zeroMoment,
                    closes: auxCloses,
                    secondOpen: null,
                    secondCloses: null,
                    currentOpen: moment().tz(TIME_ZONE).subtract(12, 'hours'),
                    currentCloses: moment().tz(TIME_ZONE).add(12, 'hours')
                }
            }
            let useYesterday = this.evaluateIfPreviousDay(store, now);
            if (useYesterday) {
                tomorrow = daySchedule;
                daySchedule = useYesterday;
                buildDate = moment(now).tz(TIME_ZONE).subtract(1, 'day')
            }
            let open = this.buildDateFromMoment(buildDate, daySchedule.firstOpen);
            let closes = this.addDayIfNeccesary(open, this.buildDateFromMoment(buildDate, daySchedule.firstCloses));
            if (daySchedule.secondShift) {
                secondOpen = this.buildDateFromMoment(buildDate, daySchedule.secondOpen);
                secondCloses = this.addDayIfNeccesary(secondOpen, this.buildDateFromMoment(buildDate, daySchedule.secondCloses));
                if (!ta) {
                    secondCloses = this.checkIfContinuesTomorrow(secondCloses, tomorrow, buildDate);
                }
                if (now < secondCloses && secondOpen < now) {
                    return {
                        open: open,
                        closes: closes,
                        secondOpen: secondOpen,
                        secondCloses: secondCloses,
                        currentOpen: secondOpen,
                        currentCloses: store.openTableMargin ? moment(secondCloses).tz(TIME_ZONE).subtract(store.openTableMargin, 'm') : secondCloses
                    }
                }
                if (now < closes && now > open) {
                    return {
                        open: open,
                        closes: closes,
                        secondOpen: secondOpen,
                        secondCloses: secondCloses,
                        currentOpen: open,
                        currentCloses: store.openTableMargin ? moment(closes).tz(TIME_ZONE).subtract(store.openTableMargin, 'm') : closes
                    }
                } else {
                    return {
                        open: open,
                        closes: closes,
                        secondOpen: secondOpen,
                        secondCloses: secondCloses,
                        currentOpen: null,
                        currentCloses: null
                    }
                }
            }
            if (!ta) {
                closes = this.checkIfContinuesTomorrow(closes, tomorrow, now);
            }
            if (now < closes && now > open) {
                return {
                    open: open,
                    closes: closes,
                    secondOpen: null,
                    secondCloses: null,
                    currentOpen: open,
                    currentCloses: store.openTableMargin ? moment(closes).tz(TIME_ZONE).subtract(store.openTableMargin, 'm') : closes
                }
            } else {
                return {
                    open: open,
                    closes: closes,
                    secondOpen: null,
                    secondCloses: null,
                    currentOpen: null,
                    currentCloses: null
                }
            }
        } else {
            return {
                open: null,
                closes: null,
                secondOpen: null,
                secondCloses: null,
                currentOpen: null,
                currentCloses: null
            }
        }
    }
    checkIfContinuesTomorrow(closes, tomorrow, now) {
        if (this.formatDateYYYYMMDDHHmm(closes) == this.formatDateYYYYMMDDHHmm(this.quarterToMidnight) && tomorrow.open) {
            if (tomorrow.open24Hours) {
                closes = this.buildDateFromMoment(moment(now).tz(TIME_ZONE).add(1, 'day'), TWENTY_FOUR);
            } else if (this.buildDateFromMoment(now, tomorrow.firstOpen) == this.zeroMoment) {
                closes = this.buildDateFromMoment(moment(now).tz(TIME_ZONE).add(1, 'day'), tomorrow.firstCloses);
            }
        }
        return closes
    }
    clickButtonCall(callback) {
        if (!this.buttonClicked) {
            this.buttonClicked = true;
            callback();
        }
    }
    buttonClickedFalse() {
        this.buttonClicked = false;
    }
    showGuestTutorial() {
        return this.showTutorial;
    }
    guestTutorialShown() {
        this.showTutorial = false;
    }
    getRandomItems(arr: Array<any>, n: number) {
        let len = arr.length;
        n = n > len ? len : n;
        let result = new Array(n);
        let taken = new Array(len);
        while (n--) {
            let x = Math.floor(Math.random() * len);
            result[n] = arr[x in taken ? taken[x] : x];
            taken[x] = --len in taken ? taken[len] : len;
        }
        return result;
    }
    roundNumberTwoDecimals(num: any): number {
        return Number(num.toFixed(2)) || 0;
    }
    getFirstWord(text) {
        return text && text.indexOf(' ') !== -1 ? text.substr(0, text.indexOf(' ')) : text;
    }
    async getResizedImg(imgUrl, size) {
        try {
            if (imgUrl.startsWith("data:") || !firebase.auth().currentUser) {
                return imgUrl;
            }
            let imageRef = imgUrl.split('?')[0]; //remove parameters
            imageRef = decodeURIComponent(imageRef).replace(this.STORAGE_URL, '');
            const fileSize = size + 'x' + size;
            const directory = imageRef.substring(0, imageRef.lastIndexOf('/'));
            const ext = '.' + imageRef.split('.').pop();
            let filename = imageRef.split("/").pop().replace(ext, '');
            if (!EMPTY.test(filename) && !EXCLUDE_IMG.includes(filename)) {
                const resizedImageUrl = directory + '/' + RESIZED_IMG_FOLDER + '/' + filename + '_' + fileSize + ext;
                let storageRef = firebase.storage().ref(resizedImageUrl);
                return await storageRef.getDownloadURL();
            } else {
                return Promise.resolve(imgUrl);
            }
        } catch (e) {
            return Promise.resolve(imgUrl);
        }
    }
    returnCode(length, stack) {
        let code: any = this.randomString(length, ALPHA_NUMERIC_ALPHABET);
        return new Promise((resolve, reject) => {
            return this.saveNewAlphaNumericCode(code).then(res => {
                resolve(code);
            }, err => {
                if (stack > 10) {
                    length++;
                }
                if (stack > 20) {
                    reject();
                } else {
                    resolve(this.returnCode(length, stack + 1));
                }
            });
        });
    }
    saveNewAlphaNumericCode(code) {
        const documentReference = this.afs.doc('settings/' + 'alphaNumericCodes');
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            // returning the transaction function
            return t.get(documentReference.ref)
                .then(doc => {
                    const data: any = doc.data();
                    if (this.checkIfCodeExists(code, data.codes)) {
                        data.codes.push(code);
                        return t.update(documentReference.ref, {
                            codes: data.codes
                        });
                    } else {
                        throw 'exists';
                    }
                });
        });
    }
    randomString(length, chars) {
        var result = '';
        for (var i = length; i > 0; --i) result += chars[Math.floor(Math.random() * chars.length)];
        return result;
    }
    checkIfCodeExists(code, codes) {
        for (let co of codes) {
            if (co.trim(" ") == code.trim(" ")) return false;
        }
        return true;
    }
    updateKommunicateUserInfo(user: User) {
        const url = "https://services.kommunicate.io/rest/ws/user/update";
        const options = {
            headers: new HttpHeaders()
                .append("Api-Key", KOMMUNICATE_API_KEY)
                .append("Of-User-Id", user.id)
                .append("Content-Type", "application/json")
        };
        const body = {
            "metadata": {
                "Phone": user.phone ? user.phone : "",
                "FirebaseId": user.id ? user.id : "",
                "CurrentCity": user.currentCity ? user.currentCity : "",
                "CurrentDepartment": user.currentDepartment ? user.currentDepartment : "",
                "PhoneManufacturer": user.currentManufacturer ? user.currentManufacturer : "",
                "PhoneModel": user.currentModel ? user.currentModel : "",
            }
        }
        return this.http.post(url, body, options).toPromise();
    }
    /**
     * Go live service kommunicate
     * @param user 
     */
    goToLiveService(user: User) {
        if (user) {
            if (this.platform.is('android')) {
                if (!user.id || !user.email) {
                    this.initConversation();
                } else {
                    const type = BUILD_TYPE === 'TESTING' ? 0 : 1
                    const kmUser = {
                        'applicationId': KOMMUNICATE_APP_ID,
                        'userId': user.id ? user.id : '',
                        'email': user.email ? user.email : '',
                        'phone': user.phone ? user.phone : '',
                        'displayName': user.name ? user.name : "cliente",
                        'authenticationTypeId': 1,
                        'deviceApnsType': type
                    }
                    const conversationObject = {
                        appId: KOMMUNICATE_APP_ID,
                        kmUser: JSON.stringify(kmUser),
                        isUnique: true,
                        withPreChat: true,
                    };
                    kommunicate.login(kmUser, () => {
                        kommunicate.isLoggedIn(() => {
                            kommunicate.conversationBuilder(
                                conversationObject, () => this.updateKommunicateUserInfo(user)
                            );
                        });
                    });
                }
            } else {
                this.initConversation();
            }
        } else {
            this.initConversation();
        }
    }
    initConversation() {
        const conversationObject = {
            appId: KOMMUNICATE_APP_ID,
            isUnique: true,
            withPreChat: true,
        };
        kommunicate.conversationBuilder(conversationObject);
    }
    getTableNumberToShow(table) {
        if (table.tableNumberToShow) return table.tableNumberToShow;
        else if (table.numberToShow) return table.numberToShow;
        else if (table.tableNumber) return table.tableNumber;
        else return table.tableNumberId;
    }
    numExists(val) {
        return val != undefined && val != null;
    }
    validateNum(num) {
        if (num) {
            let regexResult = new RegExp(/[0-9]/).test(num)
            if (!regexResult) {
                throw 'err';
            } else {
                num = Number(num);
            }
        }
        return true;
    }
    isValidPercentage(value: number) {
        return value && value > 0 && value < 100;
    }
    async isLocationAuthorized() {
        return (this.platform.is('cordova') && (this.platform.is('android') || this.platform.is('ios'))) ?
            await Diagnostic.isLocationAuthorized() :
            false;
    }
    isBrowser() {
        return this.platform.is('core') || this.platform.is('mobileweb');
    }
}