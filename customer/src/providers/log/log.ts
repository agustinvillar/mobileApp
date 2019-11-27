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
    this.afs.collection<ErrorLog>('errorLog').add(error);
  }

  getErrors(){
    let error;
    let errors = [];
    const db =  firebase.firestore();
    const collection = db.collection('errorLog');
    return new Promise((resolve, reject) =>{
      collection.get().then(snapshot =>{
        snapshot.forEach(doc =>{
          error = doc.data();
          error.id = doc.id;
          errors.push(error);
        });
        resolve(errors);
      });
    });
  }
}
