//  NPM Modules
import { Button, Card, CardBody, Switch, Tab } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

//  Custom Modules
import Spinner from 'components/atoms/Spinner';
import {
    BusinessContactForm,
    BusinessCoverImageForm,
    BusinessDeleteForm,
    BusinessDetailsForm,
    BusinessLogoForm,
    BusinessSEOForm,
    BusinessServicesForm,
    BusinessSocialForm,
    BusinessStatusForm
} from 'components/molecules/forms';
import URLTabs from 'components/molecules/url-tabs.molecule';
import WebsiteWidget from 'components/molecules/website-widget.molecule';
import { PortalTemplate } from 'components/templates';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';
import BusinessCategory from 'utils/interfaces/business-category.interface';
import Country from 'utils/interfaces/country.interface';
import NAICSCode from '@mayday-command/utils/interfaces/NAICSCode.interface';

interface PageProps {
    business: BusinessDTO;
    categories: BusinessCategory[];
    countries: Country[];
    naicsCodes: NAICSCode[];
}

interface PageState {
    showContact: boolean;
    showCoverImage: boolean;
    showDelete: boolean;
    showDetails: boolean;
    showEmbedCode: boolean;
    showFeaturedContent: boolean;
    showLogo: boolean;
    showServices: boolean;
    showSEO: boolean;
    showSocial: boolean;
    showStatus: boolean;
    showSpinner: boolean;
}

export async function getStaticProps({ params }) {
    //  @ts-ignore
    const businessList: AxiosResponse = await axios({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/business/widget/${params.id}`,
        withCredentials: true
    }).catch((error) => {
        console.log('Error Received:\n', error);
    });

    if (!businessList) {
        return { redirect: { destination: '/business', permanent: false } };
    }

    //  @ts-ignore
    const categoryList: AxiosResponse = await axios({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/business-category/all`
    }).catch((error: Error) => {
        console.log('Error Received:\n', error);
    });

    //  @ts-ignore
    const countryList: AxiosResponse = await axios({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/country/all`
    }).catch((error: Error) => {
        console.log('Error Received:\n', error);
    });

    //  @ts-ignore
    const naicsCodesList: AxiosResponse = await axios({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/naics-codes/all`
    }).catch((error: Error) => {
        console.log('Error Received:\n', error);
    });

    return {
        props: {
            business: businessList?.data?.data ?? null,
            categories: categoryList?.data?.data ?? [],
            countries: countryList?.data?.data ?? [],
            naicsCodes: naicsCodesList?.data?.data ?? []
        }
    };
}

