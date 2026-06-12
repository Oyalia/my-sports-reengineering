import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Paywall } from '@/components/premium/Paywall';

describe('Paywall Component', () => {
  it('renders the title and description correctly', () => {
    render(<Paywall title="Access Denied" description="You need premium" />);

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.getByText('You need premium')).toBeInTheDocument();
  });

  it('contains a link to the pricing page', () => {
    render(<Paywall title="Premium Required" description="Upgrade now" />);
    
    const link = screen.getByRole('link', { name: /Отримати доступ/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/pricing');
  });

  it('displays the premium feature badge', () => {
    render(<Paywall title="Locked" description="Locked content" />);
    
    expect(screen.getByText('Premium Feature')).toBeInTheDocument();
  });
});
