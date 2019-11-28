import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LogProvider } from '../log/log';
import { UserProvider } from '../user/user';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../../app/app.module';
import { PaymentReference } from '../../models/paymentReference';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;
  private currentUser: User;

  constructor(public afs: AngularFirestore, public http: HttpClient,public logProvider:LogProvider, private generalProvider: GeneralProvider) { }

  init(userId) {
    this.userId = userId;
    this.paymentCollection = this.afs.collection<Payment>('payments',
      ref => ref.where('userId', '==', this.userId).orderBy('paymentDate', 'desc'));
  }
  destroy() {
    this.userId = "";
    this.paymentCollection = null;
  }
  getCurrentUser(){
    return this.currentUser;
  }


  add(user: User, tableOpening: TableOpening, rut: string, debt: number) {
    let tot = tableOpening.totalToPay;
    if (debt) {
      tot = debt;
    }
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(tableOpening));
      this.afs.collection<Payment>('payments').add({
        userId: this.userId,
        user: user,
        tableOpening: topening,
        mailSended: false,
        status: "Confirmed",
        totalToPay: tot,
        payMethod: tableOpening.payMethod,
        paymentDate: createdAt,
        rut: rut,
        type: "tableOpening"
      })
        .catch((err) => {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:err,
              date: time,
              userId:this.userId,
              page:"PaymentProvider",
              function:"add L58",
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
        });
    });
  }

  addBookingDebt(user: User, debt: number, bookingId: string, payMethod) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      this.afs.collection<Payment>('payments').add({
        userId: this.userId,
        user: user,
        bookingId: bookingId,
        mailSended: false,
        status: "Confirmed",
        totalToPay: debt,
        payMethod: payMethod,
        paymentDate: createdAt,
        type: "bookingDebt"
      })
        .catch((err) => {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:err,
              date: time,
              userId:this.userId,
              page:"PaymentProvider",
              function:"addBookingDebt L105",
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
        });
    });
  }

  addTA(user: User, taOpening: TakeAwayOpening) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(taOpening));
      this.afs.collection<Payment>('payments').add({
        userId: this.userId,
        user: user,
        taOpening: topening,
        mailSended: false,
        status: "Confirmed",
        totalToPay: taOpening.totalToPay,
        payMethod: taOpening.payMethod,
        paymentDate: createdAt,
        type: "takeAway"
      })
        .catch((err) => {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:err,
              date: time,
              userId:this.userId,
              page:"PaymentProvider",
              function:"addTA L153",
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
        });
    });
  }

  all() {
    return this.paymentCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Payment;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  saveCard(cardToken, email, userId) {
    return new Promise((resolve, reject) => {
      const body = { CardToken: cardToken, UserId: userId, Email: email };
      const url = API_URL + 'api/Payments/SaveCard';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      this.http.post(url, body, options).subscribe(response => {
        return resolve(response);
      }, error => {
        if (error.status === 200) {
          return resolve();
        }
        return reject(error);
      })
    });
  }

  getCards(email) {
    return new Promise((resolve, reject) => {
      const url = API_URL + 'api/Payments/GetCards';
      this.http.get(url, { params: { email: email } }).subscribe(cards => {
        return resolve(cards);
      }, error => {
        return reject(error);
      });
    });
  }

  deleteCard(cardId, email) {
    return new Promise((resolve, reject) => {
      const url = API_URL + 'api/Payments/DeleteCard';
      this.http.delete(url, { params: { cardId: cardId, email: email } }).subscribe(response => {
        return resolve();
      }, error => {
        if (error.status == 200)
          return resolve();
        return reject(error);
      });
    });
  }
  updateFirebaseIdPayment(firebaseId, paymentId) {
    return new Promise((resolve, reject) => {
      const url = API_URL + 'api/Payments/SetFirebaseId';
      const body = {
        FirebaseId: firebaseId,
        PaymentId: paymentId
      };
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      this.http.put(url, body, options).subscribe(response => {
        return resolve();
      }, error => {
        if (error.status == 200)
          return resolve();
        return reject(error);
      });
    });
  }

  createPaymentReference() {
    return new Promise<string>((resolve, reject) => {
      const paymentReference: PaymentReference = { status: 'IN_PROCESS', paymentId: 0 };
      this.afs.collection('paymentsReference').add(paymentReference).then((docRef) => {
        return resolve(docRef.id);
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId:this.userId,
            page:"PaymentProvider",
            function:"createPaymentReference L261",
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
        return reject(error);
      });
    });
  }

  payWithCash(email, amount, storeId, tipo) {
    const url = API_URL + 'api/Payments/Cash';
    const body = {
      Email: email,
      Amount: amount,
      StoreId: storeId,
      Tipo: tipo,
      IsCreditCard: false
    };
    const options = {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
    return this.http.post(url, body, options).toPromise();
  }
}
