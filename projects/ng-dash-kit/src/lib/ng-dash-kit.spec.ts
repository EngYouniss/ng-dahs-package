import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgDashKit } from './ng-dash-kit';

describe('NgDashKit', () => {
  let component: NgDashKit;
  let fixture: ComponentFixture<NgDashKit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgDashKit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgDashKit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
