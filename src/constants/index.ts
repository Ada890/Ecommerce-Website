import { type Product, type ProductOptions, type Showcase} from "@/types/type.ts";



export const initialProduct: Product = {
    title: '',
    description: '',
    price: 0,
    tags: [],
    imageUrl: [],
    category: '',
    subCategories: [],
    time: '',
    date: new Date().toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
    }),
    outOfStock: false,
    comingSoon: false,
}


// your data in Hero Section
export const products: Showcase[] = [
    { icon: '👕', label: 'Shirt',               category: 'shirts'          },
    { icon: '👖', label: 'Pant',                category: 'pants'           },
    { icon: '🧥', label: 'Kurta',               category: 'kurta'           },
    { icon: '⚪', label: 'Dhoti',               category: 'dhoti'           },
    { icon: '🩳', label: 'Lungi',               category: 'lungi'           },
    { icon: '⬜', label: 'Towel',               category: 'towel'           },
    { icon: '🛏️', label: 'Bedsheet',            category: 'bedsheet'        },

    { icon: '🧥', label: 'Nehru jacket',           category: 'nehru-jacket'       },
    { icon: '🇮🇳', label: 'National flag',          category: 'national-flag'      },
    { icon: '🛌🏻', label: 'Pillow/cover',           category: 'pillow-cover'       },
    { icon: '🕳', label: 'Floor Mats',             category: 'floor-mats'         },
    { icon: '🍯', label: 'Honey',                  category: 'honey'              },
    { icon: '🚗', label: 'Car seater set',         category: 'car-seater-set'     },
    { icon: '🦟', label: 'Mosquito net',           category: 'mosquito-net'       },
    { icon: '🪄', label: 'Agarbatti',              category: 'agarbatti'          },
    { icon: '🧣', label: 'Solapuri Chadar',        category: 'solapuri-chadar'    },
    { icon: '🧣', label: 'Shawl',                  category: 'shawl'              },
    { icon: '🥛', label: 'Jamkhana',               category: 'jamkhana'           },
    { icon: '🛌', label: 'Blanket',                category: 'blanket'            },
    { icon: '🟫', label: 'Sleeping Mats',          category: 'mats'               },
    { icon: '🧣', label: 'Samman shawl',           category: 'samman-shawl'       },
    { icon: '📿', label: 'Haar',                   category: 'haar'               },
    // { icon: '🍬', label: 'Petha set',              category: 'petha-set'          },
    { icon: '🧻', label: 'Handkerchief',           category: 'handkerchief'       },
    { icon: '🧣', label: 'Angvastram',             category: 'angvastram'         },
    { icon: '👜', label: 'Handbags',               category: 'handbags'           },
    { icon: '🎁', label: 'Gift pack',              category: 'gift-pack'          },
    { icon: '🧼', label: 'Soap, toothpaste, perfumes', category: 'essentials'     },
    { icon: '🪵', label: 'Sandalwood /Chanadan',             category: 'sandalwood'         },
];

export const fabrics: Showcase[] = [
    { icon: '🧵', label: 'Khadi',  category: 'fabrics', subCategory: 'khadi'  },
    { icon: '🪡', label: 'Lenin',  category: 'fabrics', subCategory: 'lenin'  },
    { icon: '🧣', label: 'Silk',   category: 'fabrics', subCategory: 'silk'   },
    { icon: '🧶', label: 'Cotton', category: 'fabrics', subCategory: 'cotton' },
    { icon: '🐑', label: 'Wool', category: 'fabrics', subCategory: 'wool' },
    { icon: '🍃', label: 'Polyester', category: 'fabrics', subCategory: 'Polyester' },
];

