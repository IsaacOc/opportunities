import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ListPagination } from './ListPagination';

const hrefFor = (p: number) => `/jobs/?page=${p}`;

describe('ListPagination', () => {
  it('renders crawlable links and marks the current page', () => {
    render(
      <ListPagination page={1} pageSize={25} total={100} onPageChange={vi.fn()} hrefFor={hrefFor} />
    );
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '/jobs/?page=3');
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute(
      'href',
      '/jobs/?page=2'
    );
    // No previous link on page 1.
    expect(screen.queryByRole('link', { name: 'Previous page' })).toBeNull();
  });

  it('handles a plain click in place', () => {
    const onPageChange = vi.fn();
    render(
      <ListPagination
        page={3}
        pageSize={25}
        total={100}
        onPageChange={onPageChange}
        hrefFor={hrefFor}
      />
    );
    fireEvent.click(screen.getByRole('link', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    fireEvent.click(screen.getByRole('link', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    fireEvent.click(screen.getByRole('link', { name: 'Page 1' }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });

  it('lets modified clicks open a new tab', () => {
    const onPageChange = vi.fn();
    render(
      <ListPagination
        page={1}
        pageSize={25}
        total={100}
        onPageChange={onPageChange}
        hrefFor={hrefFor}
      />
    );
    fireEvent.click(screen.getByRole('link', { name: 'Page 2' }), { ctrlKey: true });
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('has no Next on the last page', () => {
    render(
      <ListPagination page={4} pageSize={25} total={100} onPageChange={vi.fn()} hrefFor={hrefFor} />
    );
    expect(screen.queryByRole('link', { name: 'Next page' })).toBeNull();
    expect(screen.getByText(/Page/, { selector: 'p' })).toHaveTextContent('Page 4 of 4');
  });

  it('renders nothing for one page or none', () => {
    const a = render(<ListPagination page={1} pageSize={25} total={0} onPageChange={vi.fn()} />);
    expect(a.container).toBeEmptyDOMElement();
    const b = render(<ListPagination page={1} pageSize={25} total={10} onPageChange={vi.fn()} />);
    expect(b.container).toBeEmptyDOMElement();
  });
});
