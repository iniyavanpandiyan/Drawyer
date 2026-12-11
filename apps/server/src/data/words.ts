export type WordCategory = 'CLASSIC' | 'POP_CULTURE' | 'ANIMALS' | 'TAMIL_SPECIALS';

export const WORD_PACKS: Record<WordCategory, { name: string, words: string[] }> = {
    CLASSIC: {
        name: "Everyday Objects",
        words: [
            // Over 100 classic pictionary words
            "APPLE", "BANANA", "CHAIR", "TABLE", "COMPUTER", "PHONE", "PENCIL", "BOOK", "GUITAR", "PIZZA",
            "CAR", "BICYCLE", "AIRPLANE", "TRAIN", "BOAT", "HOUSE", "TREE", "FLOWER", "SUN", "MOON",
            "STAR", "CLOUD", "RAIN", "SNOW", "FIRE", "WATER", "MOUNTAIN", "OCEAN", "RIVER", "BRIDGE",
            "SHOE", "HAT", "SHIRT", "PANTS", "DRESS", "SOCKS", "WATCH", "GLASSES", "RING", "NECKLACE",
            "DOOR", "WINDOW", "KEY", "LOCK", "CLOCK", "BED", "PILLOW", "BLANKET", "TOWEL", "SOAP",
            "TOOTHBRUSH", "TOOTHPASTE", "MIRROR", "SCISSORS", "KNIFE", "FORK", "SPOON", "PLATE", "BOWL", "CUP",
            "BOTTLE", "CAN", "BOX", "BAG", "BACKPACK", "WALLET", "PURSE", "UMBRELLA", "COAT", "JACKET",
            "GLOVES", "SCARF", "BOOTS", "SNEAKERS", "SANDALS", "HEELS", "TIE", "BELT", "POCKET", "ZIPPERS",
            "BUTTON", "THREAD", "NEEDLE", "PIN", "TAPE", "GLUE", "PAPER", "PEN", "MARKER", "CRAYON",
            "PAINT", "BRUSH", "CANVAS", "EASEL", "PALETTE", "PICTURE", "FRAME", "CAMERA", "PHOTO", "ALBUM",
            "TELEVISION", "RADIO", "SPEAKER", "HEADPHONES", "MICROPHONE", "TELEPHONE", "LAPTOP", "TABLET", "KEYBOARD", "MOUSE"
        ]
    },
    POP_CULTURE: {
        name: "Pop Culture & Media",
        words: [
            "SUPERMAN", "BATMAN", "SPIDERMAN", "IRONMAN", "HARRY POTTER", "DARTH VADER", "YODA", "MICKEY MOUSE", "HOMER SIMPSON", "SPONGEBOB",
            "PIKACHU", "MARIO", "LUIGI", "ZELDA", "LINK", "SONIC", "MASTER CHIEF", "LARA CROFT", "KRATOS", "GOKU",
            "NARUTO", "LUFFY", "SAILOR MOON", "GODZILLA", "KING KONG", "JURASSIC PARK", "MATRIX", "TITANIC", "AVATAR", "TERMINATOR",
            "GHOSTBUSTERS", "INDIANA JONES", "WONDER WOMAN", "CAPTAIN AMERICA", "THOR", "HULK", "BLACK PANTHER", "WOLVERINE", "DEADPOOL", "JOKER",
            "HARLEY QUINN", "VOLDEMORT", "DUMBLEDORE", "FRODO", "GANDALF", "GOLLUM", "JAMES BOND", "SHERLOCK HOLMES", "DRACULA", "FRANKENSTEIN",
            "ZOMBIE", "VAMPIRE", "WEREWOLF", "ALIEN", "PREDATOR", "NINJA", "PIRATE", "COWBOY", "ASTRONAUT", "MAGICIAN",
            "DETECTIVE", "POLICE", "FIREMAN", "DOCTOR", "NURSE", "TEACHER", "CHEF", "WAITER", "FARMER", "MECHANIC",
            "PILOT", "SOLDIER", "SAILOR", "KING", "QUEEN", "PRINCE", "PRINCESS", "KNIGHT", "WIZARD", "WITCH"
        ]
    },
    ANIMALS: {
        name: "Animals & Nature",
        words: [
            "DOG", "CAT", "MOUSE", "BIRD", "FISH", "HORSE", "COW", "PIG", "SHEEP", "GOAT",
            "CHICKEN", "DUCK", "GOOSE", "TURKEY", "DEER", "BEAR", "WOLF", "FOX", "RABBIT", "SQUIRREL",
            "RACCOON", "SKUNK", "OPOSSUM", "BEAVER", "BADGER", "OTTER", "SEAL", "WALRUS", "WHALE", "DOLPHIN",
            "SHARK", "OCTOPUS", "SQUID", "CRAB", "LOBSTER", "STARFISH", "SEAHORSE", "JELLYFISH", "TURTLE", "TORTOISE",
            "SNAKE", "LIZARD", "FROG", "TOAD", "SALAMANDER", "CROCODILE", "ALLIGATOR", "DINOSAUR", "DRAGON", "UNICORN",
            "LION", "TIGER", "LEOPARD", "CHEETAH", "PANTHER", "ELEPHANT", "RHINO", "HIPPO", "GIRAFFE", "ZEBRA",
            "MONKEY", "GORILLA", "CHIMPANZEE", "ORANGUTAN", "KANGAROO", "KOALA", "PANDA", "SLOTH", "CAMEL", "LLAMA",
            "OSTRICH", "EMU", "PENGUIN", "PELICAN", "FLAMINGO", "PEACOCK", "PARROT", "OWL", "EAGLE", "HAWK",
            "FALCON", "VULTURE", "WOODPECKER", "SWAN", "ROBIN", "SPARROW", "PIGEON", "CROW", "RAVEN", "BAT"
        ]
    },
    TAMIL_SPECIALS: {
        name: "Tamil Nadu Specials",
        words: [
            // Relatable English words for Tamil culture
            "FILTER COFFEE", "AUTO RICKSHAW", "RAJINIKANTH", "MARINA BEACH", "BIRYANI", "SILK SAREE", "TEMPLE", "PONGAL", "CRICKET", "TRAFFIC",
            "POWERCUT", "ENGINEERING", "IT COMPANY", "MATCHBOX", "COCONUT", "BANANA LEAF", "JASMINE", "TIFFIN", "IDLI", "DOSA",
            "SAMBAR", "CHUTNEY", "VADA", "PURI", "PAROTTA", "KOTHU PAROTTA", "TEA STALL", "BAJJI", "BONDA", "MURUKKU",
            "BUS STAND", "GOVERNMENT BUS", "SHARE AUTO", "LOCAL TRAIN", "SIGNAL", "POLICE", "POTHYS", "SARAVANA STORES", "T NAGAR", "MOUNT ROAD",
            "KOLAVERI", "FIRST DAY FIRST SHOW", "TASMAC", "HALF BOIL", "KARUVAADU", "MUTTON CHUKKA", "CHICKEN 65", "FISH FRY", "FALOOODA", "JIGARTHANDA",
            "KAMAL HAASAN", "THALAPATHY", "THALA", "ANIRUDH", "AR RAHMAN", "ILAYARAJA", "CINEMA THEATER", "POP CORN", "TICKET COUNTER", "BLACK TICKET",
            "FESTIVAL", "DIWALI", "CRACKERS", "SWEET BOX", "SUMMER HOLIDAY", "MANGO", "JACKFRUIT", "PALM TREE", "BANYAN TREE", "VILLAGE",
            "GRANDMA", "GRANDPA", "COUSINS", "RELATIVE", "MARRIAGE", "RECEPTION", "INVITATION", "GARLAND", "MANDAPAM", "LOUD SPEAKER",
            "FIGHT SCENE", "LOVE SONG", "ITEM DANCE", "COMEDY NOISE", "PUNCH DIALOGUE", "SLOW MOTION", "HERO ENTRY", "VILLAIN", "MOTHER SENTIMENT", "SISTER SENTIMENT"
        ]
    }
};

export const getRandomWord = (category: WordCategory = 'CLASSIC') => {
    const pack = WORD_PACKS[category] || WORD_PACKS['CLASSIC'];
    return pack.words[Math.floor(Math.random() * pack.words.length)];
};
