function serve(drink, onReady) {
  onReady(`${drink} đã xong`);
}

const shout = (message) => console.log(message.toUpperCase());

serve('Đen đá', (message) => console.log(message));
serve('Trà đào', shout);
