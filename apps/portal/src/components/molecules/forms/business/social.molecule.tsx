// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { businessSocialSchema } from '@mayday-command/utils/schema/BusinessSocial.schema';
import { socialPlatforms } from '@mayday-command/utils/schema/shared/SocialPlatforms.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import SocialProfile from '@mayday-command/utils/interfaces/SocialProfile.interface';

interface PageProps {
    business: BusinessDTO;
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    fieldErrors: Record<string, string>;
    isError: boolean;
    message: string;
}

export default class BusinessSocialForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            fieldErrors: {},
            isError: false,
            message: ''
        };
    }

    private dataUpdate(value: any) {
        if (value && value.length > 1) {
            return value;
        }
        return null;
    }

    private async updateAPICall(data: any) {
        console.log('Begin update.');
        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/${this.props.business.id}/`,
            data: {
                socialProfilesStringify: JSON.stringify(data.socialProfiles)
            },
            withCredentials: true
        })
            .then((res) => {
                console.log('register success\n', res.statusText);
                window.setTimeout(() => {
                    location.reload();
                }, 3000);
            })
            .catch((error: Error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({ isError: true, message: error.message });
                console.log('Error Received:\n', error);
            });
    }

    /** Checks one field as its value changes, so its error appears, and clears, while it is being typed. */
    private validateField(field: keyof typeof businessSocialSchema.shape, value: string) {
        const result = businessSocialSchema.shape[field].safeParse(value);

        this.setState((state) => {
            const fieldErrors = { ...state.fieldErrors };

            if (result.success) {
                delete fieldErrors[field];
            } else {
                fieldErrors[field] = result.error.issues[0].message;
            }

            return { fieldErrors };
        });
    }

    private async submitForm(parsed: SocialProfile) {
        // add loading spinner here
        this.props.onFormSubmit?.(true);

        const socialProfiles: SocialProfile = {
            dribbble: this.dataUpdate(parsed.dribbble),
            facebook: this.dataUpdate(parsed.facebook),
            github: this.dataUpdate(parsed.github),
            instagram: this.dataUpdate(parsed.instagram),
            linkedin: this.dataUpdate(parsed.linkedin),
            pinterest: this.dataUpdate(parsed.pinterest),
            snapchat: this.dataUpdate(parsed.snapchat),
            tiktok: this.dataUpdate(parsed.tiktok),
            twitch: this.dataUpdate(parsed.twitch),
            twitter: this.dataUpdate(parsed.twitter),
            youtube: this.dataUpdate(parsed.youtube),
            other: this.dataUpdate(parsed.other)
        };

        const data = { socialProfiles };
        await this.updateAPICall(data);
    }

    render() {
        const { business } = this.props;

        return (
            <div className='w-4/5'>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.message}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}

                <Form
                    className='w-full flex flex-col gap-0'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = businessSocialSchema.safeParse({
                            dribbble: String(rawFormData.get('dribbble') ?? ''),
                            facebook: String(rawFormData.get('facebook') ?? ''),
                            github: String(rawFormData.get('github') ?? ''),
                            instagram: String(rawFormData.get('instagram') ?? ''),
                            linkedin: String(rawFormData.get('linkedin') ?? ''),
                            pinterest: String(rawFormData.get('pinterest') ?? ''),
                            snapchat: String(rawFormData.get('snapchat') ?? ''),
                            tiktok: String(rawFormData.get('tiktok') ?? ''),
                            twitch: String(rawFormData.get('twitch') ?? ''),
                            twitter: String(rawFormData.get('twitter') ?? ''),
                            youtube: String(rawFormData.get('youtube') ?? ''),
                            other: String(rawFormData.get('other') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        this.submitForm(result.data as SocialProfile);
                    }}
                >
                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.dribbble}
                        errorMessage={this.state.fieldErrors.dribbble}
                        isInvalid={Boolean(this.state.fieldErrors.dribbble)}
                        label='Dribbble'
                        labelPlacement='outside'
                        name='dribbble'
                        onValueChange={(value) => this.validateField('dribbble', value)}
                        placeholder={socialPlatforms.dribbble.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.facebook}
                        errorMessage={this.state.fieldErrors.facebook}
                        isInvalid={Boolean(this.state.fieldErrors.facebook)}
                        label='Facebook'
                        labelPlacement='outside'
                        name='facebook'
                        onValueChange={(value) => this.validateField('facebook', value)}
                        placeholder={socialPlatforms.facebook.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.github}
                        errorMessage={this.state.fieldErrors.github}
                        isInvalid={Boolean(this.state.fieldErrors.github)}
                        label='GitHub'
                        labelPlacement='outside'
                        name='github'
                        onValueChange={(value) => this.validateField('github', value)}
                        placeholder={socialPlatforms.github.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.instagram}
                        errorMessage={this.state.fieldErrors.instagram}
                        isInvalid={Boolean(this.state.fieldErrors.instagram)}
                        label='Instagram'
                        labelPlacement='outside'
                        name='instagram'
                        onValueChange={(value) => this.validateField('instagram', value)}
                        placeholder={socialPlatforms.instagram.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.linkedin}
                        errorMessage={this.state.fieldErrors.linkedin}
                        isInvalid={Boolean(this.state.fieldErrors.linkedin)}
                        label='LinkedIn'
                        labelPlacement='outside'
                        name='linkedin'
                        onValueChange={(value) => this.validateField('linkedin', value)}
                        placeholder={socialPlatforms.linkedin.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.pinterest}
                        errorMessage={this.state.fieldErrors.pinterest}
                        isInvalid={Boolean(this.state.fieldErrors.pinterest)}
                        label='Pinterest'
                        labelPlacement='outside'
                        name='pinterest'
                        onValueChange={(value) => this.validateField('pinterest', value)}
                        placeholder={socialPlatforms.pinterest.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.snapchat}
                        errorMessage={this.state.fieldErrors.snapchat}
                        isInvalid={Boolean(this.state.fieldErrors.snapchat)}
                        label='Snapchat'
                        labelPlacement='outside'
                        name='snapchat'
                        onValueChange={(value) => this.validateField('snapchat', value)}
                        placeholder={socialPlatforms.snapchat.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.tiktok}
                        errorMessage={this.state.fieldErrors.tiktok}
                        isInvalid={Boolean(this.state.fieldErrors.tiktok)}
                        label='TikTok'
                        labelPlacement='outside'
                        name='tiktok'
                        onValueChange={(value) => this.validateField('tiktok', value)}
                        placeholder={socialPlatforms.tiktok.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.twitch}
                        errorMessage={this.state.fieldErrors.twitch}
                        isInvalid={Boolean(this.state.fieldErrors.twitch)}
                        label='Twitch'
                        labelPlacement='outside'
                        name='twitch'
                        onValueChange={(value) => this.validateField('twitch', value)}
                        placeholder={socialPlatforms.twitch.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.twitter}
                        errorMessage={this.state.fieldErrors.twitter}
                        isInvalid={Boolean(this.state.fieldErrors.twitter)}
                        label='X (Twitter)'
                        labelPlacement='outside'
                        name='twitter'
                        onValueChange={(value) => this.validateField('twitter', value)}
                        placeholder={socialPlatforms.twitter.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.youtube}
                        errorMessage={this.state.fieldErrors.youtube}
                        isInvalid={Boolean(this.state.fieldErrors.youtube)}
                        label='YouTube'
                        labelPlacement='outside'
                        name='youtube'
                        onValueChange={(value) => this.validateField('youtube', value)}
                        placeholder={socialPlatforms.youtube.example}
                        type='url'
                    />

                    <Input
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        defaultValue={business?.socialProfiles?.other}
                        label='Other'
                        labelPlacement='outside'
                        name='other'
                        placeholder='Any other social profile URL'
                        type='url'
                    />

                    <Button
                        className='bg-greenDarkest font-bold mt-6 p-6 text-sandLight text-lg uppercase w-full'
                        type='submit'
                    >
                        Update Business
                    </Button>
                </Form>
            </div>
        );
    }
}
