import { Component, Input } from '@angular/core';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Keyboard } from 'ionic-angular';


@Component({
  selector: 'searchbar',
  templateUrl: 'searchbar.html'
})
export class SearchbarComponent {

  @Input('itemList') itemList: any;
  @Input('storeList') storeList: any;
  searchTerm: string;

  constructor(private analyticsProvider: AnalyticsProvider, private keyboard: Keyboard) {

    console.log(this.itemList);
    console.log(this.storeList);
  }

  compareSearchStrings(compareTo: String, searchTerm: String) {
    if (searchTerm && compareTo &&
      compareTo.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
        .toLowerCase()
        .indexOf(searchTerm.toLowerCase()) > -1
    ) { return true; }
    return false;
  }

  onCancelSearch(ev: any) {
    this.searchTerm = "";
  }

  triggerInput(ev: any) {
    let val = ev.target.value;
    this.searchTerm = val;
  }

  logFocus(){
    this.analyticsProvider.logButtonClicked('mn_searchResto', 'HOME');
  }

  closeKeyboard(){
    this.keyboard.close();
  }
}
