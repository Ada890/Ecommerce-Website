import {OptionSet, Product, Showcase} from "@/types/type.ts";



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


export const productOptions: Record<string, OptionSet> = {
    Fabrics: {
        colors: [],
        sizes: [],
    },
    Shirts: {
        colors: ['red', 'blue', 'green', 'black', 'white'],
        sizes: ['S', 'M', 'L', 'XL', '2XL'],
    },
    Pants: {
        colors: ['blue', 'black', 'khaki', 'grey'],
        sizes: ['28', '30', '32', '34', '36', '38', '40', '42'],
    },
    Kurta: {
        colors: ['maroon', 'cream', 'navy', 'olive'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    },
    Lungi: {
        colors: [],
        sizes: ['2M', '2.25M'],
    },
    Dhoti: {
        colors: [],
        sizes: ['4M', '4.5M', '8M', '9M']
    },
    'Nehru-jacket': {
        colors: ['red', 'blue', 'green', 'black', 'white'],
        sizes: ['S', 'M', 'L', 'XL', '2XL'],
    },

};
