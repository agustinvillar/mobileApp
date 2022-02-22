
import { API_URL } from '../constants'
import { GeneralProvider } from '../API/general/general'
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { LogEvents, StoreIntegration } from '../enums'
import { Store } from '../../models/store';
import { AnalyticsProvider } from '../analytics/analytics';

@Injectable()
export class IcgSoftProvider {

    constructor(
        public afs: AngularFirestore, 
        public http: HttpClient, 
        public generalProvider: GeneralProvider,
        private analyticsProvider: AnalyticsProvider
    ) {}
    
    /**
     * Send order data to ISG system (API)
     * @param data 
     * @returns 
     */
    async sendOrderToIcg(data: {
        OrderId: any,
        Status: any,
        StoreAuxId: any,
        cardType: any,
        orderNumber: any
    }) {
        try {
            console.log(data)
            const token = await this.generalProvider.getJsonWebToken();
            const url = API_URL + 'api/Integrations/OrdersICG';
            const body = {
                OrderId: data.OrderId,
                Status: data.Status,
                StoreAuxId: data.StoreAuxId,
                cardType: data.cardType,
                orderNumber: data.orderNumber
            };
            const options = {
                headers: new HttpHeaders()
                    .append('Content-Type', 'application/json')
                    .append('Authorization', token)
            };
            return this.http.post<any>(url, body, options).toPromise();

        } catch (e) {
            this.analyticsProvider.logEvent(LogEvents.ERROR_SEND_DELISOFT);
        }
    }
    /**
     * Validate if the restaurant has active ICG software
     * @param store 
     * @returns 
     */ 
    isIcgSoft(store: Store): boolean {
        return Boolean(store.softIntegrated && store.softName == StoreIntegration.ICG);
    }

}
