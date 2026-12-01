function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    return [...items].sort((a, b) => {
        for (const { key, direction = "asc" } of specs) {
            const aValue = a[key];
            const bValue = b[key];

            if (aValue === bValue) continue;

            let comparison: number;
            if (typeof aValue === "string" || typeof aValue === "number" || typeof aValue === "boolean") {
                comparison = aValue < bValue ? -1 : 1;
                if (direction === "desc") comparison = -comparison;
            } else {
                throw new Error("Unsupported property type");
            }

            return comparison;
        }

        // Preserve original order if all keys are equal
        return items.indexOf(a) - items.indexOf(b);
    });
}

export { sortRecordsByKeys };
