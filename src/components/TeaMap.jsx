import React, {
    useCallback, useLayoutEffect, useMemo, useRef, useState,
} from 'react';
import { Link } from 'react-router-dom';
import { LOCALE_TAG, useT } from '../i18n/index.js';
import {
    DETAIL, fitted, gathered, placed, projected, spread, zoomed,
} from '../utils/mapLayout.js';
import outline from '../utils/mapOutline.json';
import { teaPlaces } from '../utils/teaPlaces.js';
import { teaTypeBySlug, teaTypeShort } from '../utils/teaTypes.js';
import Header from './Header.jsx';
import PageMeta from './PageMeta.jsx';
import SiteFooter from './SiteFooter.jsx';

// The character on a pin names the tea type, so the type can be read without
// telling the colours apart.
const TYPES = [
    ['zelenyy-chay', '绿'],
    ['belyy-chay', '白'],
    ['zheltyy-chay', '黄'],
    ['ulun', '青'],
    ['krasnyy-chay', '红'],
    ['chernyy-chay', '黑'],
    ['puer', '普'],
];
const GLYPH = Object.fromEntries(TYPES);

// [west, south, east, north]
const WORLD = 'map.regionWorld';
const REGIONS = [
    [WORLD, [30, -18, 142, 46]],
    ['map.regionChina', [99, 21.8, 122.6, 35.2]],
    ['map.regionFujian', [116.2, 24.4, 120.8, 28.2]],
    ['map.regionEast', [115.4, 29.2, 121, 32]],
    ['map.regionSouthwest', [99, 23.2, 110.4, 31]],
    ['map.regionTaiwan', [119.6, 22.6, 122.4, 25.6]],
    ['map.regionJapan', [126.4, 33.4, 139.4, 36.6]],
    ['map.regionIndia', [75, 6, 97, 28.5]],
    ['map.regionSoutheast', [99, -8, 112, 22.5]],
    ['map.regionBlackSea', [38, 36, 51.5, 44.8]],
    ['map.regionAfrica', [33, -17, 39.5, 0.5]],
];
const BOUNDS = Object.fromEntries(REGIONS);
// The part of the map that opens for the teas of each country.
const HOME = {
    china: 'map.regionChina',
    taiwan: 'map.regionTaiwan',
    japan: 'map.regionJapan',
    korea: 'map.regionJapan',
    india: 'map.regionIndia',
    srilanka: 'map.regionIndia',
    nepal: 'map.regionIndia',
    vietnam: 'map.regionSoutheast',
    indonesia: 'map.regionSoutheast',
    georgia: 'map.regionBlackSea',
    russia: 'map.regionBlackSea',
    turkey: 'map.regionBlackSea',
    iran: 'map.regionBlackSea',
    kenya: 'map.regionAfrica',
    malawi: 'map.regionAfrica',
};
const CERTAINTY = { confirmed: 'map.confirmed', likely: 'map.likely', disputed: 'map.disputed' };
const NARROW = 520;

const written = (text, size) => [...text].reduce((sum, letter) => sum + (letter > '\u2e80' ? size : size * 0.6), 0);

/** The land, the borders and the rivers under the pins. */
const Outline = React.memo(function Outline() {
    return (
        <>
            {outline.neighbours.map((path) => <path key={path.slice(0, 40)} className="teamap__neighbour" d={path} />)}
            {outline.provinces.map(({ path }) => <path key={path.slice(0, 40)} className="teamap__province" d={path} />)}
            {outline.rivers.map((path) => <path key={path.slice(0, 40)} className="teamap__river" d={path} />)}
        </>
    );
});

