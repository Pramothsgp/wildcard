// Draw it words: things that are fun to draw, by how hard they are.
// Easy and medium are from Google's Quick, Draw! categories (https://github.com/googlecreativelab/quickdraw-dataset),
// made available by Google, Inc. under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
// Changed: the plain ones dropped (shapes, body parts, "Cat", "Cup"), weapons and alcohol dropped, some renamed,
// and sorted by difficulty.
// Hard words (office moments, idioms, silly scenes, fun things, animals, food, landmarks) are written for this game;
// apart from a few landmarks they are not from Quick, Draw!.
// Words from the themed packs in words.ts that are not listed here are mixed in as medium words.

export type Level = "easy" | "medium" | "hard";

/** Themed-pack words too plain for the Mixed pack. In their own pack they count as easy. */
export const PLAIN = [
  "Pizza", "Ice cream", "Mango", "Chocolate", "Coffee", "Apple", "Banana", "Bread",
  "Broccoli", "Cake", "Carrot", "Cookie", "Donut", "Grapes", "Lollipop", "Mushroom",
  "Onion", "Peanut", "Pear", "Potato", "Sandwich", "Steak", "Strawberry",
  "Bee", "Ant", "Bat", "Bear", "Cat", "Cow", "Dog", "Duck",
  "Frog", "Horse", "Lion", "Monkey", "Mouse", "Pig", "Rabbit", "Sheep",
  "Snail", "Snake", "Spider", "Tiger",
  "Beach", "Market", "School", "Mountain", "Barn", "Church", "Garden", "Pond",
  "River", "Ocean",
  "Bed", "Broom", "Candle", "Chair", "Couch", "Door", "Key", "Ladder",
  "Light bulb", "Mug", "Pillow", "Scissors", "Sink", "Spoon", "Table", "Television",
  "Umbrella",
  "Airplane", "Bus", "Car", "Train", "Truck",
];

