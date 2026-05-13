import { Component } from '@angular/core';
import { CartService } from '../../services/cart-service';

@Component({
  selector: 'app-cart-status',
  standalone: false,
  templateUrl: './cart-status.html',
  styleUrl: './cart-status.css',
})
export class CartStatus {

  totalPrice: number = 0.00;
  totalQuantity: number = 0;

  constructor(private cartService: CartService) { }

  ngOnInit() {
    this.updateCartStatus();
  }

  /*
  This method is subscriber of CartService that listens for changes in the total price and total quantity of items in the cart.
  When user clicks on Add to Cart button in the product list component, the addToCart() method in the CartService is called, which updates the cart items and computes the new total price and quantity.
  The computeCartTotals() method in the CartService then emits the updated total price and quantity using the next() method of the Subject, which triggers the subscribers (like this cart status component) to receive the new values and update the display accordingly.
   */
  updateCartStatus() {
    this.cartService.totalPrice.subscribe(
      data => this.totalPrice = data
    );
    this.cartService.totalQuantity.subscribe(
      data => this.totalQuantity = data
    );  
  }
}
