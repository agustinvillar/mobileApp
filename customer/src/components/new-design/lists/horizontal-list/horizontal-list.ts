import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ListType, HomeListItem, HomeListStore } from '../../../../models/homeList';
import { User } from '../../../../models/user';
import { PROMO_BANNER_IMG, PROMO_TEXT_IMG, PROMO_BUTTON_IMG  } from '../../../../providers/constants';
import { UserProvider } from '../../../../providers/user/user';


@Component({
  selector: 'horizontal-list',
  templateUrl: 'horizontal-list.html'
})
export class HorizontalListComponent {
  readonly dataTypes = ListType;

  readonly PROMO_BANNER_IMG = PROMO_BANNER_IMG;
  readonly PROMO_TEXT_IMG = PROMO_TEXT_IMG;
  readonly PROMO_BUTTON_IMG = PROMO_BUTTON_IMG;

  public user: User;

  @Input('title') title: string;
  @Input('type') type: ListType;
  @Input('listItems') listItems: HomeListItem[] | HomeListStore[];
  @Output() clickAction = new EventEmitter<HomeListItem | HomeListStore>();

  constructor(
    public nav: NavController,
    public userProvider: UserProvider
  ) {

  }

  ngOnInit() {
    this.user = this.userProvider.getCurrentUser();
  }

  emitClick(clicked: HomeListItem | HomeListStore) {
    this.clickAction.emit(clicked);
  }

  showPromos() {
    console.log(this.user);
  }
}
