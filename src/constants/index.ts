import {Product} from "@/types/type.ts";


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
