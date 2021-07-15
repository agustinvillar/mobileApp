
import { API_URL } from '../constants'
import { GeneralProvider } from '../API/general/general'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { orderType, StoreIntegration } from '../enums'
import { Store } from '../../models/store';
import { AnalyticsProvider } from '../analytics/analytics';

@Injectable()
export class DeliSoftProvider {

    constructor(private afs: AngularFirestore, public http: HttpClient, public generalProvider: GeneralProvider,
        private analyticsProvider: AnalyticsProvider) {

    }

    async sendOrderToDeliSoft1(data: {
        orderId: string,
        type: orderType,
        storeId: string,
    }) {
        try {
            const token = await this.generalProvider.getJsonWebToken();
            const url = API_URL + 'api/Delisoft1/Order/Send';
            const body = {
                orderId: data.orderId,
                typeOrder: data.type,
                storeId: data.storeId,
            };
            const options = {
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
                    .append('Authorization', token)
            };
            return this.http.post<any>(url, body, options).toPromise();

        } catch (e) {
            this.analyticsProvider.logButtonClicked('err_sendOrderDelisoft', 'DELISOFT_PROVIDER');
        }
    }

    isDeliSoft1(store: Store): boolean {
        return Boolean(store.softIntegrated && store.softName == StoreIntegration.DELISOFT_1);
    }

}
