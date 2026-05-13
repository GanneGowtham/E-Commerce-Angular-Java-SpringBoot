import { Component } from '@angular/core';
import { CartService } from '../../services/cart-service';
import { CartItem } from '../../common/cart-item';

@Component({
  selector: 'app-cart-details-component',
  standalone: false,
  templateUrl: './cart-details-component.html',
  styleUrl: './cart-details-component.css',
})
export class CartDetailsComponent {

  totalPrice: number = 0;
  totalQuantity: number = 0;
  cartItems: CartItem[] = [];

  constructor(private cartService: CartService) { }

  ngOnInit(): void {
    this.loadCartDetails();
  }

  loadCartDetails() {
    // Implementation for loading cart details

    this.cartItems = this.cartService.cartItems;

    this.cartService.totalPrice.subscribe(
      data => this.totalPrice = data
    );
    this.cartService.totalQuantity.subscribe(
      data => this.totalQuantity = data
    );
    
    // Compute Total Price and Quantity
    this.cartService.computeCartTotals();
  }

  increaseQuantity(cartItem: CartItem) {
    this.cartService.addToCart(cartItem);
  }
  decreaseQuantity(cartItem: CartItem) {
    this.cartService.decreaseItemQuantity(cartItem);
  }
  removeItem(cartItem: CartItem) {
    this.cartService.removeItemFromCart(cartItem);
  }
}
