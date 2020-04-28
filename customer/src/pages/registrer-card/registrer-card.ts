import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';


@Component({
  selector: 'page-registrer-card',
  templateUrl: 'registrer-card.html',
})
export class RegistrerCardPage {

  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }

  ionViewDidLoad() {
    var object = document.getElementById("requestForm");
    object.addEventListener("submit", () => {var form = document.createElement("form");
    form.setAttribute("method", "post");
    form.setAttribute("action", "https://geopaytest.geocom.com.uy:9443/geopay-ui/services/cards/requestAddCard");
    form.setAttribute("target", "view");
    var hiddenField = document.createElement("input"); 
    hiddenField.setAttribute("type", "hidden");
    hiddenField.setAttribute("name","sessionToken")
    hiddenField.setAttribute("value", "@Model.SessionToken");
    form.appendChild(hiddenField);
    
    var hiddenField2 = document.createElement("input"); 
    hiddenField2.setAttribute("type", "hidden");
    hiddenField2.setAttribute("name","netId")
    hiddenField2.setAttribute("value", "MENOO_TEST");
    form.appendChild(hiddenField2);
    document.body.appendChild(form);
    window.open('', 'view');
    form.submit();
  })
  }

}
