import { Storage } from '@ionic/storage';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../../models/user';

@Injectable()
export class LoginProvider {

  constructor(private http: HttpClient, private storage: Storage) {

  }

  setAuthToken(authToken) {
    this.storage.set('auth_token', authToken);
  }
  getAuthToken() {
    return new Promise((resolve, reject) => {
      this.storage.get('auth_token').then(token => {
        return resolve(token);
      });
      return reject();
    });
  }
  setMenooToken(menooToken) {
    return new Promise(resolve => {
      this.storage.set('menooToken', menooToken).then(() => {
        return resolve();
      });
    });
  }
  getMenooToken() {
    return new Promise(resolve => {
      this.storage.get('menooToken').then(token => {
        return resolve(token);
      });
    });
  }
  deleteMenooToken() {
    return new Promise(resolve => {
      this.storage.remove('menooToken').then(() => {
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

  saveUser(email, pass) {
    this.storage.set('user', { email: email, pass: pass });
  }
  getUser() {
    return new Promise<any>(resolve => {
      this.storage.get('user').then(user => {
        return resolve(user);
      });
    });
  }

}
