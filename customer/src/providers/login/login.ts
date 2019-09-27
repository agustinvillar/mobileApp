import { Storage } from '@ionic/storage';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../../models/user';

@Injectable()
export class LoginProvider {

  menooTokenKey = 'menooToken';
  authTokenKey = 'auth_token';

  constructor(private http: HttpClient, private storage: Storage) {

  }

  setAuthToken(authToken) {
    return new Promise((resolve, reject) => {
      this.storage.set(this.authTokenKey, authToken).then(token => {
        return resolve(token);
      });
      return reject();
    });
  }
  getAuthToken() {
    return new Promise((resolve, reject) => {
      this.storage.get(this.authTokenKey).then(token => {
        return resolve(token);
      });
      return reject();
    });
  }
  setMenooToken(menooToken) {
    return new Promise(resolve => {
      this.storage.set(this.menooTokenKey, menooToken).then(() => {
        return resolve();
      });
    });
  }
  getMenooToken() {
    return new Promise(resolve => {
      this.storage.get(this.menooTokenKey).then(token => {
        return resolve(token);
      });
    });
  }
  deleteMenooToken() {
    return new Promise(resolve => {
      this.storage.remove(this.menooTokenKey).then(() => {
        return resolve();
      });
    });
  }

  createMenooToken() {
    return new Promise<any>((resolve, reject) => {
      this.http.post('http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/CreateToken', '').subscribe(token => {
        resolve(token);
      }, error => {
        reject(error);
      });
    });
  }

  getAccountKitToken(menooToken) {
    const url = 'http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/Get';
    return new Promise<any>((resolve, reject) => {
      this.http.get(url, { params: { menooToken: menooToken } }).subscribe(token => {
        resolve(token);
      }, error => {
        reject(error);
      });
    });
  }

  prepareAccountKitLogin() {
    return new Promise((resolve, reject) => {
      const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/users/accountkitlogin';
      this.http.get(url).subscribe(state => {
        resolve(state);
      }, error => {
        reject(error);
      });
    });
  }

  saveXsrf(menooToken, xsrf) {
    return new Promise<any>((resolve, reject) => {
      const url = 'http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/SaveXsrf';
      const body = { MenooToken: menooToken, Xsrf: xsrf };
      this.http.post(url, body).subscribe(response => {
        resolve(response);
      }, error => {
        reject(error);
      });
    });
  }

  getIdentityFromExternal(code, state) {
    return new Promise<any>((resolve, reject) => {

      const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/users/getfromexternal';
      const body = { Code: code, State: state };
      const header = { "Content-Type": "application/json" };

      this.http.post(url, body, { headers: header }).subscribe((response) => {
        resolve(response);
      }, error => {
        reject(error);
      });

    });
  }

  createValidUser(user: User) {
    return new Promise((resolve, reject) => {

      if (!user || !user.lastName || !user.name || !user.phone || !user.email) {
        reject('User has empty values');
      }

      const url = 'http://ec2-18-218-208-181.us-east-2.compute.amazonaws.com/api/users';
      const body = {
        LastName: user.lastName,
        Name: user.name,
        PhoneNumber: user.phone,
        Email: user.email
      };
      this.http.post(url, body).subscribe((token) => {
        resolve(token);
      }, error => {
        reject(error);
      })
    });
  }

}
