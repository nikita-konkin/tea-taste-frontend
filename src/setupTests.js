// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

// Pages arrive on demand, and on a busy machine the first one can take longer
// than the second that the library waits by default.
configure({ asyncUtilTimeout: 4000 });
