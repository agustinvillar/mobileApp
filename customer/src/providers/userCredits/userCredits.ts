import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../constants';
import { UserProvider } from '../user/user';
import { Credits } from '../../models/credits';

@Injectable()
export class UserCreditsProvider {
    constructor(
        public http: HttpClient,
        public generalProvider: GeneralProvider,
        public user: UserProvider
    ) { }
    /**
     * Get credit user detail
     * @returns 
     */
    async getUserCredits(): Promise<Credits> {
        return this.generalProvider.getJsonWebToken().then(token => {
            const url = API_URL + 'api/UserCredit/History?email=' + this.user.getEmail();
             const options = {
                headers: new HttpHeaders().append('Authorization', token)
            };
            return this.http.get<Credits>(url, options).toPromise()
        });
    }
    /**
     * Get total available
     * @returns 
     */
    async getTotal() {
        const credits = await this.getUserCredits();
        if (credits) {
            if (credits.TotalCredit <= 0) {
                return 0;
            }
            return credits.TotalCredit || 0
        }
        return 0;
    }
    /**
     * Get credit user detail
     * @returns 
     */
    async getDetail() {
        const credits = await this.getUserCredits();
        if (credits) {
            return credits.Detail || []
        }
        return [];
    }
}