import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import PageCount from '../PageCount.jsx';

const Jump = ({ to }) => {
    const navigate = useNavigate();
    return <button onClick={() => navigate(to)}>jump</button>;
};

const counter = () => {
    const paths = [];
    window.goatcounter = { count: ({ path }) => paths.push(path) };
    return paths;
};

test('a page change reports the new path to GoatCounter', () => {
    const paths = counter();
    const path = `/blog/da-hun-pao-${Math.random().toString(16).slice(2, 12)}?page=${Math.ceil(Math.random() * 9)}`;
    render(<MemoryRouter initialEntries={['/en/blog']}><PageCount /><Jump to={path} /></MemoryRouter>);
    fireEvent.click(screen.getByText('jump'));
    expect(paths).toEqual([path]);
});

test('the page the visitor arrived on is not counted twice', () => {
    const paths = counter();
    render(<MemoryRouter initialEntries={[`/zh/blog/type/${Math.random().toString(36).slice(2)}`]}><PageCount /></MemoryRouter>);
    expect(paths).toEqual([]);
});

test('a blocked counter script does not break navigation', () => {
    delete window.goatcounter;
    render(<MemoryRouter initialEntries={['/']}><PageCount /><Jump to="/sign-in" /></MemoryRouter>);
    expect(() => fireEvent.click(screen.getByText('jump'))).not.toThrow();
});
