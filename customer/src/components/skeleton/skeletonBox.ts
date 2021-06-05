import { Component, Input } from '@angular/core';

@Component({
  selector: 'skeletonBox',
  templateUrl: 'skeletonBox.html'
})
export class SkeletonBoxComponent { 
  @Input('width') width: string = '100%'; 
  @Input('height') height: string = '0.6rem'; 
  @Input('margin') margin: string = '0.4rem 0'; 
  @Input('borderRadius') borderRadius: string = '0px'; 

  constructor() { }
}
