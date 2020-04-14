import { API_URL } from "./../../constants";
import { Injectable } from "@angular/core";
import moment from "moment";
import { Events } from "ionic-angular";
import { interval } from "rxjs/observable/interval";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { JsonWebToken } from "../../../models/jwt";
import { Storage } from "@ionic/storage";

/*
  Generated class for the ChatProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class GeneralProvider {
  private dontShowServerDate = false;
  private serverTime: string;

  constructor(
    private http: HttpClient,
    public events: Events,
    private storage: Storage
  ) {
    this.getServerTime().then(time => {
      this.serverTime = time;
      interval(1000 * 60).subscribe(x => {
        this.getServerTime().then(time => {
          this.serverTime = time;
        });
      });
    });
  }

  getCalculatedTime() {
    return moment(this.serverTime, "YYYY-MM-DD HH:mm:ss");
  }

  getServerTime() {
    const options = {
      headers: new HttpHeaders().append("Content-Type", "application/json")
    };
    if (this.dontShowServerDate) {
      return new Promise<any>(resolve => {
        resolve(moment());
      });
    } else {
      const url = API_URL + "api/Utils/Date";
      return this.http.get(url, options).toPromise();
    }
  }

  getJsonWebToken() {
    return new Promise<string>((resolve, reject) => {
      this.storage.ready().then(() => {
        this.storage.get("token").then(token => {
          if (!token) reject(this.events.publish("LogoutDotNet"));

          const jwt = JSON.parse(token) as JsonWebToken;
          if (!jwt) reject(this.events.publish("LogoutDotNet"));

          let isExpired = true;
          if (jwt && jwt.Expires)
            isExpired = moment(jwt.DateExpires).diff(moment(), "seconds") <= 10;

          if (isExpired) {
            const url = API_URL + "api/Login/RefreshToken";
            const body = {
              RefreshToken: jwt.RefreshToken,
              AccessToken: jwt.AccessToken
            };
            const options = {
              headers: new HttpHeaders({ "Content-Type": "application/json" })
            };
            this.http.post<JsonWebToken>(url, body, options).subscribe(
              response => {
                this.storage.set("token", JSON.stringify(response));
                return resolve(response.AccessToken);
              },
              error => {
                reject(this.events.publish("LogoutDotNet"));
              }
            );
          } else {
            return resolve(jwt.AccessToken);
          }
        });
      });
    });
  }

  getServerIncremental(): Promise<any> {
    return this.getJsonWebToken().then(token => {
      const options = {
        headers: new HttpHeaders()
          .append("Content-Type", "application/json")
          .append("Authorization", token)
      };
      const url = API_URL + "api/Utils/Incremental";
      const body = {};
      return this.http.post(url, body, options).toPromise();
    });
  }

  resetPassword(email, password) {
    const url = API_URL + "api/Login/ResetPasswordFirebaseUser";
    const options = {
      headers: new HttpHeaders().append("Content-Type", "application/json")
    };
    const body = { Email: email, NewPassword: password };
    return this.http.post(url, body, options).toPromise();
  }

  resetNewPassword(currentpassword, newpassword) {
    return this.getJsonWebToken().then(token => {
      const url = API_URL + "api/Login/ChangePassword";
      const options = {
        headers: new HttpHeaders().append("Content-Type", "application/json").append('Authorization', token)
      };
      const body = { CurrentPassword: currentpassword, NewPassword: newpassword };
      return this.http.post(url, body, options).toPromise();
    });
  }


  getCards(userId){
    const url = "http://geopaytest.geocom.com.uy:8099/geoswitchService/schemas";

    const options = {
      headers: new HttpHeaders().append("Content-Type", "application/json").append('dateTime', moment().format('YYYY-MM-DD HH:mm:ss'))
      .append( 'netId', 'EJEMPLO') .append( 'netDescription', 'EJEMPLO').append( 'auditNumber', '180406145553372'),
       params: new HttpParams().append("clientIdType","CI_UniqueId").append('clientId','46947147_20170616100700')
    };
    return this.http.get(url,options).toPromise();
  }
}
