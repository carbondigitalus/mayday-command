import { render } from '@testing-library/react';
import * as React from 'react';

import BusinessContext from '@/utils/context/business.context';

describe('BusinessContext', () => {
    it('provides null as the default value', () => {
        let received: any = 'unset';

        render(
            <BusinessContext.Consumer>
                {(value) => {
                    received = value;
                    return null;
                }}
            </BusinessContext.Consumer>
        );

        expect(received).toBeNull();
    });

    it('provides the value passed to the Provider', () => {
        const business: any = { id: '1', name: 'Test Business' };
        let received: any;

        render(
            <BusinessContext.Provider value={business}>
                <BusinessContext.Consumer>
                    {(value) => {
                        received = value;
                        return null;
                    }}
                </BusinessContext.Consumer>
            </BusinessContext.Provider>
        );

        expect(received).toBe(business);
    });
});
