// Handling case-insensitivity while preserving original casing
// Overwriting a header with different casing should update the casing in toRecord
// delete(name) should remove the header regardless of case and return true if it existed
// get("content-type") and has("CONTENT-TYPE") should locate the same header

export function createHeaderMap(entries?: Iterable<[string, string]>) {
    const headers: { [key: string]: string } = {};
    const originalCasing: { [key: string]: string } = {};

    const get = (name: string): string | undefined => {
        return headers[name.toLowerCase()];
    };

    const set = (name: string, value: string): void => {
        const lowerName = name.toLowerCase();
        headers[lowerName] = value;
        originalCasing[lowerName] = name;
    };

    const has = (name: string): boolean => {
        return name.toLowerCase() in headers;
    };

    const deleteName = (name: string): boolean => {
        const lowerName = name.toLowerCase();
        if (lowerName in headers) {
            delete headers[lowerName];
            delete originalCasing[lowerName];
            return true;
        }
        return false;
    };

    const toRecord = (): { [key: string]: string } => {
        const record: { [key: string]: string } = {};
        for (const key of Object.keys(headers)) {
            record[originalCasing[key]] = headers[key];
        }
        return record;
    };

    if (entries) {
        for (const [name, value] of entries) {
            set(name, value);
        }
    }

    return { get, set, has, delete: deleteName, toRecord };
}
