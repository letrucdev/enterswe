class Wallet {
  #balance = 0;
  deposit(amount) {
    if (amount <= 0) throw new Error('The amount must be positive');
    this.#balance += amount;
  }
  get balance() {
    return this.#balance;
  }
}

const wallet = new Wallet();
wallet.deposit(50000);
console.log(wallet.balance, Object.keys(wallet));
