import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../constants';
import * as Enums from '../enums';

/**
 * Define endpoint
 */
 const ENDPOINT = `${API_URL}api/print/send`;

@Injectable()
export class PrintProvider {

    constructor(
        public http: HttpClient,
        public generalProvider: GeneralProvider,
    ) { }

    /**
     * Send impression event
     * @param Event 
     * @param EntityId 
     * @param EntityIdArray 
     */
    async addPrintingEvent(
        Event: Enums.PrintEvents,
        EntityId?: string,
        EntityIdArray?: Array<string>) {
        this.generalProvider.getJsonWebToken().then(token => {
            this.http.post(ENDPOINT, {
                Event,
                EntityId,
                EntityIdArray
            }, {
                headers: new HttpHeaders().append('Content-Type', 'application/json')
                .append('Authorization', token)
            }).toPromise().then(() => {
                return true;
            }).catch(() => {
                return false;
            });
        });
    }

}
