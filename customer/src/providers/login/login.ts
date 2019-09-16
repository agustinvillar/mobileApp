import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class LoginProvider {

  constructor(private http: HttpClient) {

  }

  createMenooToken() {
    return new Promise<any>((resolve, reject) => {
      this.http.post('http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/CreateToken', '').subscribe(token => {
        resolve(token);
      }, error => {
        reject(error);
      })
    });
  }

  getAccountKitToken(menooToken) {
    const url = 'http://menooacountkit.us-east-1.elasticbeanstalk.com/api/AccountKit/Get';
    return new Promise<any>((resolve, reject) => {
      this.http.get(url, { params: { menooToken: menooToken } }).subscribe(token => {
        resolve(token);
      }, error => {
        reject(error);
      })
    });

  }
}
