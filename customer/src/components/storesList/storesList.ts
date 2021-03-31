import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { SettingsProvider } from '../../providers/settings/settings';
import { StoreModules } from './../../providers/enums';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  readonly TA_DELIVERY: number = 2;

  @Input('stores') stores: Store[] = [];
  @Input('title') title: string = 'restaurantes:';
  @Input('navigation') navigation: number;
  @Output() storeClicked = new EventEmitter<Store>();

  constructor(private settingsProvider: SettingsProvider, private storeProvider: StoreProvider) {}

  ngOnInit() {
    for (const store of this.stores) {    
      store.showDelivery = Boolean(
        this.settingsProvider.getDeliveryEnabled() &&
        this.navigation === this.TA_DELIVERY && 
        this.storeProvider.hasModule(store, StoreModules.DELIVERY)
      );
    }
  }
  
  emit(store: Store) {
    this.storeClicked.emit(store);
  }
}
