import React, { useRef, useEffect, useState } from 'react';

/**
 * AutoFitText component
 * Scales down text to fit within its container.
 * 
 * @param {string} text - The text to display
 * @param {string} className - formatting classes (width, color, etc.)
 * @param {number} minFontSize - Minimum font size in px before truncating (default 10)
 * @param {number} maxFontSize - Maximum/Initial font size in px (default 24)
 * @param {number} step - Step to reduce font size (default 0.5)
 */
const AutoFitText = ({
    text,
    className = '',
    minFontSize = 10,
    maxFontSize = 24,
    step = 0.5,
    tag = 'div'
}) => {
    const containerRef = useRef(null);
    const [fontSize, setFontSize] = useState(maxFontSize);
    const [isTruncated, setIsTruncated] = useState(false);

    useEffect(() => {
        const checkOverflow = () => {
            const el = containerRef.current;
            if (!el) return;

            // Reset to max to measure
            el.style.fontSize = `${maxFontSize}px`;
            el.style.whiteSpace = 'nowrap';

            let currentSize = maxFontSize;

            // While overlapping width
            while (el.scrollWidth > el.clientWidth && currentSize > minFontSize) {
                currentSize -= step;
                el.style.fontSize = `${currentSize}px`;
            }

            // If still overflowing at min size, truncate
            if (el.scrollWidth > el.clientWidth) {
                setIsTruncated(true);
            } else {
                setIsTruncated(false);
            }

            setFontSize(currentSize);
        };

        checkOverflow();
        // Re-check on window resize (optional but good for responsiveness)
        window.addEventListener('resize', checkOverflow);
        return () => window.removeEventListener('resize', checkOverflow);

    }, [text, maxFontSize, minFontSize, step, className]);

    const Tag = tag;

    return (
        <Tag
            ref={containerRef}
            className={`${className} ${isTruncated ? 'truncate' : ''}`}
            style={{ fontSize: `${fontSize}px`, whiteSpace: 'nowrap' }}
            title={isTruncated ? text : ''}
        >
            {text}
        </Tag>
    );
};

export default AutoFitText;