/** Everything known about one tea, in the reader's language. */
function TeaCard({ tea }) {
    const { t, url, locale } = useT();
    const text = tea[locale];

    return (
        <article className="teamap__card" aria-live="polite">
            <h2 className="teamap__name">{text.name}</h2>
            {locale !== 'zh' && <p className="teamap__original" lang={LOCALE_TAG.zh}>{tea.zh.name}</p>}
            <dl className="teamap__facts">
                <dt>{t('map.type')}</dt>
                <dd><Link to={url(`/blog/type/${tea.type}`)}>{teaTypeShort(teaTypeBySlug(tea.type), locale)}</Link></dd>
                <dt>{t('map.created')}</dt>
                <dd>{text.created}</dd>
                <dt>{t('map.place')}</dt>
                <dd>{text.place}</dd>
                <dt>{t('map.certainty')}</dt>
                <dd>{t(CERTAINTY[tea.certainty])}</dd>
            </dl>
            <p className="teamap__story">{text.story}</p>
            <a href={tea.source} target="_blank" rel="noopener noreferrer">{t('map.source')}</a>
        </article>
    );
}

/** The drawn map with its pins; it knows how to be moved, not what is chosen. */
function MapView({
    teas, chosen, region, onRegion, onChoose,
}) {
    const { t, locale } = useT();
    const [size, setSize] = useState([720, 520]);
    const [moved, setMoved] = useState(null);
    const box = useRef(null);
    const fingers = useRef(new Map());
    const dragged = useRef(false);
    const narrow = size[0] < NARROW;
    const frame = useMemo(
        () => (region ? fitted(BOUNDS[region], size, region === WORLD || region === 'map.regionChina' ? 20 : 48) : moved),
        [region, size, moved],
    );
    const groups = useMemo(() => gathered(teas, frame.scale), [teas, frame.scale]);
    const far = groups.some((group) => group.teas.length > 1);
    const radius = (narrow ? 9 : 12) + (far ? 2 : 0);

    useLayoutEffect(() => {
        const measured = () => {
            const { clientWidth, clientHeight } = box.current;
            if (clientWidth && clientHeight) setSize([clientWidth, clientHeight]);
        };
        measured();
        window.addEventListener('resize', measured);
        return () => window.removeEventListener('resize', measured);
    }, []);

    // Two fingers send several events before the map is drawn again, so each step
    // continues from the last one asked for, not from the last one drawn.
    const latest = useRef(frame);
    latest.current = frame;
    const move = useCallback((change) => {
        latest.current = change(latest.current);
        setMoved(latest.current);
        onRegion('');
    }, [onRegion]);

    const pins = useMemo(() => spread(groups.map((group) => {
        const [x, y] = projected(group.longitude, group.latitude);
        return {
            ...group,
            name: group.teas.length > 1 ? t(`map.country.${group.id}`) : group.teas[0][locale].name,
            x: x * frame.scale + frame.x,
            y: y * frame.scale + frame.y,
        };
    }).filter(({ x, y }) => x > 0 && y > 0 && x < size[0] && y < size[1]), 2 * radius + 3, size), [groups, frame, size, radius, t, locale]);

    const names = useMemo(() => {
        const ordered = [...pins].sort((one, two) => (two.id === chosen) - (one.id === chosen));
        const provinces = outline.provinces.filter((province) => !far && province[locale]).map((province) => {
            const [x, y] = projected(province.longitude, province.latitude);
            return { text: province[locale], x: x * frame.scale + frame.x, y: y * frame.scale + frame.y };
        });
        const shifts = [0, 16, -16, 32, -32];
        const spots = placed([
            ...ordered.map(({ id, name, x, y }) => {
                const width = written(name, 12) + 6;
                const side = radius + 4;
                return {
                    id,
                    options: [
                        [x + side, y - 9, x + side + width, y + 8],
                        [x - side - width, y - 9, x - side, y + 8],
                        [x - width / 2, y - side - 16, x + width / 2, y - side],
                        [x - width / 2, y + side, x + width / 2, y + side + 16],
                    ],
                };
            }),
            ...provinces.map(({ text, x, y }) => ({
                id: text,
                options: shifts.map((shift) => {
                    const half = written(text, 11) / 2 + 4;
                    return [x - half, y + shift - 8, x + half, y + shift + 8];
                }),
            })),
        ], [
            ...pins.map(({ x, y }) => [x - radius - 1, y - radius - 1, x + radius + 1, y + radius + 1]),
            [size[0] - 124, size[1] - 68, size[0], size[1]],
        ], size);
        return {
            teas: pins.filter(({ id }) => spots[id] !== undefined).map(({ id, name, x, y }) => ({
                id,
                text: name,
                ...[
                    { x: x + radius + 6, y: y + 4, anchor: 'start' },
                    { x: x - radius - 6, y: y + 4, anchor: 'end' },
                    { x, y: y - radius - 8, anchor: 'middle' },
                    { x, y: y + radius + 16, anchor: 'middle' },
                ][spots[id]],
            })),
            provinces: provinces.filter(({ text }) => spots[text] !== undefined)
                .map((province) => ({ ...province, y: province.y + shifts[spots[province.text]] + 4 })),
        };
    }, [pins, chosen, locale, frame, size, radius, far]);

    const pressed = (event) => {
        if (fingers.current.size === 0) dragged.current = false;
        fingers.current.set(event.pointerId, [event.clientX, event.clientY]);
    };

    const slid = (event) => {
        const last = fingers.current.get(event.pointerId);
        if (!last) return;
        const point = [event.clientX, event.clientY];
        const other = [...fingers.current].find(([id]) => id !== event.pointerId);
        const step = Math.hypot(point[0] - last[0], point[1] - last[1]);
        if (!dragged.current && !other && step < 6) return;
        dragged.current = true;
        box.current.setPointerCapture(event.pointerId);
        fingers.current.set(event.pointerId, point);
        if (other) {
            const [, still] = other;
            const { left, top } = box.current.getBoundingClientRect();
            const before = Math.hypot(last[0] - still[0], last[1] - still[1]) || 1;
            const after = Math.hypot(point[0] - still[0], point[1] - still[1]) || 1;
            move((now) => zoomed(now, after / before, [still[0] - left, still[1] - top]));
        } else {
            move(({ scale, x, y }) => ({ scale, x: x + point[0] - last[0], y: y + point[1] - last[1] }));
        }
    };

    const released = (event) => fingers.current.delete(event.pointerId);
    const middle = [size[0] / 2, size[1] / 2];

    return (
        <div className="teamap__frame">
            <svg ref={box} role="group" aria-label={t('map.label')}
                className={region === WORLD ? 'teamap__view' : 'teamap__view teamap__view_free'}
                onPointerDown={pressed} onPointerMove={slid}
                onPointerUp={released} onPointerCancel={released}>
                <g transform={`translate(${frame.x} ${frame.y}) scale(${frame.scale / DETAIL})`}><Outline /></g>
                <g aria-hidden="true">
                    {names.provinces.map(({ text, x, y }) => (
                        <text key={text} className="teamap__region" x={x} y={y}>{text}</text>
                    ))}
                    {pins.filter(({ x, y, trueX, trueY }) => Math.hypot(x - trueX, y - trueY) > 4)
                        .map(({ id, x, y, trueX, trueY }) => (
                            <g key={id}>
                                <line className="teamap__lead" x1={trueX} y1={trueY} x2={x} y2={y} />
                                <circle className="teamap__spot" cx={trueX} cy={trueY} r="2.5" />
                            </g>
                        ))}
                </g>
                {pins.map(({ id, teas: [tea, ...others], name, x, y }) => {
                    const opened = () => (others.length ? onRegion(HOME[tea.country]) : onChoose(tea.id));
                    return (
                        <g key={id} role="button" tabIndex="0"
                            aria-label={others.length ? t('map.shared', { country: name, n: others.length + 1 }) : name}
                            aria-pressed={others.length ? undefined : id === chosen}
                            className={others.length ? 'teamap__pin teamap__pin_shared'
                                : `teamap__pin teamap__pin_${tea.type} teamap__pin_${tea.certainty}`}
                            onClick={() => { if (!dragged.current) opened(); }}
                            onKeyDown={(event) => {
                                if (event.key !== 'Enter' && event.key !== ' ') return;
                                event.preventDefault();
                                opened();
                            }}>
                            <circle className="teamap__touch" cx={x} cy={y} r={radius + 4} />
                            <circle className="teamap__disc" cx={x} cy={y} r={radius} />
                            <text className="teamap__glyph" x={x} y={y} fontSize={radius} dy="0.35em">
                                {others.length ? others.length + 1 : GLYPH[tea.type]}
                            </text>
                        </g>
                    );
                })}
                <g aria-hidden="true">
                    {names.teas.map(({ id, text, x, y, anchor }) => (
                        <text key={id} className="teamap__label" x={x} y={y} textAnchor={anchor}>{text}</text>
                    ))}
                </g>
            </svg>
            <div className="teamap__zoom">
                <button type="button" aria-label={t('map.zoomIn')} onClick={() => move((now) => zoomed(now, 1.6, middle))}>+</button>
                <button type="button" aria-label={t('map.zoomOut')} onClick={() => move((now) => zoomed(now, 1 / 1.6, middle))}>−</button>
            </div>
        </div>
    );
}

