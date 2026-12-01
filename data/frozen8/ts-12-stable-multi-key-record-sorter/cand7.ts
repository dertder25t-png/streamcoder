function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    return [...items].sort((a, b) => {
        for (const { key, direction = "asc" } of specs) {
            const valA = a[key];
            const valB = b[key];

            if (valA < valB) return direction === "asc" ? -1 : 1;
            if (valA > valB) return direction === "asc" ? 1 : -1;
        }
        return 0;
    });
}

export { sortRecordsByKeys };