export async function getStaticPaths() {
    //  @ts-ignore-next-line eslint-ignore-next-line
    const business: AxiosResponse = await axios({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/business`
    }).catch((error: Error) => {
        console.log('Error Received: /business\n', error);
    });

    //  Get the paths we want to pre-render based on posts
    const paths = (business?.data?.data ?? []).map((item: BusinessDTO) => ({
        params: { id: item.id }
    }));

    return { paths, fallback: false };
}

export default class BusinessSinglePage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        //  for all show fields, use is inverted
        //  question - is X hidden
        this.state = {
            showContact: true,
            showCoverImage: true,
            showDelete: true,
            showDetails: false,
            showEmbedCode: true,
            showFeaturedContent: true,
            showLogo: true,
            showSEO: true,
            showServices: true,
            showStatus: true,
            showSocial: true,
            showSpinner: false
        };
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
    }

    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    private getCoverImage(): string {
        if (this.props.business?.coverImage != null) {
            return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/${this.props.business?.coverImage}`;
        }
        return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/default-cover.jpg`;
    }

    private getLogoImage(): string {
        if (this.props.business?.logo != null) {
            return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/${this.props.business?.logo}`;
        }
        return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/default-logo.png`;
    }

    render() {
        return (
            <PortalTemplate pageTitle={`Business - ${this.props.business.name}`}>
                <Spinner showSpinner={this.state.showSpinner} />
                <div id='business-page' className='bg-greenDarkest m-20 p-10 rounded-2xl w-8/12'>
                    <URLTabs aria-label='Options' isVertical={true} className='account-page-tabs w-3/12' size='lg'>
                        <Tab key='details' title='Details' className='w-full'>
                            <Card className='w-full'>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Business Details</h3>
                                    <BusinessDetailsForm
                                        business={this.props.business}
                                        categories={this.props.categories}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='contact' title='Contact'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Contact Info</h3>
                                    <BusinessContactForm
                                        business={this.props.business}
                                        countries={this.props.countries}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='cover-image' title='Cover Image'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Cover Image</h3>
                                    <p className='pb-6 '>
                                        Notice: Please read our{' '}
                                        <a
                                            className='underline'
                                            href='https:docs.veterandb.com/docs/uploads/images#cover-images'
                                            target='_blank'
                                            rel='noreferrer'
                                        >
                                            official docs
                                        </a>{' '}
                                        about image sizing and specs.
                                    </p>
                                    <BusinessCoverImageForm
                                        business={this.props.business}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                    <h3 className='font-bold my-5 text-2xl text-greenDarkest'>
                                        Current Cover Image Preview
                                    </h3>
                                    <p className='mb-6'>
                                        This is what your cover image will look like on the public website. If it does
                                        not look right, upload a correctly sized file above.
                                    </p>
                                    <img
                                        src={this.getCoverImage()}
                                        loading='lazy'
                                        alt={`${this.props.business.name} Cover Image`}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='logo' title='Logo'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Logo</h3>
                                    <p className='pb-6 '>
                                        Notice: Please read our{' '}
                                        <a
                                            className='underline'
                                            href='https:docs.veterandb.com/docs/uploads/images#logos'
                                            target='_blank'
                                            rel='noreferrer'
                                        >
                                            official docs
                                        </a>{' '}
                                        about image sizing and specs.
                                    </p>
                                    <BusinessLogoForm
                                        business={this.props.business}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                    <h3 className='font-bold my-5 text-2xl text-greenDarkest'>Current Logo Preview</h3>
                                    <p className='mb-6'>
                                        This is what your logo will look like on the public website. If it does not look
                                        right, upload a correctly sized file above.
                                    </p>
                                    <img
                                        src={this.getLogoImage()}
                                        loading='lazy'
                                        alt={`${this.props.business.name} Logo`}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='services' title='Services'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Services</h3>
                                    <BusinessServicesForm
                                        business={this.props.business}
                                        naicsCodes={this.props.naicsCodes}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='seo' title='SEO'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>SEO</h3>
                                    <BusinessSEOForm
                                        business={this.props.business}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='social-media' title='Social Media'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Social Media</h3>
                                    <BusinessSocialForm
                                        business={this.props?.business}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='website-widget' title='Website Widget'>
                            <Card>
                                <CardBody className='p-10'>
                                    <WebsiteWidget entity='business' slug={this.props.business?.slug} />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='featured-content' title='Featured Content'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Featured Content</h3>
                                    <p className='mb-6'>
                                        We have several featured content sections throughout the website. Below you can
                                        find the featured status of your listing.
                                    </p>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                        Is my listing featured?
                                    </h3>
                                    <Switch
                                        className='mb-6'
                                        defaultSelected={this.props.business.isFeatured}
                                        color='success'
                                    >
                                        {(() => {
                                            if (this.props.business.isFeatured) {
                                                return <>Yes! 😎</>;
                                            } else {
                                                return <>No. 😭</>;
                                            }
                                        })()}
                                    </Switch>
                                    <p className='mb-6'>
                                        If you would like your listing to be featured, submit a request using the button
                                        below.
                                    </p>
                                    <Button
                                        className='bg-greenDarkest font-bold text-lg text-sandLight'
                                        href='/featured-content-request'
                                        target='_blank'
                                        rel='noreferrer'
                                    >
                                        Submit Featured Content Request
                                    </Button>
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='status' title='Status'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Status</h3>
                                    <BusinessStatusForm business={this.props?.business} />
                                </CardBody>
                            </Card>
                        </Tab>
                        <Tab key='delete' title='Delete'>
                            <Card>
                                <CardBody className='p-10'>
                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>Delete</h3>
                                    <p className='mb-6'>
                                        Are you sure you want to delete this business? If so, click the button below.
                                        This will deactivate the business immediately, and we will delete the records
                                        permanently within a week.
                                    </p>
                                    <BusinessDeleteForm
                                        business={this.props?.business}
                                        onFormResponseReceived={this.handleFormResponseReceived}
                                        onFormSubmit={this.handleFormSubmit}
                                    />
                                </CardBody>
                            </Card>
                        </Tab>
                    </URLTabs>
                </div>
            </PortalTemplate>
        );
    }
}
