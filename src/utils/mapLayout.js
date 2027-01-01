// The geometry of the tea map: where a place falls on the screen, and how pins
// and names share a crowded one.
//
// A frame is { scale, x, y }: map units times `scale`, moved by `x` and `y`, are
// pixels. mapOutline.json is drawn in map units too, DETAIL steps to each, so
// `projected` must not change without redrawing it.
export const DETAIL = 200;
const SHRINK = Math.cos((28 * Math.PI) / 180);
const CLOSEST = 600;
const FARTHEST = 2;
const GATHERED = 9;

export const projected = (longitude, latitude) => [(longitude - 97) * SHRINK, 37 - latitude];

// The frame that shows [west, south, east, north] whole, with a margin around.
export const fitted = ([west, south, east, north], [width, height], margin) => {
    const [left, top] = projected(west, north);
    const [right, bottom] = projected(east, south);
    const scale = Math.min(
        (width - 2 * margin) / (right - left),
        (height - 2 * margin) / (bottom - top),
    );
    return {
        scale,
        x: width / 2 - (scale * (left + right)) / 2,
        y: height / 2 - (scale * (top + bottom)) / 2,
    };
};

export const zoomed = (frame, factor, [x, y]) => {
    const scale = Math.min(CLOSEST, Math.max(FARTHEST, frame.scale * factor));
    const ratio = scale / frame.scale;
    return { scale, x: x - (x - frame.x) * ratio, y: y - (y - frame.y) * ratio };
};

// Seen from far away, the teas of one country share one pin in the middle of
// them; a country with a single tea keeps that tea. Close up, every tea has its
// own pin.
export const gathered = (teas, scale) => {
    const alone = (tea) => ({ id: tea.id, teas: [tea], longitude: tea.longitude, latitude: tea.latitude });
    if (scale >= GATHERED) return teas.map(alone);
    return [...new Set(teas.map(({ country }) => country))].map((country) => {
        const group = teas.filter((tea) => tea.country === country);
        const middle = (side) => group.reduce((sum, tea) => sum + tea[side], 0) / group.length;
        return group.length === 1 ? alone(group[0])
            : { id: country, teas: group, longitude: middle('longitude'), latitude: middle('latitude') };
    });
};

// Pushes pins apart until their centres are `gap` pixels from each other. The
// true place stays in trueX and trueY. Each pin starts a hair away from it, in
// its own direction, or two teas from one village would have no way to part.
export const spread = (pins, gap, [width, height]) => {
    const moved = pins.map((pin, index) => ({
        ...pin,
        trueX: pin.x,
        trueY: pin.y,
        x: pin.x + Math.cos(index * 2.4) / 2,
        y: pin.y + Math.sin(index * 2.4) / 2,
    }));
    const inside = (value, limit) => Math.min(limit - gap / 2, Math.max(gap / 2, value));
    for (let round = 0; round < 300; round += 1) {
        let crowded = false;
        moved.forEach((one, index) => moved.slice(index + 1).forEach((two) => {
            const x = two.x - one.x;
            const y = two.y - one.y;
            const distance = Math.hypot(x, y) || 0.01;
            if (distance >= gap - 0.05) return;
            const push = (gap - distance) / 2 / distance;
            one.x -= x * push;
            one.y -= y * push;
            two.x += x * push;
            two.y += y * push;
            crowded = true;
        }));
        moved.forEach((pin) => {
            pin.x = inside(pin.x, width);
            pin.y = inside(pin.y, height);
        });
        if (!crowded) break;
    }
    return moved;
};

// Picks a free spot for each name, first come first served. `options` are boxes
// [left, top, right, bottom] in order of preference; the answer maps an id to
// the index of the chosen box, and a name with no free box is left out.
export const placed = (names, busy, [width, height]) => {
    const taken = [...busy];
    const free = ([left, top, right, bottom]) => left > 2 && top > 2
        && right < width - 2 && bottom < height - 2
        && !taken.some((box) => left < box[2] && right > box[0] && top < box[3] && bottom > box[1]);
    return names.reduce((spots, { id, options }) => {
        const index = options.findIndex(free);
        if (index === -1) return spots;
        taken.push(options[index]);
        return { ...spots, [id]: index };
    }, {});
};
