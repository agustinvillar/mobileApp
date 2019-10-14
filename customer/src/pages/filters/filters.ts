import { Component } from '@angular/core';
import { NavParams, ViewController, Platform, NavController } from 'ionic-angular';
import { HomePage } from '../home/home';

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
      icon: "restaurant",
      name: "nombre",
      sortName: "name",
      active: "",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 2,
      icon: "ios-pin-outline",
      name: "distancia",
      sortName: "close",
      active: "",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 3,
      icon: "star-outline",
      name: "calificación",
      sortName: "star",
      active: "",
      sortDirection: false,
      sortAsc: false
    },
    {
      id: 4,
      icon: "logo-usd",
      name: "precio",
      sortName: "price",
      active: "",
      sortDirection: false,
      sortAsc: false
    }
  ];

  filterOpen :any;
  filterAvailable : any;
  filterTa: boolean;
  filterPriceRange: boolean;
  sort: any;
  dualValue2: any = {
    upper:2500,
    lower:100
  }
  



  constructor(public viewCtrl: ViewController, params: NavParams, platform: Platform, public navCtrl: NavController) {
    this.filterOpen = params.get('isOpenFilter');
    this.filterAvailable = params.get('hasAvailabilityFilter');
    this.filterTa = params.get('taFilter');
    this.setSortActive(this.sort);
    platform.registerBackButtonAction(() =>{
        this.navCtrl.push(HomePage);
    });

  }

  setSortActive(sortName){
    for (var i = 0; i < this.sorts.length; i++) {
      if (this.sorts[i].name == sortName) {
        this.sorts[i].active = 'active';
      } else {
        this.sorts[i].active = '';
      }
    }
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
          this.sort = this.sorts[i].sortName;
        } else {
          this.sorts[i].active = '';
        }
      }
    }
  }

  openChanged(e:any){
    this.filterOpen = e.checked;
  }

  availabilityChanged(e:any){
      this.filterAvailable = e.checked;
  }

  takeAwayChanged(e:any){
    this.filterTa = e.checked;
  }


  // hide modal
  dismiss() {
    this.viewCtrl.dismiss('dismiss');
  }

  // apply and hide modal
  applyFilter() {
    let data = {  'availability': this.filterAvailable, 'open': this.filterOpen, 'calification':'4', 'sort':this.sort, 'takeAway': this.filterTa, "price":this.filterPriceRange, 'priceRange':this.dualValue2};
    this.viewCtrl.dismiss(data);
  }


}