export const DRAW_WORDS: Record<Level, string[]> = {
  easy: [
    "Alarm clock", "Ambulance", "Backpack", "Bathtub", "Bicycle", "Birthday cake", "Bridge", "Butterfly",
    "Cactus", "Camel", "Campfire", "Canoe", "Castle", "Crab", "Crocodile", "Crown",
    "Dolphin", "Drums", "Elephant", "Eyeglasses", "Fire truck", "Flamingo", "Flashlight", "Frying pan",
    "Giraffe", "Guitar", "Hamburger", "Helicopter", "Helmet", "Hospital", "Hot air balloon", "Hot dog",
    "Jail", "Kangaroo", "Lighthouse", "Lightning", "Mailbox", "Motorbike", "Moustache", "Noodles",
    "Octopus", "Owl", "Palm tree", "Panda", "Parachute", "Parrot", "Penguin", "Piano",
    "Pineapple", "Police car", "Popcorn", "Popsicle", "Rainbow", "Sailboat", "School bus", "Seesaw",
    "Shark", "Skateboard", "Skull", "Snowman", "Speedboat", "Squirrel", "Stop sign", "Suitcase",
    "Swan", "Sword", "Teapot", "Teddy bear", "Tennis racquet", "Tent", "Toilet", "Toothbrush",
    "Tractor", "Traffic light", "Trumpet", "Underwear", "Violin", "Watermelon", "Whale", "Zebra",
  ],
  medium: [
    "Aircraft carrier", "Angel", "Anvil", "Binoculars", "Boomerang", "Bowtie", "Brain", "Bulldozer",
    "Calculator", "Camera", "Cannon", "Ceiling fan", "Cello", "Chandelier", "Clarinet", "Compass",
    "Cruise ship", "Dishwasher", "Diving board", "Dragon", "Drill", "Dumbbell", "Fire hydrant", "Fireplace",
    "Flip flops", "Floor lamp", "Flying saucer", "Garden hose", "Goatee", "Harp", "Headphones", "Hedgehog",
    "Hockey puck", "Hot tub", "Hourglass", "House plant", "Hurricane", "Keyboard", "Lantern", "Laptop",
    "Lipstick", "Lobster", "Megaphone", "Mermaid", "Microphone", "Microwave", "Mosquito", "Paintbrush",
    "Paint can", "Paper clip", "Passport", "Picture frame", "Pliers", "Postcard", "Power outlet", "Raccoon",
    "Remote control", "Rhinoceros", "Roller coaster", "Rollerskates", "Saxophone", "Scorpion", "Screwdriver", "Sea turtle",
    "Skyscraper", "Sleeping bag", "Snorkel", "Spreadsheet", "Stethoscope", "Stitches", "Streetlight", "Submarine",
    "Swing set", "Toaster", "Toothpaste", "Tornado", "Trombone", "Washing machine", "Waterslide", "Windmill",
    "Wristwatch", "Yoga",
  ],
  hard: [
    // Office life: the funny moments everyone recognises
    "You're on mute", "Cat on the keyboard", "Dog on a video call", "Spilled coffee", "Printer jam", "Frozen screen", "Reply all", "Asleep at the desk",
    "Monday morning", "Stuck in the elevator", "Water cooler chat", "Paper airplane", "Office chair race", "Surprise party", "Pizza Friday", "Tangled cables",
    "Sticky notes everywhere", "Coffee queue", "Fire drill", "Rush hour", "Out of office", "Vending machine", "Ping pong table", "Org chart",
    "Pie chart", "Handshake", "Deadline", "Trophy",

    // Work idioms: every one has a picture hiding in it
    "Elephant in the room", "Herding cats", "Putting out fires", "Low-hanging fruit", "Deep dive", "Bottleneck", "Ice breaker", "Elevator pitch",
    "Ducks in a row", "Back to the drawing board", "Red tape", "Snowball effect", "Moonshot", "Cash cow", "Tip of the iceberg", "Brainstorm",
    "Burning the midnight oil", "Rocket science",

    // Everyday sayings
    "Raining cats and dogs", "When pigs fly", "Cat out of the bag", "Fish out of water", "Spill the beans", "Piece of cake", "Couch potato", "Night owl",
    "Early bird", "Cold feet", "Hold your horses", "Wild goose chase", "Under the weather", "Pie in the sky",

    // Silly moments
    "Brain freeze", "Bad hair day", "Sunburn", "Sneeze", "Hiccups", "Photobomb", "Selfie", "Sleepwalking",
    "Slipping on a banana", "Belly flop", "Pillow fight", "Snowball fight", "Food fight", "Tug of war", "Piggyback ride", "Conga line",
    "Limbo", "Karaoke", "Bubble bath", "Snow angel", "Melting snowman", "Juggling", "Magic trick", "Domino effect",
    "Bungee jump", "Skydiving", "Tightrope walker", "One-man band",

    // Fun things and places
    "Haunted house", "Ghost", "Pirate ship", "Treasure map", "Desert island", "Message in a bottle", "Erupting volcano", "Time machine",
    "Alien", "Robot", "Rocket", "Astronaut", "Superhero", "Scarecrow", "Sock puppet", "Rubber duck",
    "Whoopee cushion", "Lemonade stand", "Sandcastle", "Treehouse", "Ferris wheel", "Carousel", "Trampoline", "Hammock",
    "Igloo", "Snow globe", "Jack-in-the-box", "Piggy bank", "Treasure chest", "Magnifying glass", "Telescope", "Typewriter",
    "Wheelbarrow", "Shopping cart", "Escalator", "Drone",

    // Animals with personality
    "Sloth", "Platypus", "Narwhal", "Peacock", "Chameleon", "Jellyfish", "Pufferfish", "Hermit crab",
    "Seahorse", "Llama", "Koala", "Porcupine", "Walrus", "Ostrich", "Woodpecker", "Unicorn",
    "Dinosaur", "Ladybug",

    // Food
    "Melting ice cream", "Burnt toast", "Pancake stack", "Spaghetti", "Sushi", "Fortune cookie", "Gingerbread house", "Candy cane",
    "Corn on the cob", "Fried egg", "Pretzel", "Taco",

    // Landmarks
    "Statue of Liberty", "Leaning Tower of Pisa", "Pyramids", "Stonehenge", "Big Ben", "Taj Mahal", "Sphinx",
    "Eiffel Tower", "Great Wall of China", "Mona Lisa", "Animal migration",
  ],
};
