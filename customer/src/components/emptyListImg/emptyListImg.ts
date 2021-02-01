import { Component, Input } from '@angular/core';
import { EMPTY_LIST_IMG  } from '../../providers/constants';

@Component({
  selector: 'emptyListImg',
  templateUrl: 'emptyListImg.html'
})
export class EmptyListImgComponent {
  readonly EMPTY_LIST_IMG = EMPTY_LIST_IMG;
  @Input('message') message: string = '';

  constructor() {}
}