/** The public page that shows where famous teas were created. */
function TeaMap() {
    const { t, locale } = useT();
    const [chosen, setChosen] = useState('da-hong-pao');
    const [hidden, setHidden] = useState([]);
    const [region, setRegion] = useState(WORLD);
    const teas = useMemo(() => teaPlaces.filter((tea) => !hidden.includes(tea.type)), [hidden]);
    const toggled = (type) => setHidden((types) => (
        types.includes(type) ? types.filter((other) => other !== type) : [...types, type]
    ));
    const found = (tea) => {
        setChosen(tea.id);
        setHidden((types) => types.filter((type) => type !== tea.type));
        setRegion(HOME[tea.country]);
        document.getElementById('teamap').scrollIntoView?.({ behavior: 'smooth' });
    };

    return (
        <>
            <PageMeta title={t('map.title')} description={t('map.description')} path="/map" />
            <Header />
            <main className="teamap">
                <h1 className="landing__title">{t('map.title')}</h1>
                <p className="landing__lead">{t('map.lead')}</p>

                <div id="teamap" className="teamap__row" role="group" aria-label={t('map.regions')}>
                    {REGIONS.map(([key]) => (
                        <button key={key} type="button" className="teamap__chip" aria-pressed={region === key}
                            onClick={() => setRegion(key)}>
                            {t(key)}
                        </button>
                    ))}
                </div>
                <div className="teamap__row" role="group" aria-label={t('map.types')}>
                    {TYPES.map(([type, glyph]) => (
                        <button key={type} type="button" className="teamap__chip teamap__chip_type"
                            aria-pressed={!hidden.includes(type)} onClick={() => toggled(type)}>
                            <span className={`teamap__key teamap__key_${type}`} aria-hidden="true">{glyph}</span>
                            {teaTypeShort(teaTypeBySlug(type), locale)}
                        </button>
                    ))}
                </div>

                <div className="teamap__board">
                    <MapView teas={teas} chosen={chosen} region={region} onRegion={setRegion} onChoose={setChosen} />
                    <TeaCard tea={teaPlaces.find((tea) => tea.id === chosen)} />
                </div>
                <p className="teamap__note">{t('map.legend')}</p>

                <h2 className="landing__subtitle" id="teamap-list">{t('map.list')}</h2>
                <ul className="teamap__list" aria-labelledby="teamap-list">
                    {teaPlaces.map((tea) => (
                        <li key={tea.id}>
                            <button type="button" onClick={() => found(tea)}>{tea[locale].name}</button>
                            <span>{tea[locale].created} · {tea[locale].place}</span>
                        </li>
                    ))}
                </ul>
                <p className="teamap__note">{t('map.credits')}</p>
            </main>
            <SiteFooter />
        </>
    );
}

export default TeaMap;
