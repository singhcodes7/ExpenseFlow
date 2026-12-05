import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ChangePassword from './Changepassword';
import { vi } from 'vitest';

// Get the global mock from setupTests
const mockFetch = global.fetch;

const mockOnBack = vi.fn();
const mockOnPasswordChanged = vi.fn();

describe('ChangePassword Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly', () => {
    render(<ChangePassword onBack={mockOnBack} onPasswordChanged={mockOnPasswordChanged} />);

    expect(screen.getByText('Change password')).toBeInTheDocument();
    expect(screen.getByLabelText('Current password')).toBeInTheDocument();
    expect(screen.getByLabelText('New password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm new password')).toBeInTheDocument();
    expect(screen.getByText('Update password')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('shows error when passwords do not match', () => {
    render(<ChangePassword onBack={mockOnBack} onPasswordChanged={mockOnPasswordChanged} />);

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'newpassword123' } });
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'differentpassword' } });

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
  });

  it('shows password strength indicator', () => {
    render(<ChangePassword onBack={mockOnBack} onPasswordChanged={mockOnPasswordChanged} />);

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'weak' } });
    expect(screen.getByText('Password strength: weak')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Medium123' } });
    expect(screen.getByText('Password strength: medium')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Strong123!' } });
    expect(screen.getByText('Password strength: strong')).toBeInTheDocument();
  });

  it('submits form when passwords match and are strong', async () => {
    // Mock successful API response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Password changed successfully' })
    });

    render(<ChangePassword onBack={mockOnBack} onPasswordChanged={mockOnPasswordChanged} />);

    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'currentpassword123' } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'newpassword123!' } });
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'newpassword123!' } });

    fireEvent.click(screen.getByText('Update password'));

    await waitFor(() => {
      expect(screen.getByText('Password changed successfully')).toBeInTheDocument();
      expect(mockOnPasswordChanged).toHaveBeenCalled();
    });
  });

  it('shows error when API request fails', async () => {
    // Mock failed API response
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Unable to change password. Please try again.' })
    });

    render(<ChangePassword onBack={mockOnBack} onPasswordChanged={mockOnPasswordChanged} />);

    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'currentpassword123' } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'newpassword123!' } });
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'newpassword123!' } });

    fireEvent.click(screen.getByText('Update password'));

    await waitFor(() => {
      expect(screen.getByText('Unable to change password. Please try again.')).toBeInTheDocument();
    });
  });
});