// NPM Modules
import { Form, Input } from '@heroui/react';
import * as React from 'react';

export default class AccountSettingsForm extends React.Component {
    render() {
        return (
            <div>
                <Form className='w-full flex flex-col gap-0'>
                    <Input
                        isDisabled
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue='Eastern Standard Time (EST)'
                        label='Time Zone'
                        labelPlacement='outside'
                        name='timeZone'
                        type='text'
                    />
                    <Input
                        isDisabled
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue='English'
                        label='Language'
                        labelPlacement='outside'
                        name='language'
                        type='text'
                    />
                </Form>
            </div>
        );
    }
}
