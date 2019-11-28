import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ErrorLog } from '../../models/ErrorLog';
import firebase from 'firebase'


/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class LogProvider {
  private storeId: string;


  constructor(public afs: AngularFirestore) {
  }

  // get all categories
  addError(error) {
   return this.afs.collection<ErrorLog>('errorLog').add(error);
  }

  // getLastError(){
  //   let err;
  //   let error = [];
  //   const db = firebase.firestore();
  //   const collection = db.collection('errorLog');
  //   let query = collection.limit(1).orderBy('date', 'desc');
  //   return new Promise((resolve,reject) =>{
  //     query.get().then(snapshot =>{
  //       snapshot.forEach(doc =>{
  //         err = doc.data();
  //         err.id = doc.id;
  //         error.push(err);
  //       });
  //       resolve(error);
  //     });
  //   });
  // }
}
