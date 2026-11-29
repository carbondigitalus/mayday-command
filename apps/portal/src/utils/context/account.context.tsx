// NPM Modules
import React from 'react';

// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

const AccountContext = React.createContext<AccountDTO | null>(null);
export default AccountContext;
