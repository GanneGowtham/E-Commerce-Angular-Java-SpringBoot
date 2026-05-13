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

    /** Remove item from the cart */
    removeItemFromCart(cartItem: CartItem) {
    
      const itemIndex = this.cartItems.findIndex(tempCartItem => tempCartItem.id === cartItem.id);
      if (itemIndex > -1) {
        this.cartItems.splice(itemIndex, 1);
        this.computeCartTotals();
      }
    }

    /** Decrease the item quantity from the cart */
    decreaseItemQuantity(cartItem: CartItem) {
      const existingCartItem = this.cartItems.find(tempCartItem => tempCartItem.id === cartItem.id);
      if (existingCartItem) {
        existingCartItem.quantity--;
        if (existingCartItem.quantity === 0) {
          this.removeItemFromCart(existingCartItem);
        } else {
          this.computeCartTotals();
        }
      }
    }
  
    /** Compute total price and quantity */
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
