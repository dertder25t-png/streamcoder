export function expandWeekdaySpec(spec: string): Weekday[] {
    const weekdays: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    const result: Set<Weekday> = new Set();

    if (!spec) {
        throw new Error("Empty spec");
    }

    const tokens = spec.split(",").map(token => token.trim().toLowerCase());

    for (const token of tokens) {
        if (token.includes("-")) {
            const [start, end] = token.split("-");
            if (start.length !== 3 || end.length !== 3) {
                throw new Error(`Malformed range: ${token}`);
            }

            const startIndex = weekdays.indexOf(start);
            const endIndex = weekdays.indexOf(end);

            if (startIndex === -1 || endIndex === -1) {
                throw new Error(`Unknown token: ${token}`);
            }

            if (startIndex <= endIndex) {
                for (let i = startIndex; i <= endIndex; i++) {
                    result.add(weekdays[i]);
                }
            } else {
                for (let i = startIndex; i <= 6; i++) {
                    result.add(weekdays[i]);
                }
                for (let i = 0; i <= endIndex; i++) {
                    result.add(weekdays[i]);
                }
            }
        } else {
            if (token.length !== 3) {
                throw new Error(`Unknown token: ${token}`);
            }

            const index = weekdays.indexOf(token);
            if (index === -1) {
                throw new Error(`Unknown token: ${token}`);
            }

            result.add(token);
        }
    }

    return Array.from(result).sort((a, b) => weekdays.indexOf(a) - weekdays.indexOf(b));
}
