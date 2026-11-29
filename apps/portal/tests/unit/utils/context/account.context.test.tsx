import { render } from '@testing-library/react';
import * as React from 'react';

import AccountContext from '@/utils/context/account.context';

describe('AccountContext', () => {
    it('provides null as the default value', () => {
        let received: any = 'unset';

        render(
            <AccountContext.Consumer>
                {(value) => {
                    received = value;
                    return null;
                }}
            </AccountContext.Consumer>
        );

        expect(received).toBeNull();
    });

    it('provides the value passed to the Provider', () => {
        const account: any = { id: '1', email: 'test@mayday-command.com' };
        let received: any;

        render(
            <AccountContext.Provider value={account}>
                <AccountContext.Consumer>
                    {(value) => {
                        received = value;
                        return null;
                    }}
                </AccountContext.Consumer>
            </AccountContext.Provider>
        );

        expect(received).toBe(account);
    });
});
