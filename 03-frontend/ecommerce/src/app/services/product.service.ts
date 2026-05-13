import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../common/product';
import { map } from 'rxjs/operators';
import { ProductCategory } from '../common/product-category';

interface GetResponse {
  _embedded: {
    products: Product[];
  };
}

@Injectable({
  providedIn: 'root'
})

export class ProductService {
  
  private categoryUrl = 'http://localhost:8080/api/product-category';

  // default page size in Spring Data Rest is 20, use ?size=100 to get more products from product table
  private baseUrl = 'http://localhost:8080/api/products';

  constructor(private httpClient: HttpClient) { }

  /*
    This method is responsible for fetching the list of products based on the category id.
    It takes the category id as a parameter and constructs the search URL using the base URL and the category id.
    The search URL is then passed to the getProducts() method, which makes an HTTP GET request to the backend API and returns an Observable of Product[].

    This method is old, and it is updated to the getProductListPaginate() method to include pagination parameters (page number and page size) in the search URL, 
    and it is also updated to return an Observable of GetResponseProducts instead of an Observable of Product[].
  */
  getProductList(currentCategoryId: number): Observable<Product[]> {

    // need to build URL based on category id
    const searchUrl = `${this.baseUrl}/search/findByCategoryId?id=${currentCategoryId}`;

    return this.getProducts(searchUrl);
  }

  /*
  This method is update of getProductList() method to include pagination parameters (page number and page size) in the search URL, 
  and it is also updated to return an Observable of GetResponseProducts instead of an Observable of Product[].
  */
  getProductListPaginate(thePage: number, thePageSize: number,
                         currentCategoryId: number): Observable<GetResponseProducts> {
    // need to build URL based on category id, page and size
    const searchUrl = `${this.baseUrl}/search/findByCategoryId?id=${currentCategoryId}&page=${thePage}&size=${thePageSize}`;
    
    return this.httpClient.get<GetResponseProducts>(searchUrl);
    }

  /**
   * This is used to search products by keyword, and it is defined in the app-routing.module.ts file where we have defined the route for search with keyword as parameter: {path: 'search/:keyword', component: ProductListComponent}
   * returns array of products that match the keyword
   * This method is old, and it is updated to the searchProductsListPaginate() method to include pagination parameters (page number and page size) in the search URL,
   * and it is also updated to return an Observable of GetResponseProducts instead of an Observable of Product[].
   */
  searchProducts(keyword: string): Observable<Product[]> {

      const searchUrl = `${this.baseUrl}/search/findByNameContaining?name=${keyword}`;
      return this.getProducts(searchUrl);
  }

  /*
  This method is update of searchProducts() method to include pagination parameters (page number and page size) in the search URL,
  and it is also updated to return an Observable of GetResponseProducts instead of an Observable of Product[].
  */
  searchProductsListPaginate(keyword: string, thePage: number, thePageSize: number): Observable<GetResponseProducts[]> {
    // need to build URL based on category id, page and size
    const searchUrl = `${this.baseUrl}/search/findByNameContaining?name=${keyword}&page=${thePage}&size=${thePageSize}`;
    return this.httpClient.get<GetResponseProducts[]>(searchUrl);
  }

  /*
    This method is responsible for fetching the list of product categories from the backend API. 
    It makes an HTTP GET request to the categoryUrl endpoint, which is defined as 'http://localhost:8080/api/product-category'. 
    The response from the backend is expected to be in a specific format, where the product categories are embedded within an "_embedded" object.
  */
  getProductCategories(): Observable<ProductCategory[]> {
    
    return this.httpClient.get<GetResponseProductCategory>(this.categoryUrl).pipe(
      map(response => response._embedded.productCategory)
    );
  }

  /*
    This method is called from the getProductList() and searchProducts() methods to fetch the list of products based on the search URL.
    This method is responsible for fetching a list of products from the backend API based on a given search URL.
    Search URL is constructed when the user clicks on a category or performs a search, and it is passed as an argument to this method.
   */
  getProducts(searchUrl: string): Observable<Product[]> {

    return this.httpClient.get<GetResponseProducts>(searchUrl).pipe(
      map(response => response._embedded.products)
    );
  }

  getProduct(productId: number): Observable<Product> {
    const searchUrl = `${this.baseUrl}/${productId}`;
    return this.httpClient.get<Product>(searchUrl);
  }

  addToCart(product: Product) {
    // throw new Error('Method not implemented.');
  }
}

interface GetResponseProducts {
  _embedded: {
    products: Product[];
  },
  page: {
    size: number,
    totalElements: number,
    totalPages: number,
    number: number
  };
}

interface GetResponseProductCategory {
  _embedded: {
    productCategory: ProductCategory[];
  };
}
