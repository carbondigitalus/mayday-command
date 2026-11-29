// NPM Modules
import { Input } from '@heroui/react';
import * as React from 'react';

// Custom Modules
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

interface PageProps {
    business: BusinessDTO;
}

export default class BusinessStatusForm extends React.Component<PageProps> {
    constructor(props: PageProps) {
        super(props);
    }

    render() {
        const { business } = this.props;

        return (
            <div className='w-4/5'>
                <form id='business-status-form'>
                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.isActive ? 'Active' : 'Inactive'}
                        isDisabled
                        label='Active Business'
                        labelPlacement='outside'
                        type='text'
                    />
                </form>
            </div>
        );
    }
}
