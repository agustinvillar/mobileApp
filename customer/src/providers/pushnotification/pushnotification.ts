import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Push } from '../../models/push';
import { HUAWEI_URL_SEND_PUSH } from '../constants'
import { HUAWEI_URL_GET_TOKEN } from '../constants'

/*
  Generated class for the PushnotificationProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class PushnotificationProvider {

  constructor(public http: HttpClient, public afs: AngularFirestore) {
  }
}
