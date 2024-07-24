import { NgModule } from '@angular/core';
import { RotateLibComponent } from '../components/rotate-lib.component';
import { LoaderComponent } from '../layout/loader.component';

@NgModule({
  declarations: [RotateLibComponent],
  imports: [LoaderComponent],
  exports: [RotateLibComponent],
})
export class RotateLibModule {}
