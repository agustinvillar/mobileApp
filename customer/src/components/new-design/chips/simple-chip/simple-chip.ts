import { Component, Input } from '@angular/core';

@Component({
  selector: 'simple-chip',
  templateUrl: 'simple-chip.html'
})
export class SimpleChipComponent {
  @Input('text') text: string = '';

  constructor() {}
}
