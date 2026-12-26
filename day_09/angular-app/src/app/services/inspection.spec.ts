import { TestBed } from '@angular/core/testing';
import { Inspection } from './inspection';

describe('Inspection', () => {
  let service: Inspection;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Inspection);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
