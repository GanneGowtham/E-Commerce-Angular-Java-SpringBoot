import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { CartItem } from '../common/cart-item';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  cartItems: CartItem[] = [];
  
    totalPrice: Subject<number> = new Subject<number>();
    totalQuantity: Subject<number> = new Subject<number>();
  
    constructor() { }
  
    addToCart(theCartItem: CartItem) {
      
      // check if we already have the item in our cart
      let alreadyExistsIncart: boolean = false;
      let existingCartItem: CartItem | undefined;
  
      if (this.cartItems.length > 0) {
        
        // find the item in the cart based on item id
        existingCartItem = this.cartItems.find(tempCartItem => tempCartItem.id === theCartItem.id);

        // check if we found it
        alreadyExistsIncart = (existingCartItem != undefined);
      }
  
      if (alreadyExistsIncart && existingCartItem) {
        existingCartItem.quantity++;
      } else {
        this.cartItems.push(theCartItem);
      }
  
      this.computeCartTotals();
    }
  
    computeCartTotals() {
      let totalPriceValue: number = 0;
      let totalQuantityValue: number = 0;
  
      for (let currentCartItem of this.cartItems) {
        totalPriceValue += currentCartItem.unitPrice * currentCartItem.quantity;
        totalQuantityValue += currentCartItem.quantity;
      }
  
      this.totalPrice.next(totalPriceValue);
      this.totalQuantity.next(totalQuantityValue);  
    }
}
