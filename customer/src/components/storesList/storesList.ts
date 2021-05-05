import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { SettingsProvider } from '../../providers/settings/settings';
import { StoreModules } from './../../providers/enums';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  readonly TA_DELIVERY: number = 2;

  @Input('stores') stores: Store[] = [];
  @Input('title') title: string = 'Restaurantes';
  @Input('navigation') navigation: number;
  @Output() storeClicked = new EventEmitter<Store>();
  user: User;

  constructor(
    private settingsProvider: SettingsProvider, private storeProvider: StoreProvider,
    private userProvider: UserProvider
  ) {
    this.user = this.userProvider.getCurrentUser();
  }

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
