import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ErrorLog } from '../../models/ErrorLog';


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
}
