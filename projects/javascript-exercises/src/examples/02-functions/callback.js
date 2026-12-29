function serve(drink, onReady) {
  onReady(`${drink} is ready`);
}

const shout = (message) => console.log(message.toUpperCase());

serve('Iced black coffee', (message) => console.log(message));
serve('Peach tea', shout);
