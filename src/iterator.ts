
export class IndexedArrayIterator<T>  {
    private readonly iterator: ArrayIterator<T>;
    private _index: number;

    constructor(iterator: ArrayIterator<T>, index: number = 0) {
        this.iterator = iterator;
        this._index = index; // An option to specify offset - basically to use another iterator to set this one absolute index
    }

    next(): IteratorResult<T> {
        const result = this.iterator.next();
        if (!result.done) {
            this._index++;
        }

        return result;
    }

    public get index(): number {
        return this._index;
    }
}

