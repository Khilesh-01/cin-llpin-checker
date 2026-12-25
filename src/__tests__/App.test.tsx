import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('CIN & LLPIN Checker App', () => {
  it('renders header, disclaimer banner, input controls, and empty state', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /CIN & LLPIN Checker/i })).toBeInTheDocument();
    expect(screen.getByText(/Structural validation only/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Enter CINs and\/or LLPINs/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Validate$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Clear$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Copy Results$/i })).toBeDisabled();
    expect(screen.getByText(/Ready to validate CINs and LLPINs/i)).toBeInTheDocument();
  });

  it('validates mixed CIN and LLPIN inputs and displays decoded results and filters', () => {
    render(<App />);
    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);

    fireEvent.change(textarea, {
      target: {
        value: 'L22210MH1995PLC084781\n\naas-2513\nX74999ZZ2099XYZ000000',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Validate$/i }));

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

  it('loads example batch, supports Clear and Reset, and navigates to Reference Guide', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Examples$/i }));
    expect(screen.getByText(/10 identifiers checked/i)).toBeInTheDocument();

    // Copy results works with mocked clipboard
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

    // Reset returns to clean validator empty state
    fireEvent.click(screen.getByRole('button', { name: /Validator/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Reset$/i }));
    expect(screen.getByLabelText(/Enter CINs and\/or LLPINs/i)).toHaveValue('');
    expect(screen.getByText(/Ready to validate CINs and LLPINs/i)).toBeInTheDocument();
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
