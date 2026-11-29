// NPM Modules
import { Alert, Button, Checkbox, CheckboxGroup, Form, Textarea } from '@heroui/react';
import MagazineStyleGuide from '@mayday-command/utils/enums/MagazineStyleGuide.enum';
import { magazineRoleApplicationSchema } from '@mayday-command/utils/schema/MagazineRoleApplication.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

interface PageProps {
    /** The `magazine:columnist`/`magazine:contributor` role id being applied for. */
    roleID: string;
    /** Called once the application has been submitted and the Access request created. */
    onSuccess: () => void;
}

interface PageState {
    collaborationExpectations: string;
    contentExperience: string;
    craftHoning: string;
    fieldErrors: Record<string, string>;
    isSubmitError: boolean;
    isSubmitting: boolean;
    lastMissedDeadline: string;
    styleGuideProficiency: string[];
    submitErrorMessage: string;
    uniquePerspective: string;
    whyGoodFit: string;
    writingStyle: string;
}

const labelClassNames = { label: 'font-bold text-greenDarkest! text-md' };

const styleGuideOptions: Array<{ label: string; value: MagazineStyleGuide }> = [
    { label: 'Associated Press Stylebook (AP)', value: MagazineStyleGuide.AP },
    { label: 'Chicago Manual of Style (CMOS)', value: MagazineStyleGuide.CMOS },
    { label: 'Modern Language Association (MLA)', value: MagazineStyleGuide.MLA },
    { label: 'American Psychological Association (APA)', value: MagazineStyleGuide.APA },
    { label: 'None of the above', value: MagazineStyleGuide.None }
];

/** The application questionnaire required to self-request `magazine:columnist`
 * or `magazine:contributor`. A standalone sibling `<Form>` rendered below
 * `AccountAccessForm`'s role-selection `<Form>` — never nested inside it. */
export default class MagazineRoleApplicationForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            collaborationExpectations: '',
            contentExperience: '',
            craftHoning: '',
            fieldErrors: {},
            isSubmitError: false,
            isSubmitting: false,
            lastMissedDeadline: '',
            styleGuideProficiency: [],
            submitErrorMessage: '',
            uniquePerspective: '',
            whyGoodFit: '',
            writingStyle: ''
        };

        this.handleStyleGuideChange = this.handleStyleGuideChange.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    /** "None of the above" clears every other selection, and selecting
     * anything else clears "None of the above" — they're mutually exclusive. */
    private handleStyleGuideChange(value: string[]) {
        const selectedNone = value.includes(MagazineStyleGuide.None);
        const previouslySelectedNone = this.state.styleGuideProficiency.includes(MagazineStyleGuide.None);

        if (selectedNone && !previouslySelectedNone) {
            this.setState({ styleGuideProficiency: [MagazineStyleGuide.None] });
            return;
        }

        this.setState({
            styleGuideProficiency: value.filter((styleGuide) => styleGuide !== MagazineStyleGuide.None)
        });
    }

    private async handleSubmit(event: React.FormEvent) {
        event.preventDefault();

        const result = magazineRoleApplicationSchema.safeParse({
            collaborationExpectations: this.state.collaborationExpectations,
            contentExperience: this.state.contentExperience,
            craftHoning: this.state.craftHoning,
            lastMissedDeadline: this.state.lastMissedDeadline,
            styleGuideProficiency: this.state.styleGuideProficiency,
            uniquePerspective: this.state.uniquePerspective,
            whyGoodFit: this.state.whyGoodFit,
            writingStyle: this.state.writingStyle
        });

        if (!result.success) {
            this.setState({ fieldErrors: flattenZodError(result.error) });
            return;
        }

        this.setState({ fieldErrors: {}, isSubmitError: false, isSubmitting: true });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/access/self`,
            data: { roleID: this.props.roleID, ...result.data },
            withCredentials: true
        })
            .then(() => {
                this.setState({ isSubmitting: false });
                this.props.onSuccess();
            })
            .catch((error) => {
                this.setState({
                    isSubmitError: true,
                    submitErrorMessage: error.response?.data?.message ?? 'Unable to submit your application.',
                    isSubmitting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <Form className='flex flex-col gap-4 mt-6' onSubmit={this.handleSubmit}>
                {this.state.isSubmitError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.submitErrorMessage}
                        role='alert'
                        aria-live='assertive'
                    />
                )}

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.writingStyle}
                    isInvalid={Boolean(this.state.fieldErrors.writingStyle)}
                    label='Explain your writing style and your approach to creating engaging content.'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.writingStyle}
                    onValueChange={(value) => this.setState({ writingStyle: value })}
                />

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.contentExperience}
                    isInvalid={Boolean(this.state.fieldErrors.contentExperience)}
                    label='What type of content have you written before, and what challenges have you encountered creating it?'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.contentExperience}
                    onValueChange={(value) => this.setState({ contentExperience: value })}
                />

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.whyGoodFit}
                    isInvalid={Boolean(this.state.fieldErrors.whyGoodFit)}
                    label='Why do you think you’d be a good addition to the VeteranDB Magazine?'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.whyGoodFit}
                    onValueChange={(value) => this.setState({ whyGoodFit: value })}
                />

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.craftHoning}
                    isInvalid={Boolean(this.state.fieldErrors.craftHoning)}
                    label='How do you hone your writing craft?'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.craftHoning}
                    onValueChange={(value) => this.setState({ craftHoning: value })}
                />

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.lastMissedDeadline}
                    isInvalid={Boolean(this.state.fieldErrors.lastMissedDeadline)}
                    label='When is the last time you’ve missed a deadline?'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.lastMissedDeadline}
                    onValueChange={(value) => this.setState({ lastMissedDeadline: value })}
                />

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.uniquePerspective}
                    isInvalid={Boolean(this.state.fieldErrors.uniquePerspective)}
                    label='What unique perspective do you feel you could bring to VeteranDB that is currently underrepresented?'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.uniquePerspective}
                    onValueChange={(value) => this.setState({ uniquePerspective: value })}
                />

                <Textarea
                    isRequired
                    classNames={labelClassNames}
                    errorMessage={this.state.fieldErrors.collaborationExpectations}
                    isInvalid={Boolean(this.state.fieldErrors.collaborationExpectations)}
                    label='How much collaboration do you expect from editors and/or the VeteranDB management team regarding the creation of a particular project?'
                    labelPlacement='outside'
                    minRows={5}
                    value={this.state.collaborationExpectations}
                    onValueChange={(value) => this.setState({ collaborationExpectations: value })}
                />

                <CheckboxGroup
                    isRequired
                    classNames={{
                        label: labelClassNames.label,
                        wrapper: 'gap-3 mt-2'
                    }}
                    errorMessage={this.state.fieldErrors.styleGuideProficiency}
                    isInvalid={Boolean(this.state.fieldErrors.styleGuideProficiency)}
                    label='Choose the publication style guides you have a high level of proficiency in.'
                    value={this.state.styleGuideProficiency}
                    onValueChange={this.handleStyleGuideChange}
                >
                    {styleGuideOptions.map((option) => (
                        <Checkbox key={option.value} value={option.value}>
                            {option.label}
                        </Checkbox>
                    ))}
                </CheckboxGroup>

                <Button
                    className='bg-greenDarkest font-bold mt-2 p-6 text-sandLight text-lg uppercase'
                    isLoading={this.state.isSubmitting}
                    type='submit'
                >
                    Submit Application
                </Button>
            </Form>
        );
    }
}
