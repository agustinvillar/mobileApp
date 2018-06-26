import {Component} from '@angular/core';
import {NavController, NavParams, ViewController} from 'ionic-angular';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-filters',
  templateUrl: 'filters.html'
})
export class FiltersPage {
  public sorts = [
    {
      id: 1,
      icon: "ios-pin-outline",
      name: "Distancia",
      active: "active",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 2,
      icon: "star-outline",
      name: "Puntaje",
      active: "",
      sortDirection: true,
      sortAsc: false
    },
    {
      id: 3,
      icon: "logo-usd",
      name: "Precios",
      active: "",
      sortDirection: true,
      sortAsc: true
    },
    {
      id: 4,
      icon: "md-heart-outline",
      name: "Favorito",
      active: "",
      sortDirection: false,
      sortAsc: false
    }
  ];

  isOpen :any;
  hasAvailability : any;


  constructor(public nav: NavController, public viewCtrl: ViewController, params: NavParams) {
    console.log(params.get('isOpenFilter'));
    console.log(params.get('hasAvailabilityFilter'));
    this.isOpen = params.get('isOpenFilter');
    this.hasAvailability = params.get('hasAvailabilityFilter');
  }

  // choose sort by...
  chooseSort(sort) {
    // if this sort already active
    if (sort.active === 'active') {
      // toggle sort direction
      sort.sortAsc = !sort.sortAsc
    } else {
      for (var i = 0; i < this.sorts.length; i++) {
        if (this.sorts[i].id == sort.id) {
          this.sorts[i].active = 'active';
        } else {
          this.sorts[i].active = '';
        }
      }
    }
  }

  openChanged(e:any){
    this.isOpen = e.checked;
  }

  availabilityChanged(e:any){
      this.hasAvailability = e.checked;
  }

  // hide modal
  dismiss() {
    this.viewCtrl.dismiss();
  }

  // apply and hide modal
  applyFilter() {
    let data = {  'availability': this.hasAvailability, 'open': this.isOpen, 'calification':'4'};
    this.viewCtrl.dismiss(data);
  }


}
