// NPM Modules
import { NextPageContext } from 'next';
import { render, screen } from '@testing-library/react';
import React from 'react';

// Custom Modules
import CustomErrorComponent from '@/pages/_error';

jest.mock('next/error', () => {
    const MockError = ({ statusCode }: { statusCode: number }) => <div data-testid='error-page'>{statusCode}</div>;
    MockError.getInitialProps = jest.fn().mockResolvedValue({ statusCode: 500 });
    return MockError;
});

describe('CustomErrorComponent', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the error page with the given statusCode', () => {
            render(<CustomErrorComponent statusCode={500} />);

            expect(screen.getByTestId('error-page')).toBeTruthy();
            expect(screen.getByText('500')).toBeTruthy();
        });
    });

    describe('getInitialProps', () => {
        it('returns the result of Error.getInitialProps', async () => {
            const contextData = {
                pathname: '/_error',
                query: {},
                AppTree: () => null
            } as unknown as NextPageContext;

            const result = await CustomErrorComponent.getInitialProps(contextData);

            expect(result).toEqual({ statusCode: 500 });
        });
    });
});
