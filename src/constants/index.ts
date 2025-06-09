import {Product, Showcase} from "@/types/type.ts";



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
    { icon: '👕', label: 'Shirt', category: 'shirts' },
    { icon: '👖', label: 'Pant',  category: 'pants'  },
    { icon: '🧥', label: 'Kurta', category: 'kurtas' },
    { icon: '👘', label: 'Dhoti', category: 'dhotis' },
    { icon: '👳‍♂️', label: 'Lungi', category: 'lungi'},
    { icon: '⬜', label: 'Towel', category: 'towel'},
];
export const fabrics: Showcase[] = [
    { icon: '🧵', label: 'Khadi',  category: 'fabrics', subCategory: 'khadi'  },
    { icon: '🪡', label: 'Lenin',  category: 'fabrics', subCategory: 'lenin'  },
    { icon: '🧣', label: 'Silk',   category: 'fabrics', subCategory: 'silk'   },
    { icon: '🧶', label: 'Cotton', category: 'fabrics', subCategory: 'cotton' },
    { icon: '🐑', label: 'Wool', category: 'fabrics', subCategory: 'wool' },
    { icon: '🍃', label: 'Polyester', category: 'fabrics', subCategory: 'Polyester' },
];
