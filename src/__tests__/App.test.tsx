import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('CIN & LLPIN Checker App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'light';
    window.history.replaceState(null, '', '#/');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders hero, disclaimer, input controls, empty state, and dynamic copyright year', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CIN & LLPIN/i);
    expect(screen.getByText(/Structural validation only/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Enter CINs and\/or LLPINs/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Validate$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Clear$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Copy Results$/i })).toBeDisabled();
    expect(screen.getByText(/Ready to decode CINs & LLPINs/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`©\\s*${new Date().getFullYear()}`))).toBeInTheDocument();
  });

  it('validates mixed inputs, displays accurate partial overlay, and filters results', () => {
    render(<App />);
    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);

    fireEvent.change(textarea, {
      target: {
        value: 'L22210MH1995PLC084781\n\naas-2513\nX74999ZZ2099XYZ000000',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));

    // Partial results overlay reflects honest outcome
    expect(screen.getByText('Partial Results')).toBeInTheDocument();
    expect(screen.getByText(/3 identifiers checked/i)).toBeInTheDocument();
    expect(screen.getByText(/1 blank line skipped/i)).toBeInTheDocument();

    // Filter to Invalid only
    const filterGroup = screen.getByRole('group', { name: /Filter results/i });
    fireEvent.click(within(filterGroup).getByRole('button', { name: /Invalid/i }));
    expect(screen.getAllByText('X74999ZZ2099XYZ000000').length).toBeGreaterThan(0);
    expect(screen.queryByText('Maharashtra (MH)')).not.toBeInTheDocument();

    // Return to All
    fireEvent.click(within(filterGroup).getByRole('button', { name: /All/i }));
    expect(screen.getAllByText('Maharashtra (MH)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Not encoded').length).toBeGreaterThan(0);
  });

  it('shows success overlay when all valid and failure overlay when all invalid', () => {
    render(<App />);
    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);

    fireEvent.change(textarea, { target: { value: 'L22210MH1995PLC084781' } });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));
    expect(screen.getByText('Validation Passed')).toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: 'NOT_VALID_ID' } });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));
    expect(screen.getByText('Validation Failed')).toBeInTheDocument();
    expect(screen.queryByText('Validation Passed')).not.toBeInTheDocument();
  });

  it('supports theme toggling and persists choice to localStorage', () => {
    render(<App />);
    const toggles = screen.getAllByRole('switch', { name: /Switch to dark mode/i });
    const toggle = toggles[0]!;
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem('cin-checker-theme')).toBe('dark');
    expect(screen.getAllByRole('switch', { name: /Switch to light mode/i })[0]).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('prevents accidental single-tap reset and supports accessible confirm-reset alternative', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Examples$/i }));
    expect(screen.getByText(/10 identifiers checked/i)).toBeInTheDocument();

    // Quick tap on Hold to Reset must NOT reset immediately
    const holdBtn = screen.getByRole('button', { name: /Hold to reset input and results/i });
    fireEvent.pointerDown(holdBtn, { button: 0, pointerType: 'mouse' });
    fireEvent.pointerUp(holdBtn);
    expect(screen.getByText(/10 identifiers checked/i)).toBeInTheDocument();

    // Accessible single-click confirm dialog resets cleanly
    fireEvent.click(screen.getByRole('button', { name: /Alternative reset confirmation/i }));
    expect(screen.getByRole('dialog', { name: /Confirm reset/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Reset/i }));

    expect(screen.getByLabelText(/Enter CINs and\/or LLPINs/i)).toHaveValue('');
    expect(screen.getByText(/Ready to decode CINs & LLPINs/i)).toBeInTheDocument();
  });

  it('loads example batch, copies results, navigates to Reference Guide, and returns via logo', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Examples$/i }));
    expect(screen.getByText(/10 identifiers checked/i)).toBeInTheDocument();

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Copy Results/i })[0]!);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/Copied 10 row\(s\) to clipboard/i)).toBeInTheDocument();

    // Switch to Reference Guide and search state code
    fireEvent.click(screen.getByRole('button', { name: /Reference Guide/i }));
    expect(
      screen.getByRole('heading', { name: /CIN Company Classification Codes/i }),
    ).toBeInTheDocument();
    const stateSearch = screen.getByLabelText(/Search state codes/i);
    fireEvent.change(stateSearch, { target: { value: 'Odisha' } });
    expect(screen.getByText('OD')).toBeInTheDocument();
    expect(screen.getByText('OR')).toBeInTheDocument();

    // Clickable logo returns to Validator homepage
    fireEvent.click(screen.getByRole('link', { name: /CIN & LLPIN Checker — Go to homepage/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CIN & LLPIN/i);
  });

  it('renders branded 404 page for unknown routes and navigates back cleanly', () => {
    window.history.replaceState(null, '', '#/missing-page');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404');
    expect(screen.getByText(/Entity not found in this registry/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Back to Validator/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/CIN & LLPIN/i);
  });

  it('escapes HTML/XSS payloads safely as plain text', () => {
    render(<App />);
    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    const xss = '<img src=x onerror=alert(1)>';
    fireEvent.change(textarea, { target: { value: xss } });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));

    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(screen.getAllByText(xss).length).toBeGreaterThan(0);
  });
});
