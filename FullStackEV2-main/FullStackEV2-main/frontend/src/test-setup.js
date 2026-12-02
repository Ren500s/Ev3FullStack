import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { JSDOM } from 'jsdom';
// Instancia aislada para evitar el localStorage experimental del proceso Node.
const storageWindow = new JSDOM('', { url: 'http://localhost/' }).window;
vi.stubGlobal('localStorage', storageWindow.localStorage);
vi.stubGlobal('Storage', storageWindow.Storage);
beforeEach(() => localStorage.clear());
afterEach(cleanup);
