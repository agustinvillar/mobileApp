import { GeneralProvider } from './../API/general/general';
import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { ErrorLog } from '../../models/ErrorLog';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { API_URL } from '../constants';

@Injectable()
export class LogProvider {


  constructor(public afs: AngularFirestore, public http : HttpClient, public generalProvider : GeneralProvider) {
  }

  // get all categories
  async addError(error) {
    try{
      error.datetime = await this.generalProvider.getServerMoment('YYYY-MM-DD HH:mm');
      return this.afs.collection<ErrorLog>('errorLog').add(error);
    }catch(err){
      let res = this.generalProvider.getCalculatedTime()
      if(res) error.datetime = res.format('YYYY-MM-DD HH:mm')
      return this.afs.collection<ErrorLog>('errorLog').add(error);
    }
  }

  // traking log
  async trackingError(error) {
    const options = {
      headers: new HttpHeaders().append("Content-Type", "application/json")
    };
    this.http.get('https://menoo.com.uy/logs/index.php?error='+error.error+"&function="+error.function,options).toPromise();
  }

  logErrors(error: ErrorLog) {
    this.generalProvider.getJsonWebToken('logErrors').then(token => {
      const body = error;
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      this.http.post(API_URL + 'api/Utils/ErrorLog', body, options).toPromise();
    });
  }

  sendErrorViaEmail(error : ErrorLog) {
    this.generalProvider.getJsonWebToken('sendErrorViaEmail').then(token => {
        const body = {
          "To": ["soporte@menoo.com.uy", "avillar@menoo.com.uy"],
          "CC": [],
          "CCO": [],
          "Title": `Error en Pagina ${error.module}`,
          "Body": `<h1>Ocurrio un error: </h1><br><p>Error en: ${error.page}</p> <br> <p>Funcion: ${error.function}</p> <br> <p>Detalle: ${error.error}</p><br><p>Usuario: ${error.userId}</p>`,
          "IsHtml": true,
          "DisplayName": "MenooError"
        }
        const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
        this.http.post(API_URL + 'api/Messaging/Email', body, options).toPromise();
    });
  }
}
