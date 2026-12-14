export type Book = {
    id: string;
    title: string;
    author: string;
    isbn?: string;
    genre?: string;
    publishedYear: number;
    available: boolean;
    copies?: number;
}

export type NewBook = {
    title: string;
    author: string;
    isbn?: string;
    genre?: string;
    publishedYear: number;
    available: boolean;
    copies?: number;
}
