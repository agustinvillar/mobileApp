import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  @Input('stores') stores: Store[] = [];
  @Input('title') title: string = 'Restaurantes';
  @Input('navigation') navigation: number;
  @Output() storeClicked = new EventEmitter<Store>();
  user: User;

  constructor(private userProvider: UserProvider) {
    this.user = this.userProvider.getCurrentUser();
  }
  
  emit(store: Store) {
    this.storeClicked.emit(store);
  }
}
