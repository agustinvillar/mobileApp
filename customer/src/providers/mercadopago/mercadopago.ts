import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import Mercadopago from 'mercadopago';

/*
  Generated class for the MercadopagoProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class MercadopagoProvider {

  constructor(public http: HttpClient, public mp: Mercadopago) {
    mp.setPublisheableKey("TEST-0040708e-393f-49b3-a62b-d2720f79eb12");
  }
  doSubmit = false;
  
  // Pago por primera vez con una tarjeta nueva
  SubmitNewCard(form, event){
    event.preventDefault();
    if(!this.doSubmit) {
      Mercadopago.createToken(form, this.sdkResponseHandler);
      return false;
    }
  }

  //validacion de la tarjeta
  sdkResponseHandler(form, status, response) {
    if (status != 200 && status != 201) {
        alert("Verifique los datos de la tarjeta.");
    }else{
        var card = document.createElement('input');
        card.setAttribute('name', 'token');
        card.setAttribute('type', 'hidden');
        card.setAttribute('value', response.id);
        //response.id es el token
        form.appendChild(card);
        this.doSubmit = true;
        //este submit se puede hacer en el provider o en la pagina de pagar mismo.
        form.submit();
    }
  }
  
  pay(token){
    // Esta funcion me parece que tiene que correr en firebase, pero capaz desde aca hacemos el llamado.
  }
};
