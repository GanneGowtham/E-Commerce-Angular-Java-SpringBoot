import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { Product } from '../../common/product';
import { ActivatedRoute } from '@angular/router';
import { CartService } from '../../services/cart-service';
import { CartItem } from '../../common/cart-item';

@Component({
  selector: 'app-product-list',
  standalone: false,
  templateUrl: './product-list-grid.component.html',
  // templateUrl: './product-list-table.component.html',
  // templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {

  products: Product[] = [];
  currentCategoryId: number = 1;
  currentCategoryName: string = 'Products';

  // search properties
  searchMode: boolean = false;
  theUserInput: string | null = null;
  previousSearchKeyword: string = "";

  constructor(private productService: ProductService,
              private cartService: CartService,
              private route: ActivatedRoute) { }

  // pagination properties
  thePageNumber: number = 1;
  thePageSize: number = 10;
  theTotalElements: number = 0;
  previousCategoryId: number = 1;
  
  // This is a lifecycle hook that is called after Angular has initialized all data-bound properties of a directive.
  // this is because the route parameters (category id and name) will change when the user clicks on a different category, and the ngOnInit() method will be triggered to update the product list accordingly.
  // If we don't subscribe to the route parameters, the product list will not update when the user clicks on a different category, and it will always show the products for the initial category.
  ngOnInit(): void {
    this.route.paramMap.subscribe(() => {
      this.theUserInput = this.route.snapshot.paramMap.get('keyword') || null;
      this.listProducts();
    });
  }

  /* This method is responsible for determining whether the user is in search mode (i.e., they have entered a search keyword) or 
  in category mode (i.e., they are browsing products by category). It checks the route parameters to see if a "keyword" parameter is present, which indicates search mode. 
  If search mode is active, it calls the handleSearchProducts() method to perform the search. Otherwise, it calls the handleListProducts() method to display products based on the selected category.
  */

  listProducts() {

    this.searchMode = this.route.snapshot.paramMap.has('keyword');

    if (this.searchMode) {
      this.handleSearchProducts();
    } else {
      this.handleListProducts();
    }
    
  }

  handleListProducts() {

    // check if "id" parameter is available
    // route.snapshot.paramMap.has() method is used to check if the "id" parameter is present in the route parameters. It returns true if the parameter is present, and false if it is not.
    // this is defined in the app-routing.module.ts file where we have defined the route for category with id and name as parameters: {path: 'category/:id/:name', component: ProductListComponent}
    const hasCategoryId: boolean = this.route.snapshot.paramMap.has('id');

    if (hasCategoryId) {
      // get the "id" param string. convert string to a number using the "+" symbol
      // we get id value from the url using the route.snapshot.paramMap.get() method, which retrieves the value of the "id" parameter from the route parameters. The "+" symbol is used to convert the string value to a number, since the category id is expected to be a number.
      this.currentCategoryId = +this.route.snapshot.paramMap.get('id')!;
      this.currentCategoryName = this.route.snapshot.paramMap.get('name')!;
    } else {
      // not category id available ... default to category id 1
      this.currentCategoryId = 1;
      this.currentCategoryName = 'Books';
    }

    // now get the products for the given category id
    // This is actual code that shows list of products based on category id, but it does not have pagination, so every time we get 20 products by default.
    // this.productService.getProductList(this.currentCategoryId).subscribe(
    //   data => {
    //     this.products = data;
    //     console.table(this.products.map(p => p.imageUrl));
    //   } 
    // );

    // reset page number if category id changes
    if (this.previousCategoryId != this.currentCategoryId) {
      this.thePageNumber = 1;
      this.theUserInput = null;
    }

    this.previousCategoryId = this.currentCategoryId;

    /* This is the code that shows list of products based on category id with pagination.
      This code is update to the getProductList() method in the product.service.ts file to include pagination parameters (page number and page size) in the search URL, 
      and it is also updated to return an Observable of GetResponseProducts instead of an Observable of Product[].
    */
    this.productService.getProductListPaginate(this.thePageNumber - 1,
                                               this.thePageSize,
                                               this.currentCategoryId).
                                               subscribe(
                                                data => {
                                                  this.products = data._embedded.products;
                                                  this.thePageNumber = data.page.number + 1;
                                                  this.thePageSize = data.page.size;
                                                  this.theTotalElements = data.page.totalElements;
                                                });

  }

  /*
    This method is responsible for handling the search functionality when the user enters a search keyword. 
    It retrieves the search keyword from the route parameters, checks if it has changed from the previous search, 
    and then calls the appropriate method in the ProductService to perform the search and update the product list accordingly.
  */
  handleSearchProducts() {

    this.theUserInput = this.route.snapshot.paramMap.get('keyword') || '';

    // Set page number to 1 if the search keyword changes, so that we will always show the first page of results for the new search keyword.
    if (this.previousSearchKeyword != this.theUserInput) {
      this.thePageNumber = 1;
    }

    this.previousSearchKeyword = this.theUserInput;
    console.log(`theUserInput=${this.theUserInput}, thePageNumber=${this.thePageNumber}, thePageSize=${this.thePageSize}`);

    // This is old code that shows list of products based on search keyword, but it does not have pagination, so every time we get 20 products by default.
    // this.productService.searchProducts(this.theUserInput).subscribe(
    //   data => {
    //     this.products = data;
    //     console.table(this.products.map(p => p.imageUrl));
    //   }
    // ); 

    this.productService.searchProductsListPaginate(this.theUserInput, 
                                                   this.thePageNumber - 1, this.thePageSize)
                                                   .subscribe(this.processResult()); 
  }

  /*
  This method is responsible for adding a product to the shopping cart when the user clicks the "Add to Cart" button.
  It creates a new CartItem object based on the selected product's details and then calls the addToCart() method of the CartService to add the item to the cart.
  addToCart() is Producer/Observable method in the CartService that updates the cart items and computes the total price and quantity, 
  which are then emitted to any subscribers (e.g., the cart status component) to update the cart display accordingly.
  */
  addToCart(product: Product) {
    console.log(`Adding to cart: ${product.name}, ${product.unitPrice}`);
    const theCartItem = new CartItem(product.id.toString(), product.name, product.imageUrl, product.unitPrice, 1);
    this.cartService.addToCart(theCartItem);
  }

  updatePageSize(arg0: string) {

    this.thePageSize = +arg0;
    this.thePageNumber = 1;
    this.listProducts();
  }

  /*
   This method gets the products based on the search keyword with pagination.
   This method is used as a callback function in the subscribe() method of the searchProductsListPaginate() method in the ProductService, 
   which is called in the handleSearchProducts() method when the user performs a search.
  */
  processResult() {

    return (data: any) => {
      this.products = data._embedded.products;
      this.thePageNumber = data.page.number + 1;
      this.thePageSize = data.page.size;
      this.theTotalElements = data.page.totalElements;
    };
  }

}
