import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import { NewsMessage } from '../../models/news';

/*
  Generated class for the NewsProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class NewsProvider {

  constructor(public http: HttpClient, private afs: AngularFirestore) {
  }

  getNewsByUser(userId){
    return this.afs.collection<NewsMessage>('NewsMessages', ref=> ref.where('userId', '==', userId).where('sended', '==', false).limit(1))
    .snapshotChanges().map(actions =>{
      return actions.map(a =>{
        const data = a.payload.doc.data() as NewsMessage;
        const id = a.payload.doc.id;
        return { id, ...data };
      })
    })
  }

  updateSended(menews){
    return this.afs.collection<NewsMessage>('NewsMessages', ref=> ref.where('userId', '==', menews.userId)).ref.doc(menews.id).update({
      sended: true
    })
  }

  deleteNewForUser(menews){
    return this.afs.collection<NewsMessage>('NewsMessages', ref=> ref.where('userId', '==', menews.userId)).ref.doc(menews.id).delete();
  }
}