export const productOptions: ProductOptions = {
    Shirts: {
        sizes: [
            { primary: 'XS', secondary: '36', value: 36, unit: 'piece' },
            { primary: 'S', secondary: '38', value: 38, unit: 'piece' },
            { primary: 'M', secondary: '40', value: 40, unit: 'piece' },
            { primary: 'L', secondary: '42', value: 42, unit: 'piece' },
            { primary: 'XL', secondary: '44', value: 44, unit: 'piece' },
            { primary: '2XL', secondary: '46', value: 46, unit: 'piece' },
        ],
        types: ['Full Sleeve', 'Half Sleeve'],
    },
    Kurta:  {
        sizes: [
            { primary: 'XS', secondary: '36', value: 36, unit: 'piece' },
            { primary: 'S', secondary: '38', value: 38, unit: 'piece' },
            { primary: 'M', secondary: '40', value: 40, unit: 'piece' },
            { primary: 'L', secondary: '42', value: 42, unit: 'piece' },
            { primary: 'XL', secondary: '44', value: 44, unit: 'piece' },
            { primary: '2XL', secondary: '46', value: 46, unit: 'piece' },
        ],
        types: ['Full Sleeve', 'Half Sleeve'],
    },

    Pants: {
        sizes: [28, 30, 32, 34, 36, 38, 40, 42].map(n => ({
            primary: `${n}`,
            value: n,
            unit: 'piece',
        })),
    },

    Dhoti: {
        sizes: [
            { primary: '4 M',secondary: 'Single', value: 4, unit: 'meter' },
            { primary: '4.5 M',secondary: 'Single', value: 4.5, unit: 'meter' },
            { primary: '8 M',secondary: 'Double', value: 8, unit: 'meter' },
            { primary: '9 M',secondary: 'Double', value: 9, unit: 'meter' },
        ],
    },

    Lungi: {
        sizes: [
            { primary: '2 M', value: 2, unit: 'meter' },
            { primary: '2.25 M', value: 2.25, unit: 'meter' },
            { primary: '2.5 M', value: 2.5, unit: 'meter' },
        ],
    },

    Towel: {
        sizes: [
            { primary: 'Small', unit: 'inch' },
            { primary: 'Medium',secondary: '30 x 60', unit: 'inch' },
            { primary: 'Large',secondary: '36 x 72', unit: 'inch' },
        ],
    },

    Bedsheet: {
        sizes: [
            { primary: 'Single Bed', secondary: '60 x 90', value: 60 * 90, unit: 'inch' },
            { primary: 'Medium Bed', secondary: '70 x 90', value: 70 * 90, unit: 'inch' },
            { primary: 'Large Bed', secondary: '90 x 100', value: 90 * 100, unit: 'inch' },
        ],
    },

    'Nehru-jacket': {
        sizes: [
            { primary: 'XS', secondary: '36', value: 36, unit: 'piece' },
            { primary: 'S', secondary: '38', value: 38, unit: 'piece' },
            { primary: 'M', secondary: '40', value: 40, unit: 'piece' },
            { primary: 'L', secondary: '42', value: 42, unit: 'piece' },
            { primary: 'XL', secondary: '44', value: 44, unit: 'piece' },
            { primary: '2XL', secondary: '46', value: 46, unit: 'piece' },
        ],
    },

    'National-flag': {
        sizes: [
            { primary: '1.5 x 2 ft', unit: 'feet' },
            { primary: '2 x 3 ft', unit: 'feet' },
            { primary: '3 x 4 ft', unit: 'feet' },
        ],
    },
    Jamkhana: {
        sizes: [
            { primary: 'Single', unit: 'piece' },
            { primary: 'Medium', unit: 'piece' },
            { primary: 'Double', unit: 'piece' },
        ],
    },

    Honey: {
        sizes: [
            { primary: '50 gm', value: 50, unit: 'gram' },
            { primary: '100 gm', value: 100, unit: 'gram' },
            { primary: '500 gm', value: 500, unit: 'gram' },
            { primary: '1000 gm', value: 1000, unit: 'gram' },
        ],
    },

    'Mosquito-net': {
        sizes: [
            { primary: '3 x 6 ft', unit: 'feet' },
            { primary: '4.6 x 6.5 ft', unit: 'feet' },
            { primary: '6.5 x 6.5 ft', unit: 'feet' },
        ],
    },

    'Solapuri-chadar': {
        sizes: [
            { primary: 'Single', unit: 'piece' },
            { primary: 'Medium', unit: 'piece' },
            { primary: 'Double', unit: 'piece' },
        ],
    },

    Handkerchief: {
        sizes: [
            { primary: 'Single', secondary: '16 x 16″', unit: 'inch' },
            { primary: 'Medium', secondary: '18 x 18″', unit: 'inch' },
            { primary: 'Large', secondary: '21 x 4″', unit: 'inch' },
            { primary: 'XL', secondary: '24 x 24″', unit: 'inch' },
        ],
    },
}


export const DEFAULT_NUMBER = '9353571832';
export const DEFAULT_MESSAGE = 'Hi, I have a query about your products.';