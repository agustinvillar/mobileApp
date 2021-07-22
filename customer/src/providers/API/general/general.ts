import { API_URL, KOMMUNICATE_APP_ID } from "./../../constants";
import { Injectable } from "@angular/core";
import moment from "moment";
import { Events } from "ionic-angular";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { JsonWebToken } from "../../../models/jwt";
import { Storage } from "@ionic/storage";
import { CommonCodeProvider } from "../../commonCode/commonCode";
import { BehaviorSubject } from "rxjs";

const UPDATE_TIME_INTERVAL_SEC = 30;
@Injectable()
export class GeneralProvider {  
  private dontShowServerDate = false;
  public serverTime: string;
  public serverTimeSubject: BehaviorSubject<string> = new BehaviorSubject<string>('');

  constructor(
    public http: HttpClient,
    public events: Events,
    private storage: Storage,
    private commonProvider: CommonCodeProvider
  ) {
    this.initServerTimeInterval();
  }

  async initServerTimeInterval() {
    this.serverTime = await this.getServerTime();
    this.serverTimeSubject.next(this.serverTime)

    this.commonProvider.setInterval(async () => {
      this.serverTime = moment(this.serverTime)
        .add(UPDATE_TIME_INTERVAL_SEC, 'seconds')
        .format("YYYY-MM-DD HH:mm:ss");
      this.serverTimeSubject.next(this.serverTime)
    }, UPDATE_TIME_INTERVAL_SEC * 1000);
  }

  getCalculatedTime() {
    return this.serverTime ? 
      moment(this.serverTime, "YYYY-MM-DD HH:mm:ss") : 
      null;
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

  getServerMoment(dateFormat = "DD-MM-YYYY HH:mm") {
    const now = moment(this.serverTime, 'YYYY-MM-DD HH:mm');
    return moment(now.format(), moment.ISO_8601).format(dateFormat);
  }

  getJsonWebToken(proccedence?) {
    if(!proccedence) proccedence = 'not specified';
    return new Promise<string>((resolve, reject) => {
      this.storage.ready().then(() => {
        this.storage.get("token").then(token => {
          if (!token) return reject(this.events.publish("LogoutDotNet", proccedence+' line 66'));

          const jwt = JSON.parse(token) as JsonWebToken;
          if (!jwt) return reject(this.events.publish("LogoutDotNet",  proccedence+' line 69'));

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
                return reject(this.events.publish("LogoutDotNet",  proccedence+' line 90'));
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
    return this.getJsonWebToken('getServerIncremental').then(token => {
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

  async getServerIncrementalAndDate(): Promise<any> {
    const token = await this.getJsonWebToken('getServerIncrementalAndDate');
    
    const options = {
      headers: new HttpHeaders()
        .append("Content-Type", "application/json")
        .append("Authorization", token)
    };
    const url = API_URL + "api/Utils/CreateId";
    const body = {};
    return this.http.post(url, body, options).toPromise();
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
    return this.getJsonWebToken('resetNewPassword').then(token => {
      const url = API_URL + "api/Login/ChangePassword";
      const options = {
        headers: new HttpHeaders().append("Content-Type", "application/json")
        .append('Authorization', token)
      };
      const body = { CurrentPassword: currentpassword, NewPassword: newpassword };
      return this.http.post(url, body, options).toPromise();
    });
  }

  sendCodeNumber(phoneNumber, email) {
    return this.getJsonWebToken('sendCodeNumber').then(token => {
      const body = {
        Phone: phoneNumber,
        Email: email,
        SistemaOperativo: ""
      };
      return this.http.post( API_URL + "api/Login/SendPhoneAuthentication", body,
        { headers: new HttpHeaders().append('Authorization', token).append('content-type', 'application/json') }).toPromise();
    });
  }

  getHomeLists(data: {
    city: string,
    department: string
  }) {
    const url = API_URL + "api/Store/HomeStore";
    const headers = new HttpHeaders().append("Content-Type", "application/json");
    const params = new HttpParams()
      .set("city", data.city)
      .set("department", data.department);

    return this.http.get(url, { headers, params }).toPromise();    
  }
}
