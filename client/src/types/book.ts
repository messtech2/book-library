export type Book = {
    id: string;
    title: string;
    author: string;
    isbn?: string;
    genre?: string;
    publishedYear: number;
    available: boolean;
}

export type NewBook = {
    title: string;
    author: string;
    isbn?: string;
    genre?: string;
    publishedYear: number;
    available: boolean;
}