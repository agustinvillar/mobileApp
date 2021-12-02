import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import firebase from 'firebase/app';
import 'firebase/firestore';
import * as Enums from '../enums';

@Injectable()
export class PrintProvider {

    constructor(public afs: AngularFirestore) {
    }

    addPrintingEvent(
        printEvent: Enums.PrintEvents,
        entityId?: string, 
        entityIdArray?: Array<string>,
        tableOpId?: string,
        read: boolean = false) {
        return firebase.firestore().collection('printEvent').add({
            event: printEvent,
            entityId: entityId ? entityId : null,
            entityIdArray: entityIdArray ? entityIdArray : null,
            tableOpId: tableOpId ? tableOpId : null,
            read: read,
        });
    }
}