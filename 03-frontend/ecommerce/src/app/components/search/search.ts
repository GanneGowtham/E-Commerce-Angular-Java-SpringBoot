import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-search',
  standalone: false,
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {

  constructor(private router: Router) {
      this.router = router;
  }

  getMatchingResults(userInput: string): void {
    console.log('User input:', userInput);
    this.router.navigateByUrl(`/search/${userInput}`);
  }

}
