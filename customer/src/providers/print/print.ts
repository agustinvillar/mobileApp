import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import firebase from 'firebase';
import * as Enums from '../enums';
/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class PrintProvider {

    constructor(public afs: AngularFirestore) {
    }


    addPrintingEvent(printEvent: Enums.PrintEvents, entityId?: string, entityIdArray?: Array<string>) {
        return firebase.firestore().collection('printEvent').add({
            event: printEvent,
            entityId: entityId ? entityId : null,
            entityIdArray: entityIdArray ? entityIdArray : null,
            read: false,
        });
    }

}