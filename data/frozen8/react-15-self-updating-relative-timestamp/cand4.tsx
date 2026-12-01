import React, { useEffect, useState } from 'react';

interface TimeAgoLabelProps {
    timestampMs: number;
    now?: () => number;
}

const TimeAgoLabel: React.FC<TimeAgoLabelProps> = ({ timestampMs, now = Date.now }) => {
    const [timeAgo, setTimeAgo] = useState<string>('');

    useEffect(() => {
        const calculateTimeAgo = () => {
            const diffMs = now() - timestampMs;
            if (diffMs < 60000) {
                setTimeAgo('just now');
            } else if (diffMs < 3600000) {
                setTimeAgo(`${Math.floor(diffMs / 60000)}m ago`);
            } else {
                setTimeAgo(`${Math.floor(diffMs / 3600000)}h ago`);
            }
        };

        const intervalId = setInterval(calculateTimeAgo, 30000);
        calculateTimeAgo();

        return () => clearInterval(intervalId);
    }, [timestampMs, now]);

    return <time dateTime={new Date(timestampMs).toISOString()}>{timeAgo}</time>;
};

export { TimeAgoLabel };
